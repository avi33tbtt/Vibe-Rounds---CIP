// The only way CIP reaches the EMR: the patient API, contract version 1.
function createEmr({ baseUrl = process.env.EMR_URL || 'http://127.0.0.1:3200', timeoutMs = 10000 } = {}) {
  async function call(method, path, { token, body } = {}) {
    const headers = {};
    if (body) headers['content-type'] = 'application/json';
    if (token) headers.authorization = `Bearer ${token}`;
    const res = await fetch(`${baseUrl}/api/patient/${path}`, {
      method, headers, body: body && JSON.stringify(body), signal: AbortSignal.timeout(timeoutMs), redirect: 'error'
    });
    const data = await res.json();
    if (!res.ok) throw Object.assign(new Error('EMR refused the call.'), { emrStatus: res.status });
    return data;
  }

  return {
    join: (code, username, password) => call('POST', 'join', { body: { code, username, password } }),
    login: (username, password) => call('POST', 'login', { body: { username, password } }),
    tasks: async (token) => (await call('GET', 'tasks', { token })).tasks,
    submit: async (token, entries) => (await call('POST', 'submit', { token, body: { channel: 'cip', entries } })).results,
    history: async (token) => (await call('GET', 'history', { token })).entries
  };
}

module.exports = { createEmr };
