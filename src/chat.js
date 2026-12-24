// One message in, one reply out. A real channel adapter will call the same function.
const HELP = 'This is a local test chat. It cannot save anything yet. It gives no medical advice.';

function createChat() {
  return async (_sender, _text) => HELP;
}

module.exports = { createChat, HELP };
