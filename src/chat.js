// One message in, one reply out. A real channel adapter will call the same function.
const crypto = require('node:crypto');
const { createEmr } = require('./emr');
const { createLinks } = require('./links');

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

function createChat({ emr = createEmr(), links = createLinks() } = {}) {
  return async (sender, text) => {
    const code = /^link\s+(\S{1,100})$/i.exec(text)?.[1];
    if (links.get(sender)) return code ? 'This chat is already linked.' : HELP;
    if (!code) return HOW_TO_LINK;
    try {
      links.set(sender, await join(emr, code));
    } catch (err) {
      return err.emrStatus === 401 ? BAD_CODE : NO_EMR;
    }
    return 'This chat is now linked.';
  };
}

module.exports = { createChat, HELP };
