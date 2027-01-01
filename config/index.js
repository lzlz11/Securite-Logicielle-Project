const path = require('path');
const os = require('os');
const crypto = require('crypto');

module.exports = {
  port: Number(process.env.PORT) || 3000,
  dbFile: process.env.DB_FILE || path.join(__dirname, '..', 'data', 'campusmart.db'),
  // Challenge 3 flag file, written at startup when the command runs here (no toolsUrl).
  serverFlagFile: process.env.SERVER_FLAG_FILE || path.join(os.tmpdir(), 'flag_s3rv3r.txt'),
  // Challenge 3: address of the admin-tools container. Without it the command runs in this process.
  toolsUrl: process.env.TOOLS_URL || null,
  // Uploaded avatars (challenge 9). Must be on a writable path too.
  uploadDir: process.env.UPLOAD_DIR || path.join(os.tmpdir(), 'campusmart-uploads'),
  // A directory that holds nothing but the shop's own files: a reset empties it. Only set in the
  // container (docker-compose.yml), never point it at a shared folder.
  scratchDir: process.env.SCRATCH_DIR || null,
  // Anyone can reset the shop, but only once in this time for the whole site.
  resetCooldownMs: 5 * 60 * 1000,
  sessionSecret: process.env.SESSION_SECRET || crypto.randomBytes(32).toString('hex'),
  flagPrefix: 'CMCTF',
};
