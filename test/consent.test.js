const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { createChat } = require('../src/chat');
const { createConsentLog } = require('../src/consent');
const { createEmr } = require('../src/emr');
const { serve, fakeEmr } = require('./helpers');

test('nothing is linked without consent, and nothing is returned after unlink', async (t) => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'cip-'));
  t.after(() => fs.rmSync(dir, { recursive: true }));
  const file = path.join(dir, 'consent.jsonl');
  const chat = createChat({ emr: createEmr({ baseUrl: await serve(t, fakeEmr()) }), record: createConsentLog({ file }), audit: async () => {} });

  assert.match(await chat('a', 'link demo-1'), /YES to agree/);
  assert.match(await chat('a', 'tasks'), /YES to agree/);
  assert.match(await chat('a', 'no'), /Cancelled/);
  assert.match(await chat('a', 'yes'), /To link/);
  assert.equal(fs.existsSync(file), false);

  await chat('a', 'link demo-1');
  assert.match(await chat('a', 'YES'), /now linked/);
  assert.match(await chat('a', 'tasks'), /Fasting glucose/);
  assert.match(await chat('a', 'unlink'), /Unlinked/);
  assert.doesNotMatch(await chat('a', 'tasks'), /Fasting glucose/);

  const log = fs.readFileSync(file, 'utf8').trim().split('\n').map(JSON.parse);
  assert.deepEqual(log.map((l) => [l.sender, l.action]), [['a', 'agreed'], ['a', 'unlinked']]);
  assert.doesNotMatch(fs.readFileSync(file, 'utf8'), /demo-1/);
});

test('an expired token is replaced by signing in again', async () => {
  const emr = {
    join: async () => ({ token: 'old' }),
    login: async () => ({ token: 'new' }),
    tasks: async (token) => {
      if (token === 'old') throw Object.assign(new Error('expired'), { emrStatus: 401 });
      return [];
    }
  };
  const chat = createChat({ emr, record: async () => {}, audit: async () => {} });
  await chat('a', 'link demo-1');
  await chat('a', 'yes');
  assert.match(await chat('a', 'tasks'), /no tasks/);
});

test('NEXT asks for one field with its unit', async (t) => {
  const app = fakeEmr();
  app.locals.history = [];
  const chat = createChat({ emr: createEmr({ baseUrl: await serve(t, app) }), record: async () => {}, audit: async () => {} });
  await chat('a', 'link demo-1');
  await chat('a', 'yes');
  assert.equal(await chat('a', 'next'), 'Fasting glucose: send a number with its unit (mg/dL).');
  app.locals.tasks = [];
  assert.equal(await chat('a', 'next'), 'Nothing is due now.');
});

test('an unclear reply asks again', async (t) => {
  const app = fakeEmr();
  app.locals.history = [];
  const chat = createChat({ emr: createEmr({ baseUrl: await serve(t, app) }), record: async () => {}, audit: async () => {} });
  for (const text of ['link demo-1', 'yes', 'next']) await chat('a', text);
  assert.match(await chat('a', '110'), /could not read/);
  assert.match(await chat('a', '110 mg/dL'), /I read Fasting glucose: 110 mg\/dL/);
});
