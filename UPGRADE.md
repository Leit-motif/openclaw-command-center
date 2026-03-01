# Upgrade Notes

## Sessions API adapter (feature/sessions-api-adapter)

This release adds an optional sessions adapter at `connectors/sessions-api.js`.

### What changed

- Added `createSessionsApi()` connector with:
  - `listSessions()`
  - `getSessionHistory(sessionId, limit)`
- Added config switch in `lib/config.js`:
  - `integrations.sessionsApi.enabled`
  - env override: `DASHBOARD_SESSIONS_API=true|1`
- Wired server usage in `lib/server.js` behind the config switch:
  - session cache refresh can source data from `sessions_list`
  - session detail falls back to `sessions_history` when transcript file is unavailable
- Added demo script:
  - `scripts/demo-sessions-api.js`
- Added connector tests:
  - `tests/sessions-api.test.js`

### Rollout

No migration is required. Feature is opt-in.

```bash
DASHBOARD_SESSIONS_API=true node lib/server.js
```

### Rollback

Disable the flag:

```bash
DASHBOARD_SESSIONS_API=false node lib/server.js
```
