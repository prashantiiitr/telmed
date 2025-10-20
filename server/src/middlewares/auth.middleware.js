import { verify } from '../services/jwt.service.js';
import User from '../models/User.js';

export default async function authMiddleware(req, res, next) {
  try {
    const header = req.headers.authorization;
    if (!header || !header.startsWith('Bearer ')) {
      return res.status(401).json({ error: 'Unauthorized' });
    }
    const token = header.split(' ')[1];
    let payload;
    try {
      payload = verify(token);
    } catch (err) {
      return res.status(401).json({ error: 'Invalid token' });
    }
    const user = await User.findById(payload.id);
    if (!user) return res.status(401).json({ error: 'Unauthorized' });
    req.user = user;
    return next();
  } catch (err) {
    console.error('authMiddleware error', err);
    return res.status(500).json({ error: 'Internal Server Error' });
  }
}
