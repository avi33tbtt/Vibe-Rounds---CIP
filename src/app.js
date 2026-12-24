const express = require('express');
const { createChat } = require('./chat');

function createApp({ chat = createChat() } = {}) {
  const app = express();
  app.disable('x-powered-by');

  app.get('/health', (_req, res) => res.json({ status: 'ok' }));
  app.post('/chat', express.json({ limit: '2kb' }), async (req, res) => {
    const { sender, text } = req.body || {};
    if (typeof sender !== 'string' || !/^[\w.+-]{1,64}$/.test(sender) || typeof text !== 'string' || !text.trim()) {
      return res.status(400).json({ error: 'Send a sender and a text.' });
    }
    res.json({ reply: await chat(sender, text.trim()) });
  });
  app.use((_req, res) => res.status(404).json({ error: 'Not found.' }));

  // errors are logged without the request: a message may hold health data
  app.use((err, _req, res, _next) => {
    console.error(err.name);
    res.status(err.status || 500).json({ error: err.status < 500 ? 'Bad request.' : 'Server error.' });
  });

  return app;
}

module.exports = { createApp };
