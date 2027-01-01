const { exec } = require('child_process');

// CHALLENGE 3: user input is passed to a shell (command injection). Resolves to what it printed.
module.exports = (host) => new Promise((resolve) => {
  exec(`ping -c 1 ${host}`, { timeout: 5000, maxBuffer: 64 * 1024 }, (err, stdout, stderr) => {
    resolve(`${stdout}${stderr}` || (err ? err.message : ''));
  });
});
