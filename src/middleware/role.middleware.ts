import { Request, Response, NextFunction } from 'express';
import { Role } from '../constants/roles';

export const requireRole =
  (roles: Role[]) => (req: Request, res: Response, next: NextFunction) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return res.status(403).json({ message: 'Forbidden' });
    }
    next();
  };

