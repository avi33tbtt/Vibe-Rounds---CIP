const { createApp } = require('./app');

const port = Number(process.env.PORT) || 3400;
// this machine only, until a channel is chosen and checked
const host = '127.0.0.1';

createApp().listen(port, host, (err) => {
  if (err) throw err;
  console.log(`cip on ${host}:${port}`);
});
