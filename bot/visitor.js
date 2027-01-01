// CHALLENGES 7 and 9: a member of the staff who opens a page of the shop that a player points at.
// The flag is in a cookie of their browser. That cookie is never sent to players: only a script that
// really runs in the page can show it, in a pop-up that is reported.
const openPage = require('./browser');

const MAX_WAITING = 5;

let waiting = 0;
let last = Promise.resolve(); // visits run one after the other

async function open(port, path, cookie) {
  const url = `http://127.0.0.1:${port}${path}`;
  const res = await fetch(url);
  return openPage({ url, cookie, body: await res.text(), type: res.headers.get('content-type').split(';')[0] });
}

// Opens a path of the shop with the given cookie. Resolves to a sentence for the player.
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

module.exports = { visit };
