const test = require('node:test');
const assert = require('node:assert/strict');
const { parseValue } = require('../src/parse');

test('a number is read only with the field\'s own unit; anything unclear is refused', () => {
  const glucose = { type: 'decimal', unit: 'mg/dL' };
  for (const text of ['110 mg/dL', '110mg/dl', '110.5 mg / dL']) assert.ok(parseValue(glucose, text), text);
  for (const text of ['110', '6.1 mmol/L', '6,1 mg/dL', '-110 mg/dL', 'about 110 mg/dL', '110-120 mg/dL', '110 120', 'high']) {
    assert.equal(parseValue(glucose, text), null, text);
  }
  assert.equal(parseValue({ type: 'integer' }, '2.5'), null);
  assert.equal(parseValue({ type: 'integer' }, '2').value, 2);
});

test('other field types are matched exactly', () => {
  const choice = { type: 'choice', options: [{ value: 'a1', label: 'Before food' }] };
  assert.equal(parseValue(choice, 'before food').value, 'a1');
  assert.equal(parseValue(choice, 'before'), null);
  assert.equal(parseValue({ type: 'boolean' }, 'no').value, false);
  assert.equal(parseValue({ type: 'date' }, '2026-02-30'), null);
});
