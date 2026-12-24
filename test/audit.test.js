const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { createAudit } = require('../src/audit');
const { createChat } = require('../src/chat');
const { createEmr } = require('../src/emr');
const { serve, fakeEmr } = require('./helpers');

test('the audit log records what happened and keeps no message text', async (t) => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'cip-'));
  t.after(() => fs.rmSync(dir, { recursive: true }));
  const file = path.join(dir, 'audit.jsonl');
  const chat = createChat({
    emr: createEmr({ baseUrl: await serve(t, fakeEmr()) }), record: async () => {}, audit: createAudit({ file })
  });

  const sent = ['my private words', 'link wrong-code', 'yes', 'link demo-secret', 'yes', 'tasks', 'more private words', 'unlink'];
  for (const text of sent) await chat('a', text);

  const log = fs.readFileSync(file, 'utf8');
  assert.deepEqual(log.trim().split('\n').map((l) => JSON.parse(l).event), ['link.failed', 'link.ok', 'tasks.read', 'unlink']);
  assert.doesNotMatch(log, /private|wrong-code|demo-secret|Fasting/);
});
