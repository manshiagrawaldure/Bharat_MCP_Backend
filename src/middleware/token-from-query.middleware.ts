import { Request, Response, NextFunction } from 'express';

export const attachTokenFromQuery = (paramName: string) => {
  return (req: Request, _res: Response, next: NextFunction) => {
    const value = req.query[paramName];
    if (typeof value === 'string' && value.trim()) {
      req.body = { ...req.body, token: value.trim() };
    }
    next();
  };
};

