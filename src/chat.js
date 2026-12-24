// One message in, one reply out. A real channel adapter will call the same function.
const crypto = require('node:crypto');
const { createEmr } = require('./emr');
const { createLinks } = require('./links');
const { createConsentLog, TEXT: CONSENT } = require('./consent');
const { createAudit } = require('./audit');

const HELP = 'This is a local test chat. It cannot save anything yet. It gives no medical advice.';
const HOW_TO_LINK = `${HELP} To link, send: link CODE (the code comes from your clinic).`;
const BAD_CODE = 'That code is not valid. Ask the clinic for a new one.';
const NO_EMR = 'The clinic system did not answer. Try again later; if the code then fails, ask for a new one.';

// spends the code; the account name and password are random and known only to CIP
async function join(emr, code) {
  const username = `cip-${crypto.randomBytes(12).toString('hex')}`;
  const password = crypto.randomBytes(24).toString('base64url');
  const { token } = await emr.join(code, username, password);
  return { username, password, token };
}

// labels of the assigned fields; signs in again when the token has run out
async function taskList(emr, links, sender) {
  const link = links.get(sender);
  let tasks;
  try {
    tasks = await emr.tasks(link.token);
  } catch (err) {
    if (err.emrStatus !== 401) throw err;
    link.token = (await emr.login(link.username, link.password)).token;
    tasks = await emr.tasks(link.token);
  }
  // unlinked while the EMR was answering: say nothing about the tasks
  if (links.get(sender) !== link) return HOW_TO_LINK;
  return tasks.length ? `Your tasks: ${tasks.map((t) => t.field.label).join(', ')}.` : 'You have no tasks now.';
}

function createChat({ emr = createEmr(), links = createLinks(), record = createConsentLog(), audit = createAudit() } = {}) {
  const waiting = new Map(); // sender -> code, until the patient agrees or cancels

  async function agree(sender) {
    const code = waiting.get(sender);
    waiting.delete(sender);
    // no record, no link
    await record(sender, 'agreed');
    try {
      links.set(sender, await join(emr, code));
    } catch (err) {
      await audit(sender, 'link.failed');
      return err.emrStatus === 401 ? BAD_CODE : NO_EMR;
    }
    await audit(sender, 'link.ok');
    return 'This chat is now linked. Send TASKS to see your tasks, or UNLINK to stop.';
  }

  return async (sender, text) => {
    const word = text.toLowerCase();
    const code = /^link\s+(\S{1,100})$/i.exec(text)?.[1];

    if (word === 'unlink') {
      waiting.delete(sender);
      if (!links.get(sender)) return HOW_TO_LINK;
      links.delete(sender);
      await record(sender, 'unlinked');
      await audit(sender, 'unlink');
      return 'Unlinked. This chat can no longer read your record.';
    }
    if (links.get(sender)) {
      if (code) return 'This chat is already linked.';
      if (word !== 'tasks') return HELP;
      await audit(sender, 'tasks.read');
      return taskList(emr, links, sender).catch(() => NO_EMR);
    }
    if (code) {
      waiting.set(sender, code);
      return CONSENT;
    }
    if (waiting.has(sender)) {
      if (word === 'yes') return agree(sender);
      if (word !== 'no') return CONSENT;
      waiting.delete(sender);
      return 'Cancelled. Nothing was linked.';
    }
    return HOW_TO_LINK;
  };
}

module.exports = { createChat, HELP };
