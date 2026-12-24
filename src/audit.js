// What happened, for whom and when. Only the listed keys are written: never a message, a code or a value.
const fs = require('node:fs/promises');
const path = require('node:path');

function createAudit({ file = process.env.CIP_AUDIT_FILE || path.join(__dirname, '../data/audit.jsonl') } = {}) {
  return async (sender, event, { entry } = {}) => {
    await fs.mkdir(path.dirname(file), { recursive: true });
    const line = JSON.stringify({ at: new Date().toISOString(), sender, event, entry });
    await fs.appendFile(file, `${line}\n`, { mode: 0o600 });
  };
}

module.exports = { createAudit };
