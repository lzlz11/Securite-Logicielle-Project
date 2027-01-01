// CHALLENGE 8: the "admin" who reads new reviews.
// A headless visitor (jsdom) logs in and, every minute, opens the product pages and renders
// the reviews. Because reviews are stored and shown without escaping, a review that contains
// a <script> runs here, in the admin's session. The admin's browser holds a sensitive cookie
// that is NOT HttpOnly (cm_flag = flag 8), so the injected script can read it with
// document.cookie and send it back to the shop (there is no internet in the container).
//
// This file is server-side only. Players never receive it; they only see its effect.
const { JSDOM } = require('jsdom');
const openPage = require('./browser');
const flag = require('../config/flags');

// The admin bot authenticates through the login form. The shop's admin password is random,
// so it reuses the login SQL injection (challenge 1) to obtain an admin session internally.
const ADMIN_LOGIN = { username: "admin' --", password: 'bot', next: '/' };

function startBot({ baseUrl, intervalMs = 60000 }) {
  const seen = new Set(); // comment HTML already processed, so each review runs at most once
  let adminCookie = null; // the admin session cookie, sent with the bot's requests

  async function login() {
    const res = await fetch(`${baseUrl}/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams(ADMIN_LOGIN),
      redirect: 'manual',
    });
    const sc = res.headers.getSetCookie().find((c) => c.startsWith('cm.sid='));
    if (sc) adminCookie = sc.split(';')[0];
  }

  async function productIds() {
    const html = await (await fetch(`${baseUrl}/products`)).text();
    return [...new Set([...html.matchAll(/\/products\/(\d+)/g)].map((m) => Number(m[1])))];
  }

  async function commentsOf(id) {
    const res = await fetch(`${baseUrl}/products/${id}`, { headers: { Cookie: adminCookie } });
    if (!res.ok) return [];
    const dom = new JSDOM(await res.text()); // parse only, no script execution here
    const comments = [...dom.window.document.querySelectorAll('.review p')].map((p) => p.innerHTML);
    dom.window.close();
    return comments;
  }

  // Render one review's HTML in the admin's browser and let any inline script run.
  const render = (id, commentHtml) => openPage({
    url: `${baseUrl}/products/${id}`,
    body: `<!doctype html><body>${commentHtml}</body>`,
    type: 'text/html',
    cookie: `cm_flag=${flag(8)}`, // visible to document.cookie
    session: adminCookie,
  });

  async function tick() {
    try {
      if (!adminCookie) await login();
      for (const id of await productIds()) {
        for (const c of await commentsOf(id)) {
          if (seen.has(c)) continue;
          seen.add(c);
          if (c.includes('<')) await render(id, c); // only markup can carry a script
        }
      }
    } catch {
      adminCookie = null; // force a fresh login next time
    }
  }

  tick();
  const timer = setInterval(tick, intervalMs);
  if (timer.unref) timer.unref();
  return { stop: () => clearInterval(timer), tick };
}

module.exports = { startBot };
