const path = require('path');
const express = require('express');
const session = require('express-session');
const config = require('./config');
const { reset } = require('./models/db');
const locals = require('./middlewares/locals');
const routes = require('./routes');

reset(); // fresh database on every start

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

app.listen(config.port, () => console.log(`CampusMart running on http://localhost:${config.port}`));
