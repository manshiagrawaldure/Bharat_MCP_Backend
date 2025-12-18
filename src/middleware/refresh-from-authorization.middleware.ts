import { Request, Response, NextFunction } from 'express';

export const attachRefreshFromAuthHeader = (req: Request, _res: Response, next: NextFunction) => {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : null;
  if (token) {
    req.body = { ...req.body, refreshToken: token };
  }
  next();
};

