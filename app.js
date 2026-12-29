/*
Project 2: Capture the Flag (CTF) Challenges 
Students : 

LIU Yuefan 
LI Mouzheng 
LI Zheng 
ZHANG Hongdao
DO NASCIMENTO RODRIGUES BARBOSA Helton 

*/
const fs = require('fs');
const path = require('path');
const express = require('express');
const session = require('express-session');
const config = require('./config');
const { reset } = require('./models/db');
const locals = require('./middlewares/locals');
const routes = require('./routes');
const flag = require('./config/flags');

const app = express();
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));
app.disable('x-powered-by');

app.use(express.static(path.join(__dirname, 'public')));
app.use(express.urlencoded({ extended: false }));
app.use(express.json());
app.use(session({
  name: 'cm.sid',
  secret: config.sessionSecret,
  resave: false,
  saveUninitialized: true,
  cookie: { httpOnly: true, sameSite: 'lax' },
}));
app.use(locals);
app.use(routes);

app.use((req, res) => res.status(404).render('error', { title: 'Not found', message: 'This page does not exist.' }));
// eslint-disable-next-line no-unused-vars
app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).render('error', { title: 'Error', message: 'Something went wrong.' });
});

// Resets the shop and starts listening. Returns the http.Server (port 0 = random port).
function start(port = config.port) {
  reset(); // fresh database on every start
  // CHALLENGE 3: the flag lives in a file that only command injection can read.
  fs.writeFileSync(config.serverFlagFile, `${flag(3)}\n`);
  const server = app.listen(port, () => {
    if (require.main === module) console.log(`CampusMart running on http://localhost:${port}`);
    // CHALLENGE 8: start the admin bot that reads new reviews (enabled in the deployed container).
    if (process.env.ENABLE_BOT) {
      require('./bot/admin-bot').startBot({
        baseUrl: `http://localhost:${server.address().port}`,
        intervalMs: Number(process.env.BOT_INTERVAL_MS) || 60000,
      });
    }
  });
  return server;
}

module.exports = { app, start };

if (require.main === module) start();
