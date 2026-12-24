# Vibe Rounds CIP

**Prototype. Synthetic data only. Not for clinical use.** Planned for later; not built.

Chat-based entry of patient data into the EMR.

- [Plan](PLAN.md)

## Run

Needs Node 22.

```sh
npm ci
npm start    # health check on http://127.0.0.1:3400/health
npm test
```

Test chat (with the server running): `node tools/chat.js`
