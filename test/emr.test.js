const test = require('node:test');
const assert = require('node:assert/strict');
const crypto = require('node:crypto');
const fs = require('node:fs');
const path = require('node:path');
const { createEmr } = require('../src/emr');
const { serve, fakeEmr } = require('./helpers');

test('the copied contract examples have not been edited', () => {
  const dir = path.join(__dirname, '../fixtures/patient-api');
  for (const line of fs.readFileSync(path.join(dir, 'SHA256SUMS'), 'utf8').trim().split('\n')) {
    const [sum, name] = line.split(/\s+/);
    assert.equal(crypto.createHash('sha256').update(fs.readFileSync(path.join(dir, name))).digest('hex'), sum, name);
  }
});

test('join, tasks, submit and history work against the fake EMR', async (t) => {
  const emr = createEmr({ baseUrl: await serve(t, fakeEmr()) });
  const { token } = await emr.join('demo-1', 'demo-patient', 'made-up-pass');
  await assert.rejects(emr.join('demo-1', 'another', 'made-up-pass'), { emrStatus: 401 });
  await assert.rejects(emr.tasks('wrong'), { emrStatus: 401 });
  assert.equal((await emr.tasks(token))[0].field.id, 'fpg');

  const entry = { id: 'demo-entry-0001', assignmentId: 1, value: 110, unit: 'mg/dL', effective: '2026-12-01' };
  assert.equal((await emr.submit(token, [entry]))[0].status, 'saved');
  assert.equal((await emr.submit(token, [entry]))[0].status, 'duplicate');
  assert.ok((await emr.history(token)).length);
});
