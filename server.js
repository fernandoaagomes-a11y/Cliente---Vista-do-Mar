// server.js
// Servidor Express: serve as paginas publicas/admin e expoe a API usada por elas.

require('dotenv').config();
const path = require('path');
const express = require('express');
const session = require('express-session');
const db = require('./db');

const app = express();
const PORT = process.env.PORT || 3000;
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || 'troque-esta-senha';
const SESSION_SECRET = process.env.SESSION_SECRET || 'troque-este-texto-aleatorio';

app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

app.use(session({
  secret: SESSION_SECRET,
  resave: false,
  saveUninitialized: false,
  cookie: {
    maxAge: 1000 * 60 * 60 * 8, // sessao dura 8 horas
    httpOnly: true,
  },
}));

// Middleware que bloqueia rotas de admin se ninguem tiver feito login.
function requireAuth(req, res, next) {
  if (req.session && req.session.loggedIn) {
    return next();
  }
  return res.status(401).json({ error: 'Nao autenticado.' });
}

// ---------- Rota publica: todo o conteudo da pagina do hospede ----------

app.get('/api/content', (req, res) => {
  res.json({
    settings: db.getSettings(),
    contacts: db.getContacts(),
    recommendations: db.getRecommendations(),
    hospitals: db.getHospitals(),
  });
});

// ---------- Login / logout do admin ----------

app.post('/api/admin/login', (req, res) => {
  const { password } = req.body;
  if (password && password === ADMIN_PASSWORD) {
    req.session.loggedIn = true;
    return res.json({ ok: true });
  }
  return res.status(401).json({ error: 'Senha incorreta.' });
});

app.post('/api/admin/logout', (req, res) => {
  req.session.destroy(() => res.json({ ok: true }));
});

app.get('/api/admin/session', (req, res) => {
  res.json({ loggedIn: Boolean(req.session && req.session.loggedIn) });
});

// ---------- Configuracoes gerais (settings) ----------

app.put('/api/admin/settings', requireAuth, (req, res) => {
  const updated = db.updateSettings(req.body);
  res.json(updated);
});

// ---------- Contatos de emergencia ----------

app.post('/api/admin/contacts', requireAuth, (req, res) => {
  res.json(db.createContact(req.body));
});
app.put('/api/admin/contacts/:id', requireAuth, (req, res) => {
  res.json(db.updateContact(req.params.id, req.body));
});
app.delete('/api/admin/contacts/:id', requireAuth, (req, res) => {
  db.deleteContact(req.params.id);
  res.json({ ok: true });
});

// ---------- Recomendacoes ----------

app.post('/api/admin/recommendations', requireAuth, (req, res) => {
  res.json(db.createRecommendation(req.body));
});
app.put('/api/admin/recommendations/:id', requireAuth, (req, res) => {
  res.json(db.updateRecommendation(req.params.id, req.body));
});
app.delete('/api/admin/recommendations/:id', requireAuth, (req, res) => {
  db.deleteRecommendation(req.params.id);
  res.json({ ok: true });
});

// ---------- Hospitais ----------

app.post('/api/admin/hospitals', requireAuth, (req, res) => {
  res.json(db.createHospital(req.body));
});
app.put('/api/admin/hospitals/:id', requireAuth, (req, res) => {
  res.json(db.updateHospital(req.params.id, req.body));
});
app.delete('/api/admin/hospitals/:id', requireAuth, (req, res) => {
  db.deleteHospital(req.params.id);
  res.json({ ok: true });
});

// URL amigavel para o painel de admin
app.get('/admin', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'admin.html'));
});

app.listen(PORT, () => {
  console.log(`Servidor rodando em http://localhost:${PORT}`);
});
