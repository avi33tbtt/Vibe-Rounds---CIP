# Vibe Rounds CIP

**Prototype. Synthetic data only. Not for clinical use.** Early build: linking, consent and confirmed entry. Urgent-words reply is an unreviewed draft.

Chat-based entry of patient data into the EMR.

- [Plan](PLAN.md)

## Run

Needs Node 22.

```sh
npm ci
npm start    # health check on http://127.0.0.1:3400/health
npm test
```

Fake EMR, so no real one is needed: `node tools/fake-emr.js` (port 3200; set `EMR_URL` to use another).

In the test chat: `link CODE`, `yes`, `next`, a value, `yes`, `tasks`, `unlink`.

Test chat (with the server running): `node tools/chat.js`
