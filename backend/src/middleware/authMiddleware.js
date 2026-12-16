import { verifyToken } from '../utils/auth.js';

/**
 * Express middleware that validates the Authorization Bearer JWT token.
 */
export function requireAuth(req, res, next) {
  const header = req.headers.authorization || '';
  if (!header.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Authentication required' });
  }

  const token = header.slice('Bearer '.length).trim();
  const payload = verifyToken(token);
  if (!payload || !payload.sub) {
    return res.status(401).json({ error: 'Invalid or expired token' });
  }

  req.user = { id: payload.sub, email: payload.email, name: payload.name };
  next();
}
