const fs = require('fs');
const path = require('path');
const multer = require('multer');
const { db } = require('../models/db');
const { visit } = require('../bot/visitor');
const config = require('../config');
const flag = require('../config/flags');

// Uploaded avatars are kept in a writable temp folder (the container is read-only except /tmp).
const UPLOAD_DIR = config.uploadDir;

const TYPES = { '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.gif': 'image/gif', '.svg': 'image/svg+xml' };

// Keep each uploaded file's extension so it is served with the right type.
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, UPLOAD_DIR),
  filename: (req, file, cb) => cb(null, Date.now() + path.extname(file.originalname).toLowerCase()),
});
const upload = multer({ storage });

exports.upload = upload.single('avatar');

// CHALLENGE 9: an SVG is allowed as an avatar, and an SVG can contain a <script>. A moderator opens
// every new SVG on the shop's own origin; the flag is in the moderator's cookie, which a script can
// read (not HttpOnly).
exports.saveAvatar = async (req, res, next) => {
  if (!req.file) return res.redirect('/profile');
  const avatar = `/uploads/${req.file.filename}`;
  try {
    db.prepare('UPDATE users SET avatar = ? WHERE id = ?').run(avatar, res.locals.user.id);
    let text = 'Avatar updated.';
    if (avatar.endsWith('.svg')) {
      text += ` ${await visit('A moderator', req.socket.localPort, avatar, `cm_secret=${flag(9)}`)}`;
    }
    req.session.flash = { type: 'success', text };
    res.redirect('/profile');
  } catch (e) {
    next(e);
  }
};

exports.serve = (req, res) => {
  const name = path.basename(req.params.name); // basename stops ../ path traversal
  const file = path.join(UPLOAD_DIR, name);
  if (!fs.existsSync(file)) return res.status(404).send('Not found');
  // CHALLENGE 9: an SVG is served inline from the shop's own origin, so opening it runs its script.
  res.type(TYPES[path.extname(name).toLowerCase()] || 'application/octet-stream');
  return res.sendFile(file);
};
