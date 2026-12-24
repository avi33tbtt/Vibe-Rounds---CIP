const test = require('node:test');
const assert = require('node:assert/strict');
const { createChat } = require('../src/chat');
const { createEmr } = require('../src/emr');
const { createLinks } = require('../src/links');
const { serve, fakeEmr } = require('./helpers');

test('a code links one chat once; a used or wrong code links nothing', async (t) => {
  const links = createLinks();
  const chat = createChat({ emr: createEmr({ baseUrl: await serve(t, fakeEmr()) }), links, record: async () => {}, audit: async () => {} });
  const link = async (sender, code) => {
    await chat(sender, `link ${code}`);
    return chat(sender, 'yes');
  };

  assert.match(await chat('a', 'hello'), /To link/);
  assert.match(await link('a', 'demo-1'), /now linked/);
  assert.match(await chat('a', 'link demo-2'), /already linked/);
  assert.match(await link('b', 'demo-1'), /not valid/);
  assert.match(await link('b', 'wrong'), /not valid/);
  assert.equal(links.get('b'), undefined);
});

test('an unreachable EMR links nothing', async () => {
  const links = createLinks();
  const chat = createChat({ emr: createEmr({ baseUrl: 'http://127.0.0.1:1' }), links, record: async () => {}, audit: async () => {} });
  await chat('a', 'link demo-1');
  assert.match(await chat('a', 'yes'), /did not answer/);
  assert.equal(links.get('a'), undefined);
});
