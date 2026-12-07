// Challenge progress is kept per player in the session (no database table needed).
const crypto = require('crypto');
const challenges = require('../config/challenges');
const flag = require('../config/flags');

const sha = (s) => crypto.createHash('sha256').update(s).digest('hex');

module.exports = {
  list(solved) {
    return challenges.map(({ flagHash, ...c }) => ({ ...c, solved: solved.includes(c.id), available: c.implemented && Boolean(flagHash) }));
  },
  check(id, submitted) {
    const c = challenges.find((x) => x.id === id);
    if (!c || !c.implemented || !c.flagHash) return false;
    const a = Buffer.from(sha(submitted), 'hex');
    const b = Buffer.from(c.flagHash, 'hex');
    return crypto.timingSafeEqual(a, b);
  },
  solvedIds(session) {
    return session.solved || [];
  },
  markSolved(session, id) {
    session.solved = [...new Set([...(session.solved || []), id])];
  },
  score(solved) {
    return challenges.filter((c) => solved.includes(c.id)).reduce((s, c) => s + c.points, 0);
  },
  tutorialFlag() {
    return flag(0);
  },
};
