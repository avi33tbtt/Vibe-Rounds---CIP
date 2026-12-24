const { fakeEmr } = require('../tools/fake-emr');

// serves an app on a free local port until the test ends
async function serve(t, app) {
  const server = app.listen(0, '127.0.0.1');
  await new Promise((resolve) => server.once('listening', resolve));
  t.after(() => {
    server.closeAllConnections();
    server.close();
  });
  return `http://127.0.0.1:${server.address().port}`;
}

module.exports = { serve, fakeEmr };
