// CHALLENGES 7 and 9: a member of the staff who opens a page of the shop that a player points at.
// The page runs in a headless browser (jsdom) whose cookie holds the flag. That cookie is never sent
// to players: only a script that really runs in the page can show it, in a pop-up that is reported.
//
// Every visit has its own worker thread, so a script that never ends can be stopped.
const { Worker, isMainThread, parentPort, workerData } = require('worker_threads');

const TIMEOUT_MS = 4000;
const MAX_WAITING = 5;
const MAX_POPUPS = 5;

let waiting = 0;
let last = Promise.resolve(); // visits run one after the other

async function open(port, path, cookie) {
  const url = `http://127.0.0.1:${port}${path}`;
  const res = await fetch(url);
  const page = { url, cookie, body: await res.text(), type: res.headers.get('content-type').split(';')[0] };
  return new Promise((resolve) => {
    const popups = [];
    const worker = new Worker(__filename, { workerData: page, env: {}, resourceLimits: { maxOldGenerationSizeMb: 128 } });
    const timer = setTimeout(() => worker.terminate(), TIMEOUT_MS);
    worker.on('message', (text) => popups.push(text));
    worker.on('error', () => {}); // for example an SVG that is not valid XML
    worker.on('exit', () => { clearTimeout(timer); resolve(popups); });
  });
}

// Opens http://<shop>/<path> with the given cookie. Resolves to a sentence for the player.
async function visit(who, port, path, cookie) {
  if (waiting >= MAX_WAITING) return `${who} is busy. Try again in a moment.`;
  waiting += 1;
  try {
    const visited = last.then(() => open(port, path, cookie));
    last = visited.catch(() => {});
    const popups = await visited;
    return popups.length
      ? `${who} opened it and got a pop-up: ${popups.join(' | ')}`
      : `${who} opened it and saw nothing unusual.`;
  } finally {
    waiting -= 1;
  }
}

function render({ url, cookie, body, type }) {
  const { JSDOM, CookieJar, VirtualConsole } = require('jsdom');
  const cookieJar = new CookieJar();
  cookieJar.setCookieSync(`${cookie}; Path=/`, url); // not HttpOnly: visible to document.cookie
  let popups = 0;
  const popup = (text) => { if (popups++ < MAX_POPUPS) parentPort.postMessage(String(text).slice(0, 200)); };
  const { window } = new JSDOM(body, {
    url,
    contentType: type,
    cookieJar,
    runScripts: 'dangerously',
    virtualConsole: new VirtualConsole(), // keep the errors of the page out of the server log
    beforeParse(win) { win.alert = win.confirm = win.prompt = popup; },
  });

  // jsdom does not run the scripts of an SVG and loads no image: do what a browser would do.
  if (type === 'image/svg+xml') {
    for (const script of window.document.querySelectorAll('script')) {
      try { window.eval(script.textContent); } catch { /* an error in the player's script */ }
    }
  }
  for (const event of ['load', 'error', 'focus']) {
    for (const el of window.document.querySelectorAll(`[on${event}]:not(body)`)) el.dispatchEvent(new window.Event(event));
  }
  setTimeout(() => process.exit(), 300); // let the timers of the page fire, then end this thread
}

if (isMainThread) module.exports = { visit };
else render(workerData);
