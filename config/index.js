const path = require('path');
const os = require('os');
const crypto = require('crypto');

module.exports = {
  port: Number(process.env.PORT) || 3000,
  dbFile: process.env.DB_FILE || path.join(__dirname, '..', 'data', 'campusmart.db'),
  // Challenge 3 flag file, written at startup. Must be on a writable path (tmpfs in Docker).
  serverFlagFile: process.env.SERVER_FLAG_FILE || path.join(os.tmpdir(), 'flag_s3rv3r.txt'),
  sessionSecret: process.env.SESSION_SECRET || crypto.randomBytes(32).toString('hex'),
  flagPrefix: 'CMCTF',
};
