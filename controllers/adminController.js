const config = require('../config');
const ping = require('../tools/ping');
const User = require('../models/User');
const flag = require('../config/flags');

// Characters and words the developer thought were "dangerous".
const BLACKLIST = [';', '&', ' ', 'cat', 'flag'];

exports.showTools = (req, res) => res.render('admin/tools', { title: 'Admin tools', host: '', output: null, error: null });

// In the deployed stack the command runs in the admin-tools container, which holds no flag but this
// one. Without it (npm start) it runs here.
async function runPing(host) {
  if (!config.toolsUrl) return ping(host);
  const res = await fetch(config.toolsUrl, {
    method: 'POST',
    body: JSON.stringify({ host, flag: flag(3) }),
    signal: AbortSignal.timeout(8000),
  });
  if (!res.ok) throw new Error(`admin-tools answered ${res.status}`);
  return res.text();
}

exports.ping = async (req, res) => {
  const host = String(req.body.host || '').trim().slice(0, 200);
  const render = (output, error) => res.render('admin/tools', { title: 'Admin tools', host, output, error });

  if (!host) return render(null, 'Please enter a host.');
  // CHALLENGE 3: blacklist filtering is incomplete: |, newlines, $(...), backticks and $IFS
  // (instead of a space) still reach the shell (tools/ping.js), and globbing gets around "flag".
  const bad = BLACKLIST.find((b) => host.toLowerCase().includes(b));
  if (bad) return render(null, `Forbidden input detected: "${bad}"`);

  try {
    render(await runPing(host), null);
  } catch {
    render(null, 'The network tool does not answer. Try again in a minute.');
  }
};

// CHALLENGE 5: this page trusts the menu to keep customers away (see routes/index.js).
exports.users = (req, res) => {
  const backOfficeFlag = res.locals.user.role !== 'admin' ? flag(5) : null;
  res.render('admin/users', { title: 'User management', users: User.all(), backOfficeFlag });
};
