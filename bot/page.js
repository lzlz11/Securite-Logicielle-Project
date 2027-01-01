// One page in the browser of a bot. Started by browser.js in a process with almost no rights.
const { JSDOM, CookieJar, VirtualConsole } = require('jsdom');

// The permission model does not cover signals: keep the shop out of reach of the page.
for (const name of ['kill', '_kill', '_debugProcess', '_debugEnd']) process[name] = undefined;

// url, body, type: the page. cookie: readable with document.cookie (not HttpOnly).
// session: the login cookie of the visitor, sent with the requests of the page like a browser does.
function open({ url, body, type, cookie, session }) {
  const cookieJar = new CookieJar();
  cookieJar.setCookieSync(`${cookie}; Path=/`, url);
  const requests = [];
  const popup = (text) => { process.send(String(text)); };

  const { window } = new JSDOM(body, {
    url,
    contentType: type,
    cookieJar,
    runScripts: 'dangerously',
    virtualConsole: new VirtualConsole(), // keep the errors of the page quiet
    beforeParse(win) {
      win.alert = win.confirm = win.prompt = popup;
      if (!session) return;
      const send = (input, init = {}) => {
        const target = new URL(typeof input === 'string' ? input : input.url, url);
        const request = fetch(target, { ...init, headers: { ...(init.headers || {}), Cookie: session }, redirect: 'manual' });
        requests.push(request);
        return request;
      };
      win.fetch = send;
      win.Image = class { set src(v) { send(v).catch(() => {}); } };
      win.XMLHttpRequest = undefined; // keep the surface small; payloads use fetch or Image
    },
  });

  // jsdom does not run the scripts of an SVG and loads no image: do what a browser would do.
  if (type === 'image/svg+xml') {
    for (const script of window.document.querySelectorAll('script')) {
      try { window.eval(script.textContent); } catch { /* an error in the script of the player */ }
    }
  }
  for (const event of ['load', 'error', 'focus']) {
    for (const el of window.document.querySelectorAll(`[on${event}]:not(body)`)) el.dispatchEvent(new window.Event(event));
  }
  // Let the timers of the page fire and its requests leave, then close the browser.
  setTimeout(() => Promise.allSettled(requests).then(() => process.exit()), 300);
}

process.once('message', open);
