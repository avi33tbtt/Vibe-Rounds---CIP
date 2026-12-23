const express = require('express');

function createApp() {
  const app = express();
  app.disable('x-powered-by');

  app.get('/health', (_req, res) => res.json({ status: 'ok' }));
  app.use((_req, res) => res.status(404).json({ error: 'Not found.' }));

  // errors are logged without the request: a message may hold health data
  app.use((err, _req, res, _next) => {
    console.error(err.name);
    res.status(err.status || 500).json({ error: err.status < 500 ? 'Bad request.' : 'Server error.' });
  });

  return app;
}

module.exports = { createApp };
