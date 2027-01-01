const challenges = require('../config/challenges');
const config = require('../config');
const Challenge = require('../models/Challenge');
const Shop = require('../models/Shop');

let lastReset = -Infinity; // time of the last reset, shared by the whole site

exports.show = (req, res) => {
  const solved = Challenge.solvedIds(req.session);
  // Finding the scoreboard is challenge 0: reveal its flag on the first visit.
  const tutorialFlag = Challenge.tutorialFlag();
  res.render('scoreboard', {
    title: 'Score Board',
    challenges: Challenge.list(solved),
    score: Challenge.score(solved),
    maxScore: challenges.reduce((s, c) => s + c.points, 0),
    solvedCount: solved.length,
    tutorialFlag,
    result: req.session.flagResult || null,
    resetMinutes: Math.round(config.resetCooldownMs / 60000),
  });
  delete req.session.flagResult;
};

exports.submit = (req, res) => {
  const id = Number(req.body.challengeId);
  const ok = Challenge.check(id, String(req.body.flag || '').trim());
  if (ok) Challenge.markSolved(req.session, id);
  req.session.flagResult = { id, ok };
  res.redirect(`/score-board#challenge-${id}`);
};

// Puts the whole site back to its initial state, for every player.
exports.reset = (req, res) => {
  const waitMs = lastReset + config.resetCooldownMs - Date.now();
  if (waitMs > 0) {
    const minutes = Math.ceil(waitMs / 60000);
    req.session.flash = { type: 'error', text: `The shop was reset a moment ago. Try again in ${minutes} minute${minutes > 1 ? 's' : ''}.` };
    return res.redirect('/score-board');
  }
  Shop.restore();
  lastReset = Date.now();
  // Logins, carts and scores live in the sessions: drop them all, then start a new one here.
  req.sessionStore.clear(() => req.session.regenerate(() => {
    req.session.flash = { type: 'success', text: 'The shop is back to its initial state. Good luck!' };
    res.redirect('/score-board');
  }));
};
