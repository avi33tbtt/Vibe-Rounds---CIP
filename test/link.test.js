const test = require('node:test');
const assert = require('node:assert/strict');
const { createChat } = require('../src/chat');
const { createEmr } = require('../src/emr');
const { createLinks } = require('../src/links');
const { serve, fakeEmr } = require('./helpers');

test('a code links one chat once; a used or wrong code links nothing', async (t) => {
  const links = createLinks();
  const chat = createChat({ emr: createEmr({ baseUrl: await serve(t, fakeEmr()) }), links });

  assert.match(await chat('a', 'hello'), /To link/);
  assert.match(await chat('a', 'link demo-1'), /now linked/);
  assert.match(await chat('a', 'link demo-2'), /already linked/);
  assert.match(await chat('b', 'link demo-1'), /not valid/);
  assert.match(await chat('b', 'link wrong'), /not valid/);
  assert.equal(links.get('b'), undefined);
});

test('an unreachable EMR links nothing', async () => {
  const links = createLinks();
  const chat = createChat({ emr: createEmr({ baseUrl: 'http://127.0.0.1:1' }), links });
  assert.match(await chat('a', 'link demo-1'), /did not answer/);
  assert.equal(links.get('a'), undefined);
});
