import express from 'express';
import crypto from 'node:crypto';
import { hashPassword, signToken, verifyPassword } from '../utils/auth.js';
import { requireAuth } from '../middleware/authMiddleware.js';

export function createAuthRouter(store) {
  const router = express.Router();

  router.post('/register', (req, res) => {
    const name = String(req.body?.name || '').trim();
    const email = String(req.body?.email || '').trim().toLowerCase();
    const password = String(req.body?.password || '');

    if (!name || !email || !email.includes('@')) {
      return res.status(400).json({ error: 'Valid name and email are required' });
    }
    if (password.length < 6) {
      return res.status(400).json({ error: 'Password must be at least 6 characters' });
    }

    const db = store.read();
    if (db.users.some((u) => u.email === email)) {
      return res.status(409).json({ error: 'An account with this email already exists' });
    }

    const user = {
      id: crypto.randomUUID(),
      name,
      email,
      passwordHash: hashPassword(password),
      createdAt: new Date().toISOString(),
    };
    db.users.push(user);
    store.write(db);

    const token = signToken({ sub: user.id, email: user.email, name: user.name });
    return res.status(201).json({
      token,
      user: { id: user.id, name: user.name, email: user.email },
    });
  });

  router.post('/login', (req, res) => {
    const email = String(req.body?.email || '').trim().toLowerCase();
    const password = String(req.body?.password || '');

    const db = store.read();
    const user = db.users.find((u) => u.email === email);
    if (!user || !verifyPassword(password, user.passwordHash)) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }

    const token = signToken({ sub: user.id, email: user.email, name: user.name });
    return res.json({
      token,
      user: { id: user.id, name: user.name, email: user.email },
    });
  });

  router.get('/me', requireAuth, (req, res) => {
    return res.json({ user: req.user });
  });

  return router;
}
