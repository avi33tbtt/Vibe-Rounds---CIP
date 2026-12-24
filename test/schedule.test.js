const test = require('node:test');
const assert = require('node:assert/strict');
const { dueTask } = require('../src/schedule');

const now = new Date(2026, 11, 24, 12);
const task = (more) => ({ assignmentId: 1, start: '2026-12-01', end: null, frequency: 'daily', ...more });
const sent = (day, more) => [{ assignmentId: 1, effective: new Date(2026, 11, day, 8).toISOString(), ...more }];

test('a task is asked only inside its dates and when its period has passed', () => {
  const due = (t, history = []) => Boolean(dueTask([t], history, now));
  assert.equal(due(task()), true);
  assert.equal(due(task({ start: '2026-12-25' })), false);
  assert.equal(due(task({ end: '2026-12-23' })), false);
  assert.equal(due(task(), sent(24)), false);
  assert.equal(due(task(), sent(23)), true);
  assert.equal(due(task(), sent(24, { enteredInError: true })), true);
  assert.equal(due(task({ frequency: 'weekly' }), sent(18)), false);
  assert.equal(due(task({ frequency: 'weekly' }), sent(17)), true);
  assert.equal(due(task({ frequency: 'monthly' }), sent(1)), false);
  assert.equal(due(task({ frequency: 'once' }), sent(1)), false);
  assert.equal(due(task({ frequency: 'once' })), true);
});

test('the first due task is the one asked', () => {
  const other = task({ assignmentId: 2 });
  assert.equal(dueTask([task(), other], sent(24), now), other);
});
