const { exec } = require('child_process');
const User = require('../models/User');
const flag = require('../config/flags');

// Characters and words the developer thought were "dangerous".
const BLACKLIST = [';', '&', ' ', 'cat', 'flag'];

exports.showTools = (req, res) => res.render('admin/tools', { title: 'Admin tools', host: '', output: null, error: null });

exports.ping = (req, res) => {
  const host = String(req.body.host || '').trim().slice(0, 200);
  const render = (output, error) => res.render('admin/tools', { title: 'Admin tools', host, output, error });

  if (!host) return render(null, 'Please enter a host.');
  // CHALLENGE 3: blacklist filtering is incomplete: |, newlines, $(...), backticks and $IFS
  // (instead of a space) still reach the shell, and globbing gets around the "flag" word.
  const bad = BLACKLIST.find((b) => host.toLowerCase().includes(b));
  if (bad) return render(null, `Forbidden input detected: "${bad}"`);

  // CHALLENGE 3: user input is passed to a shell (command injection).
  exec(`ping -c 1 ${host}`, { timeout: 5000, maxBuffer: 64 * 1024 }, (err, stdout, stderr) => {
    render(`${stdout}${stderr}` || (err ? err.message : ''), null);
  });
};

// CHALLENGE 5: this page trusts the menu to keep customers away (see routes/index.js).
exports.users = (req, res) => {
  const backOfficeFlag = res.locals.user.role !== 'admin' ? flag(5) : null;
  res.render('admin/users', { title: 'User management', users: User.all(), backOfficeFlag });
};
