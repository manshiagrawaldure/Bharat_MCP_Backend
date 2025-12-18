import { Request, Response, NextFunction } from 'express';
import { env } from '../config/config';

export const attachRefreshFromCookie = (req: Request, _res: Response, next: NextFunction) => {
  const token = req.cookies?.[env.refreshCookieName];
  if (token) {
    req.body = { ...req.body, refreshToken: token };
  }
  next();
};

