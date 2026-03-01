"use strict";

const { exec } = require("child_process");
const { promisify } = require("util");

const execAsync = promisify(exec);

function extractJSON(output) {
  if (!output) return null;
  const jsonStart = output.search(/[[{]/);
  if (jsonStart === -1) return null;
  return output.slice(jsonStart);
}

async function defaultRunner(command, options = {}) {
  const { timeout = 10000 } = options;
  const { stdout } = await execAsync(command, {
    encoding: "utf8",
    timeout,
    env: { ...process.env, NO_COLOR: "1", TERM: "dumb" },
  });
  return stdout;
}

function createSessionsApi({
  runCommand = defaultRunner,
  profile = process.env.OPENCLAW_PROFILE || "",
} = {}) {
  const profileFlag = profile ? ` --profile ${profile}` : "";

  async function runOpenClawJson(commands) {
    let lastError = null;

    for (const command of commands) {
      try {
        const stdout = await runCommand(`openclaw${profileFlag} ${command}`);
        const jsonStr = extractJSON(stdout);
        if (!jsonStr) continue;
        return JSON.parse(jsonStr);
      } catch (err) {
        lastError = err;
      }
    }

    if (lastError) throw lastError;
    throw new Error("No valid JSON response from OpenClaw sessions API");
  }

  return {
    async listSessions() {
      const data = await runOpenClawJson([
        "sessions_list --json 2>/dev/null",
        "sessions list --json 2>/dev/null",
      ]);
      return data.sessions || [];
    },

    async getSessionHistory(sessionId, limit = 200) {
      if (!sessionId) return [];

      const data = await runOpenClawJson([
        `sessions_history --session-id ${sessionId} --limit ${limit} --json 2>/dev/null`,
        `sessions history --session-id ${sessionId} --limit ${limit} --json 2>/dev/null`,
      ]);

      if (Array.isArray(data.history)) return data.history;
      if (Array.isArray(data.messages)) return data.messages;
      return [];
    },
  };
}

module.exports = {
  createSessionsApi,
  extractJSON,
};
