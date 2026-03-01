## Draft PR: feat: add sessions API adapter with config-gated server integration

### Summary

Adds an optional sessions API adapter to support OpenClaw API-style commands (`sessions_list`, `sessions_history`) and wires it into the dashboard server behind a feature flag.

### Changes

- **New connector**: `connectors/sessions-api.js`
  - `createSessionsApi()` factory
  - `listSessions()` with fallback command support
  - `getSessionHistory(sessionId, limit)` with fallback command support
  - JSON preamble stripping helper (`extractJSON`)
- **Server integration**: `lib/server.js`
  - Adds `USE_SESSIONS_API` switch (from config)
  - Uses adapter for async sessions cache refresh
  - Session detail uses adapter history fallback when transcript file is missing
- **Config support**: `lib/config.js`
  - Adds `integrations.sessionsApi.enabled`
  - Supports env: `DASHBOARD_SESSIONS_API=true|1`
- **Config example**: `config/dashboard.example.json`
  - Adds `integrations.sessionsApi.enabled`
- **Tests**: `tests/sessions-api.test.js`
  - Connector JSON extraction
  - listSessions command behavior
  - history fallback behavior
- **Demo script**: `scripts/demo-sessions-api.js`
- **Docs**: `README.md`, `UPGRADE.md`

### Why

Some deployments rely on API-shaped OpenClaw commands and/or non-local transcript access patterns. This adapter provides a cleaner, feature-gated path while preserving existing behavior by default.

### Flag behavior

- Default: off (no behavior change)
- Enable with:
  - `DASHBOARD_SESSIONS_API=true`
  - or config file `integrations.sessionsApi.enabled = true`

### Validation

- `npm test` passes
- Existing endpoints unchanged when flag disabled

### Follow-up (optional)

- Expand adapter usage for other session read paths (capacity/subagents) to reduce direct CLI duplication.
