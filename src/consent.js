// A lasting record of who agreed or unlinked, and when. It takes no message text.
const fs = require('node:fs/promises');
const path = require('node:path');

const VERSION = 'test-1';
const TEXT = 'Before linking: this chat will read the tasks your clinic gave you, using your patient account. '
  + 'Linking ends your sign-in on the patient app. You can stop at any time by sending: unlink. '
  + 'Send YES to agree or NO to cancel.';

function createConsentLog({ file = process.env.CIP_CONSENT_FILE || path.join(__dirname, '../data/consent.jsonl') } = {}) {
  return async (sender, action) => {
    await fs.mkdir(path.dirname(file), { recursive: true });
    const line = JSON.stringify({ at: new Date().toISOString(), sender, action, version: VERSION });
    await fs.appendFile(file, `${line}\n`, { mode: 0o600 });
  };
}

module.exports = { createConsentLog, TEXT, VERSION };
