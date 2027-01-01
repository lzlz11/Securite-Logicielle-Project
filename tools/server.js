// CHALLENGE 3: runs the ping command of the admin tools in a container of its own (admin-tools in
// docker-compose.yml). Players get a shell here, so there is nothing to find but the flag of this
// challenge: the shop sends it with every command, and the flags of the others stay in the shop.
const fs = require('fs');
const http = require('http');
const path = require('path');
const ping = require('./ping');

let running = 0;

// Every command starts with a clean directory, whatever earlier players did to it.
function prepare(dir, flag) {
  if (running === 0) {
    fs.readdirSync(dir).forEach((name) => fs.rmSync(path.join(dir, name), { recursive: true, force: true }));
  }
  fs.writeFileSync(path.join(dir, 'flag_s3rv3r.txt'), `${flag}\n`);
}

// Ends the processes that a command left behind. Signal target -1 is every process of the user, so
// this is only switched on in the container.
function killLeftovers() {
  try { process.kill(-1, 'SIGKILL'); } catch { /* nothing left */ }
}

async function run(dir, { host, flag }) {
  prepare(dir, flag);
  running += 1;
  const output = await ping(host);
  running -= 1;
  if (running === 0 && process.env.KILL_LEFTOVERS) killLeftovers();
  return output;
}

// dir belongs to this server alone: it is emptied before a command.
function start({ port, dir }) {
  return http.createServer(async (req, res) => {
    if (req.method !== 'POST') return res.end('ok'); // health check
    try {
      let body = '';
      for await (const chunk of req) body += chunk;
      res.end(await run(dir, JSON.parse(body)));
    } catch (e) {
      console.error(e);
      res.statusCode = 500;
      res.end();
    }
  }).listen(port);
}

module.exports = { start };

if (require.main === module) start({ port: 3001, dir: process.env.TOOLS_DIR });
