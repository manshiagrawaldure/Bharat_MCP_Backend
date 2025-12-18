import { Request, Response, NextFunction } from 'express';
import { verifyAccessToken } from '../utils/jwt';
import { tokenStore } from '../services/token-store.factory';

export const requireAuth = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const header = req.headers.authorization || '';
    const token = header.startsWith('Bearer ') ? header.slice(7) : null;
    if (!token) return res.status(401).json({ message: 'Unauthorized' });

    const payload = verifyAccessToken(token);
    if (payload.type !== 'access') return res.status(401).json({ message: 'Unauthorized' });

    const [tokenRevoked, userBlocked] = await Promise.all([
      tokenStore.isTokenBlacklisted(payload.jti),
      tokenStore.isUserBlocked(payload.sub)
    ]);
    if (tokenRevoked) return res.status(401).json({ message: 'Token revoked' });
    if (userBlocked) return res.status(401).json({ message: 'Session invalidated' });

    req.user = { id: payload.sub, email: payload.email, role: payload.role };
    req.auth = { jti: payload.jti, exp: payload.exp, sub: payload.sub };
    next();
  } catch {
    return res.status(401).json({ message: 'Unauthorized' });
  }
};

