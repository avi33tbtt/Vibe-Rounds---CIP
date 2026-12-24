// Type messages to a running CIP server. Usage: node tools/chat.js [sender]
const readline = require('node:readline');

const sender = process.argv[2] || 'tester';
const url = `http://127.0.0.1:${Number(process.env.PORT) || 3400}/chat`;

async function main() {
  const lines = readline.createInterface({ input: process.stdin });
  for await (const text of lines) {
    if (!text.trim()) continue;
    const res = await fetch(url, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ sender, text }) });
    const body = await res.json();
    console.log(body.reply || body.error);
  }
}

main().catch(() => {
  console.error('Could not reach the server. Start it with: npm start');
  process.exitCode = 1;
});
