// The initial state of the shop, restored at startup and by the reset button of the scoreboard.
const fs = require('fs');
const path = require('path');
const config = require('../config');
const flag = require('../config/flags');
const { reset: resetDatabase } = require('./db');

const hooks = [];

function remove(file) {
  try {
    fs.rmSync(file, { recursive: true, force: true });
  } catch {
    // A player with a shell can leave a file that cannot be deleted: it must not block the reset.
  }
}

module.exports = {
  // fn runs after every restore, for parts of the shop that keep their own memory (the admin bot).
  onRestore(fn) {
    hooks.push(fn);
  },

  // Puts back everything a player can change on disk, including what a shell (challenge 3) can
  // delete or damage.
  restore() {
    if (config.scratchDir) {
      fs.readdirSync(config.scratchDir).forEach((name) => remove(path.join(config.scratchDir, name)));
    }
    remove(config.uploadDir);
    remove(config.serverFlagFile);
    resetDatabase();
    fs.mkdirSync(config.uploadDir, { recursive: true });
    // CHALLENGE 3: the flag lives in a file that only command injection can read. The admin-tools
    // container, when there is one, writes it on its side.
    if (!config.toolsUrl) fs.writeFileSync(config.serverFlagFile, `${flag(3)}\n`);
    hooks.forEach((fn) => fn());
  },
};
