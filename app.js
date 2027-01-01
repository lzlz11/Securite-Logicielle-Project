/*
Project 2: Capture the Flag (CTF) Challenges 
Students : 

LIU Yuefan 
LI Mouzheng 
LI Zheng 
ZHANG Hongdao
DO NASCIMENTO RODRIGUES BARBOSA Helton 

*/
const path = require('path');
const express = require('express');
const session = require('express-session');
const config = require('./config');
const Shop = require('./models/Shop');
const locals = require('./middlewares/locals');
const routes = require('./routes');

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
  Shop.restore(); // clean shop on every start
  const server = app.listen(port, () => {
    if (require.main === module) console.log(`CampusMart running on http://localhost:${port}`);
    // CHALLENGE 8: start the admin bot that reads new reviews (enabled in the deployed container).
    if (process.env.ENABLE_BOT) {
      const startBot = () => require('./bot/admin-bot').startBot({
        baseUrl: `http://localhost:${server.address().port}`,
        intervalMs: Number(process.env.BOT_INTERVAL_MS) || 60000,
      });
      let bot = startBot();
      // The bot remembers the reviews it has read and its own login: a reset needs a new one.
      Shop.onRestore(() => { bot.stop(); bot = startBot(); });
    }
  });
  return server;
}

module.exports = { app, start };

if (require.main === module) start();
