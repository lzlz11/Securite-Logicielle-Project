// Starts CampusMart in this process on a random port with a fresh temporary database.
// node:test runs every test file in its own process, so each file gets its own shop.
const fs = require('fs');
const os = require('os');
const path = require('path');

function startShop() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'campusmart-test-'));
  process.env.DB_FILE = path.join(dir, 'shop.db');
  process.env.SERVER_FLAG_FILE = path.join(dir, 'flag_s3rv3r.txt');
  process.env.NODE_NO_WARNINGS = '1';
  const { start } = require('../../app');
  const server = start(0);
  return new Promise((resolve) => {
    server.once('listening', () => {
      resolve({
        url: `http://127.0.0.1:${server.address().port}`,
        dir,
        close: () => new Promise((done) => server.close(done)),
      });
    });
  });
}

module.exports = { startShop };
