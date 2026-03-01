#!/usr/bin/env node

"use strict";

const { createSessionsApi } = require("../connectors/sessions-api");

async function main() {
  const sessionId = process.argv[2];
  const api = createSessionsApi();

  const sessions = await api.listSessions();
  console.log(`[demo] sessions: ${sessions.length}`);
  console.log(JSON.stringify(sessions.slice(0, 3), null, 2));

  const targetSessionId = sessionId || sessions[0]?.sessionId;
  if (!targetSessionId) {
    console.log("[demo] no session id available for history lookup");
    return;
  }

  const history = await api.getSessionHistory(targetSessionId, 20);
  console.log(`[demo] history for ${targetSessionId}: ${history.length} entries`);
  console.log(JSON.stringify(history.slice(0, 5), null, 2));
}

main().catch((err) => {
  console.error("[demo] failed:", err.message);
  process.exitCode = 1;
});
