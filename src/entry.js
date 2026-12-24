// A value waiting for the patient's YES, and sending it. The id is fixed when the value is read,
// so sending it again cannot make a second record.
const crypto = require('node:crypto');
const { withToken } = require('./session');

// local time with its offset, so the EMR reads the same day as the patient's clinic
function localTime(date) {
  const offset = -date.getTimezoneOffset();
  const two = (n) => String(Math.floor(Math.abs(n))).padStart(2, '0');
  const local = new Date(date.getTime() + offset * 60000).toISOString().slice(0, 19);
  return `${local}${offset < 0 ? '-' : '+'}${two(offset / 60)}:${two(offset % 60)}`;
}

function propose(task, read, now) {
  return {
    label: task.field.label,
    shown: read.shown,
    entry: {
      id: crypto.randomUUID(), assignmentId: task.assignmentId, value: read.value,
      ...(task.field.unit && { unit: task.field.unit }), effective: localTime(now)
    }
  };
}

const confirmText = (p) => `Save ${p.label}: ${p.shown}, taken now? Send YES to save or NO to cancel.`;

async function submit(emr, link, proposal) {
  const [result] = await withToken(emr, link, (token) => emr.submit(token, [proposal.entry]));
  return result;
}

module.exports = { propose, confirmText, submit, localTime };
