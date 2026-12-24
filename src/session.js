// Runs an EMR call with the link's token, signing in again when the token has run out.
async function withToken(emr, link, call) {
  try {
    return await call(link.token);
  } catch (err) {
    if (err.emrStatus !== 401) throw err;
    link.token = (await emr.login(link.username, link.password)).token;
    return call(link.token);
  }
}

module.exports = { withToken };
