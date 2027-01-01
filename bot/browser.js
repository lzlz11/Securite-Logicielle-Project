// The browser of the bots (challenges 7, 8 and 9): opens one page and runs its scripts.
//
// jsdom is not a sandbox: a script of a player can get out of the page and reach Node.js. So every
// page runs in a process of its own that may read nothing but jsdom (Node.js permission model) and
// starts without our environment. It only knows the cookies of its own visit.
const path = require('path');
const { fork } = require('child_process');

const PAGE = path.join(__dirname, 'page.js');
const MODULES = path.join(__dirname, '..', 'node_modules', '*');
const TIMEOUT_MS = 4000; // a script that never ends is stopped
const MAX_POPUPS = 5;

// page: { url, body, type, cookie, session }, see page.js. Resolves to the texts of its pop-ups.
module.exports = (page) => new Promise((resolve) => {
  const popups = [];
  const child = fork(PAGE, [], {
    execArgv: ['--permission', `--allow-fs-read=${PAGE}`, `--allow-fs-read=${MODULES}`, '--max-old-space-size=128'],
    env: { SystemRoot: process.env.SystemRoot }, // Windows needs this one
    stdio: ['ignore', 'ignore', 'ignore', 'ipc'],
  });
  const timer = setTimeout(() => child.kill('SIGKILL'), TIMEOUT_MS);
  const done = () => { clearTimeout(timer); resolve(popups); };
  child.on('message', (text) => { if (popups.length < MAX_POPUPS) popups.push(String(text).slice(0, 200)); });
  child.on('error', done);
  child.on('close', done);
  child.send(page, () => {}); // an error here means that the child is gone: "close" follows
});
