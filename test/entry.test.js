const test = require('node:test');
const assert = require('node:assert/strict');
const { createChat } = require('../src/chat');
const { createEmr } = require('../src/emr');
const { serve, fakeEmr } = require('./helpers');

async function linked(t) {
  const app = fakeEmr();
  app.locals.history = [];
  const chat = createChat({ emr: createEmr({ baseUrl: await serve(t, app) }), record: async () => {}, audit: async () => {} });
  const say = async (...texts) => {
    let reply;
    for (const text of texts) reply = await chat('a', text);
    return reply;
  };
  await say('link demo-1', 'yes');
  return { app, say };
}

test('nothing is saved without YES', async (t) => {
  const { app, say } = await linked(t);
  assert.match(await say('next', '110 mg/dL'), /YES to save/);
  assert.match(await say('ok'), /YES to save/);
  assert.equal(app.locals.records.size, 0);
  assert.match(await say('no'), /Stopped/);
  await say('yes');
  assert.equal(app.locals.records.size, 0);
});

test('YES sent twice, or again after a lost reply, gives one record', async (t) => {
  const { app, say } = await linked(t);
  await say('next', '110 mg/dL');
  const both = await Promise.all([say('yes'), say('yes')]);
  for (const reply of both) assert.match(reply, /Saved Fasting glucose: 110 mg\/dL/);
  assert.equal(app.locals.records.size, 1);

  await say('next', '120 mg/dL');
  app.locals.loseReply = true;
  assert.match(await say('yes'), /do not know if it was saved/);
  assert.match(await say('yes'), /Saved/);
  assert.equal(app.locals.records.size, 2);
});

test('a value the EMR rejects is reported', async (t) => {
  const { app, say } = await linked(t);
  await say('next', '110 mg/dL');
  app.locals.tasks = [];
  assert.match(await say('yes'), /Not saved\. No such task/);
});
