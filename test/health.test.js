const test = require('node:test');
const assert = require('node:assert/strict');
const { createApp } = require('../src/app');

test('the server answers its health check and nothing it was not given', async (t) => {
  const server = createApp().listen(0, '127.0.0.1');
  await new Promise((resolve) => server.once('listening', resolve));
  t.after(() => server.close());
  const base = `http://127.0.0.1:${server.address().port}`;

  const health = await fetch(`${base}/health`);
  assert.deepEqual([health.status, await health.json()], [200, { status: 'ok' }]);
  assert.equal(health.headers.get('x-powered-by'), null);
  assert.equal((await fetch(`${base}/other`)).status, 404);
});
