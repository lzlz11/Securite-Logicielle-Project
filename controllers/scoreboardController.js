const challenges = require('../config/challenges');
const Challenge = require('../models/Challenge');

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
