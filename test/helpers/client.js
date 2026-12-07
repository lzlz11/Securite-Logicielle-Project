// Minimal HTTP client with a cookie jar, like a browser session.
class Client {
  constructor(baseUrl) {
    this.baseUrl = baseUrl;
    this.cookies = new Map();
  }

  cookieHeader() {
    return [...this.cookies].map(([k, v]) => `${k}=${v}`).join('; ');
  }

  async request(method, path, form) {
    const res = await fetch(this.baseUrl + path, {
      method,
      redirect: 'manual',
      headers: {
        Cookie: this.cookieHeader(),
        ...(form ? { 'Content-Type': 'application/x-www-form-urlencoded' } : {}),
      },
      body: form ? new URLSearchParams(form) : undefined,
    });
    for (const c of res.headers.getSetCookie()) {
      const [pair] = c.split(';');
      const i = pair.indexOf('=');
      this.cookies.set(pair.slice(0, i), pair.slice(i + 1));
    }
    return { status: res.status, location: res.headers.get('location'), text: await res.text() };
  }

  get(path) { return this.request('GET', path); }

  post(path, form) { return this.request('POST', path, form); }

  login(username, password) { return this.post('/login', { username, password, next: '/' }); }
}

const flagIn = (html) => (html.match(/CMCTF\{[^}]+\}/) || [null])[0];

module.exports = { Client, flagIn };
