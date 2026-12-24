const test = require('node:test');
const assert = require('node:assert/strict');
const { createApp } = require('../src/app');

test('a message gets a reply and a bad one is refused', async (t) => {
  const server = createApp().listen(0, '127.0.0.1');
  await new Promise((resolve) => server.once('listening', resolve));
  t.after(() => server.close());
  const send = (body) => fetch(`http://127.0.0.1:${server.address().port}/chat`, {
    method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body)
  });

  const good = await send({ sender: 'tester', text: 'hello' });
  assert.equal(good.status, 200);
  assert.match((await good.json()).reply, /test chat/);
  assert.equal((await send({ sender: 'tester', text: ' ' })).status, 400);
  assert.equal((await send({ text: 'hello' })).status, 400);
});
