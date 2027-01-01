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

  // Loads the page again until it contains the text: the bots work in the background, and how long
  // they take depends on the machine. Returns the last page, so the caller can still check it.
  async waitFor(path, text, timeoutMs = 15000) {
    const end = Date.now() + timeoutMs;
    for (;;) {
      const page = (await this.get(path)).text;
      if (page.includes(text) || Date.now() > end) return page;
      await new Promise((r) => setTimeout(r, 100));
    }
  }

  login(username, password) { return this.post('/login', { username, password, next: '/' }); }
}

const flagIn = (html) => (html.match(/CMCTF\{[^}]+\}/) || [null])[0];

module.exports = { Client, flagIn };
