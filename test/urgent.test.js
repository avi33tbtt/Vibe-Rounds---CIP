const test = require('node:test');
const assert = require('node:assert/strict');
const { createChat } = require('../src/chat');
const { isUrgent, URGENT } = require('../src/urgent');

test('urgent words are recognised and ordinary replies are not', () => {
  for (const text of ['I have chest pain', "can't breathe", 'Cannot  breathe', 'she fainted', 'I want to die']) assert.ok(isUrgent(text), text);
  for (const text of ['110 mg/dL', 'yes', 'next', 'tasks', 'link abc123', 'unlink']) assert.ok(!isUrgent(text), text);
});

test('the fixed message is shown even to an unlinked sender and when the log fails', async () => {
  const chat = createChat({ emr: {}, record: async () => {}, audit: async () => { throw new Error('disk'); } });
  assert.equal(await chat('a', 'chest pain since morning'), URGENT);
});
