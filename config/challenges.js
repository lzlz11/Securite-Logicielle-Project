// Scoreboard challenge catalogue.
// Only the SHA-256 of each flag is stored here, so reading this file through a
// vulnerability does not leak every flag at once. Real flags: solutions/FLAGS.md
module.exports = [
  { id: 0, owner: '-', category: 'Tutorial', difficulty: 1, name: 'Find the Scoreboard',
    description: 'Every good hunt starts with a map. Find the hidden scoreboard.',
    hint: 'Robots are told not to go somewhere... and developers leave comments in JavaScript.',
    implemented: true },
  { id: 1, owner: 'A', category: 'Injection', difficulty: 1, name: 'Admin Login', description: 'Log in as the administrator without knowing the password.', hint: 'What happens if your username contains a quote?', implemented: true },
  { id: 2, owner: 'A', category: 'Injection', difficulty: 2, name: 'Leaky Search', description: 'The product search knows more than products. Find what the shop keeps in its hidden tables.', hint: 'UNION SELECT needs the same number of columns.', implemented: true },
  { id: 3, owner: 'A', category: 'Injection', difficulty: 3, name: 'Server Check', description: 'The admin network tool runs ping for you. Make it run something else.', hint: 'The blacklist is not complete: think about pipes and $IFS.', implemented: true },
  { id: 4, owner: 'B', category: 'Broken Access Control', difficulty: 1, name: "Someone Else's Order", description: 'Read an order that is not yours.', hint: 'Order ids are just numbers in the URL.', implemented: true },
  { id: 5, owner: 'B', category: 'Broken Access Control', difficulty: 2, name: 'Hidden Back Office', description: 'Reach the user management page without being admin.', hint: 'Hiding a menu item is not access control.', implemented: true },
  { id: 6, owner: 'B', category: 'Broken Access Control', difficulty: 3, name: 'Self-Promotion', description: 'Register an account that is already an administrator.', hint: 'Does the server only take the fields shown in the form?', implemented: true },
  { id: 7, owner: 'C', category: 'XSS', difficulty: 1, name: 'Echo Echo', description: 'Make the search page run your JavaScript.', hint: 'Your search term is printed back on the page. Your own cookie is worthless, but support opens the pages you report.', implemented: true },
  { id: 8, owner: 'C', category: 'XSS', difficulty: 2, name: 'Poisoned Review', description: 'An admin reads new reviews every minute. Steal their cookie.', hint: 'Stored XSS + a request to a server you control (or the shop itself).', implemented: true },
  { id: 9, owner: 'C', category: 'XSS', difficulty: 3, name: 'Avatar Bomb', description: 'Upload an avatar that executes script.', hint: 'An image does not have to be a bitmap. A moderator opens every new SVG avatar, with their own cookies.', implemented: true },
  { id: 10, owner: 'D', category: 'Broken Authentication', difficulty: 1, name: 'Weak Password', page: '/challenges/10', description: 'The intern of the shop, "intern10", never changed a very common password. Log in as them.', hint: 'Try the lists of most used passwords: a word followed by 123.', implemented: true },
  { id: 11, owner: 'D', category: 'Broken Authentication', difficulty: 2, name: 'Remember Me', page: '/challenges/11', description: 'Abuse the "remember me" cookie to become admin. The administrator of this page is "ops_lead".', hint: 'Tick "remember me", then decode the cookie. Encoding is not encryption.', implemented: true },
  { id: 12, owner: 'D', category: 'Broken Authentication', difficulty: 3, name: 'Forged Token', page: '/challenges/12', description: 'Forge a valid API token with the admin role.', hint: 'The token is payload.signature (HMAC-SHA256). The secret is a forgotten development default: dev-????-secret, with a common English word.', implemented: true },
  { id: 13, owner: 'E', category: 'Business Logic', difficulty: 1, name: 'Negative Shopping', description: 'Make the shop pay you.', hint: 'What is the smallest quantity you can order?' },
  { id: 14, owner: 'E', category: 'Business Logic', difficulty: 2, name: 'Infinite Coupon', description: 'Use a one-time coupon more than once and get the secret product for free.', hint: 'Who checks that the coupon was already used?' },
  { id: 15, owner: 'E', category: 'Path Traversal', difficulty: 3, name: 'Invoice Escape', description: 'Read a file outside the invoices folder.', hint: '../ is filtered... but only once, and only in one encoding.' },
];

const crypto = require('crypto');
const sha = (s) => crypto.createHash('sha256').update(s).digest('hex');
// Flag hashes (sha256). Generate with: node -e "console.log(require('crypto').createHash('sha256').update('CMCTF{...}').digest('hex'))"
const HASHES = require('./flag-hashes.json');
// Set `implemented: true` on a challenge once its vulnerable feature is merged.
module.exports.forEach((c) => { c.flagHash = HASHES[c.id] || ''; c.points = c.difficulty * 100; c.implemented = Boolean(c.implemented); });
module.exports.sha = sha;
