import { Request, Response, NextFunction } from 'express';

export const attachTokenFromHeader = (headerName: string) => {
  const key = headerName.toLowerCase();
  return (req: Request, _res: Response, next: NextFunction) => {
    const headerToken = req.headers[key];
    if (typeof headerToken === 'string' && headerToken.trim()) {
      req.body = { ...req.body, token: headerToken.trim() };
    }
    next();
  };
};

