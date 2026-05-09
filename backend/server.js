require('dotenv').config();
const express = require('express');
const cors = require('cors');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const db = require('./db');

const app = express();
app.use(cors());
app.use(express.json());

const JWT_SECRET = process.env.JWT_SECRET || 'fallback-secret';

const generateToken = (user) => {
  return jwt.sign(
    { id: user.id, username: user.username, role: user.role, organization_id: user.organization_id },
    JWT_SECRET,
    { expiresIn: '24h' }
  );
};

const authenticate = (req, res, next) => {
  const token = req.headers.authorization?.split(' ')[1];
  if (!token) return res.status(401).json({ error: 'Unauthorized' });

  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    req.user = decoded;
    next();
  } catch (err) {
    res.status(401).json({ error: 'Invalid token' });
  }
};

const authorize = (roles) => (req, res, next) => {
  if (!roles.includes(req.user.role)) {
    return res.status(403).json({ error: 'Forbidden' });
  }
  next();
};


app.post('/api/auth/login', (req, res) => {
  const { username, password } = req.body;

  if (username === process.env.SUPER_ADMIN_USERNAME && password === process.env.SUPER_ADMIN_PASSWORD) {
    const user = { id: 0, username: 'admin', role: 'super_admin', organization_id: null };
    return res.json({ token: generateToken(user), user });
  }

  const user = db.prepare('SELECT * FROM users WHERE username = ?').get(username);
  if (!user || !bcrypt.compareSync(password, user.password_hash)) {
    return res.status(401).json({ error: 'Invalid credentials' });
  }

  res.json({ token: generateToken(user), user: { id: user.id, username: user.username, role: user.role, organization_id: user.organization_id } });
});

app.post('/api/auth/signup', (req, res) => {
  const { username, password, organization_id } = req.body;
  const hash = bcrypt.hashSync(password, 10);

  try {
    const info = db.prepare('INSERT INTO users (username, password_hash, role, organization_id) VALUES (?, ?, ?, ?)')
      .run(username, hash, 'admin', organization_id);
    res.status(201).json({ message: 'User created', id: info.lastInsertRowid });
  } catch (err) {
    res.status(400).json({ error: 'Username already exists or invalid organization' });
  }
});


app.get('/api/super/organizations', authenticate, authorize(['super_admin']), (req, res) => {
  const orgs = db.prepare('SELECT * FROM organizations').all();
  res.json(orgs);
});

app.post('/api/super/organizations', authenticate, authorize(['super_admin']), (req, res) => {
  const { name } = req.body;
  try {
    const info = db.prepare('INSERT INTO organizations (name) VALUES (?)').run(name);
    res.status(201).json({ id: info.lastInsertRowid, name });
  } catch (err) {
    res.status(400).json({ error: 'Organization already exists' });
  }
});


app.get('/api/admin/flags', authenticate, authorize(['admin']), (req, res) => {
  const flags = db.prepare('SELECT * FROM feature_flags WHERE organization_id = ?').all(req.user.organization_id);
  res.json(flags);
});

app.post('/api/admin/flags', authenticate, authorize(['admin']), (req, res) => {
  const { key, description, is_enabled } = req.body;
  try {
    const info = db.prepare('INSERT INTO feature_flags (key, description, is_enabled, organization_id) VALUES (?, ?, ?, ?)')
      .run(key, description, is_enabled ? 1 : 0, req.user.organization_id);
    res.status(201).json({ id: info.lastInsertRowid, key, description, is_enabled });
  } catch (err) {
    res.status(400).json({ error: 'Flag key already exists for this organization' });
  }
});

app.patch('/api/admin/flags/:id', authenticate, authorize(['admin']), (req, res) => {
  const { is_enabled } = req.body;
  const { id } = req.params;
  db.prepare('UPDATE feature_flags SET is_enabled = ? WHERE id = ? AND organization_id = ?')
    .run(is_enabled ? 1 : 0, id, req.user.organization_id);
  res.json({ success: true });
});

app.delete('/api/admin/flags/:id', authenticate, authorize(['admin']), (req, res) => {
  const { id } = req.params;
  db.prepare('DELETE FROM feature_flags WHERE id = ? AND organization_id = ?')
    .run(id, req.user.organization_id);
  res.json({ success: true });
});


app.get('/api/user/check', (req, res) => {
  const { key, organization_id } = req.query;
  if (!key || !organization_id) return res.status(400).json({ error: 'Missing key or organization_id' });

  const flag = db.prepare('SELECT is_enabled FROM feature_flags WHERE key = ? AND organization_id = ?')
    .get(key, organization_id);

  res.json({ enabled: flag ? !!flag.is_enabled : false });
});

app.get('/api/public/organizations', (req, res) => {
  const orgs = db.prepare('SELECT id, name FROM organizations').all();
  res.json(orgs);
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
