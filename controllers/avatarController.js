const fs = require('fs');
const os = require('os');
const path = require('path');
const multer = require('multer');
const { db } = require('../models/db');
const flag = require('../config/flags');

// Uploaded avatars are kept in a writable temp folder (the container is read-only except /tmp).
const UPLOAD_DIR = path.join(os.tmpdir(), 'campusmart-uploads');
fs.mkdirSync(UPLOAD_DIR, { recursive: true });

const TYPES = { '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.gif': 'image/gif', '.svg': 'image/svg+xml' };

// Keep each uploaded file's extension so it is served with the right type.
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, UPLOAD_DIR),
  filename: (req, file, cb) => cb(null, Date.now() + path.extname(file.originalname).toLowerCase()),
});
const upload = multer({ storage });

exports.upload = upload.single('avatar');

// CHALLENGE 9: an SVG is allowed as an avatar, and an SVG can contain a <script>.
exports.saveAvatar = (req, res) => {
  if (req.file) {
    db.prepare('UPDATE users SET avatar = ? WHERE id = ?').run(`/uploads/${req.file.filename}`, res.locals.user.id);
  }
  res.redirect('/profile');
};

exports.serve = (req, res) => {
  const name = path.basename(req.params.name); // basename stops ../ path traversal
  const file = path.join(UPLOAD_DIR, name);
  if (!fs.existsSync(file)) return res.status(404).send('Not found');
  const ext = path.extname(name).toLowerCase();
  if (ext === '.svg') {
    // CHALLENGE 9: the SVG is served inline from the shop's own origin, and a sensitive cookie is
    // left readable by script (not HttpOnly). Opening the SVG runs its script, which can read the
    // cookie with document.cookie.
    res.cookie('cm_secret', flag(9), { httpOnly: false, sameSite: 'lax' });
  }
  res.type(TYPES[ext] || 'application/octet-stream');
  return res.sendFile(file);
};
