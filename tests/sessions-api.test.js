const { describe, it } = require("node:test");
const assert = require("node:assert");

const { createSessionsApi, extractJSON } = require("../connectors/sessions-api");

describe("sessions-api connector", () => {
  it("extractJSON strips preamble text", () => {
    const raw = "doctor warning\n{\"ok\":true}";
    assert.strictEqual(extractJSON(raw), '{"ok":true}');
  });

  it("listSessions prefers sessions_list and parses sessions", async () => {
    const calls = [];
    const api = createSessionsApi({
      runCommand: async (command) => {
        calls.push(command);
        return '{"sessions":[{"key":"agent:main:main","sessionId":"abc"}]}'
      },
      profile: "dev",
    });

    const sessions = await api.listSessions();

    assert.strictEqual(sessions.length, 1);
    assert.strictEqual(sessions[0].sessionId, "abc");
    assert.ok(calls[0].includes("openclaw --profile dev sessions_list --json"));
  });

  it("getSessionHistory falls back to sessions history command", async () => {
    let first = true;
    const api = createSessionsApi({
      runCommand: async () => {
        if (first) {
          first = false;
          throw new Error("sessions_list style command unavailable");
        }
        return '{"history":[{"type":"message","message":{"role":"user","content":"hi"}}]}';
      },
    });

    const history = await api.getSessionHistory("sess-1", 50);
    assert.strictEqual(history.length, 1);
    assert.strictEqual(history[0].type, "message");
  });
});
