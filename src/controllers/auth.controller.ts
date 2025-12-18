import { Request, Response } from 'express';
import { AuthService } from '../services/auth.service';
import { env } from '../config/config';

const authService = new AuthService();

export const register = async (req: Request, res: Response) => {
  try {
    const result = await authService.register(req.body);
    return res.status(201).json(result);
  } catch (err: any) {
    return res.status(400).json({ message: err.message || 'Registration failed' });
  }
};

export const login = async (req: Request, res: Response) => {
  try {
    const result = await authService.login(req.body);
    // Set refresh token in httpOnly cookie
    if (result.refreshToken) {
      res.cookie(env.refreshCookieName, result.refreshToken, {
        httpOnly: true,
        secure: env.cookieSecure,
        sameSite: env.cookieSameSite,
        domain: env.cookieDomain,
        path: '/api/auth/refresh',
        maxAge: 30 * 24 * 60 * 60 * 1000 // align with refresh expiry default 30d
      });
      delete result.refreshToken;
      delete result.refreshJti;
    }
    return res.status(200).json(result);
  } catch (err: any) {
    const message = err.message || 'Login failed';
    const status = message.toLowerCase().includes('locked') ? 429 : 401;
    // If email not verified, respond 403 with helper info (dev token if available)
    if (message.toLowerCase().includes('email not verified')) {
      return res.status(403).json({
        message,
        needEmailVerification: true,
        verificationToken: err.verificationToken
      });
    }
    return res.status(status).json({ message });
  }
};

export const refresh = async (req: Request, res: Response) => {
  try {
    const result = await authService.refresh(req.body);
    return res.status(200).json(result);
  } catch (err: any) {
    return res.status(401).json({ message: err.message || 'Refresh failed' });
  }
};

export const verifyEmail = async (req: Request, res: Response) => {
  try {
    const result = await authService.verifyEmail(req.body);
    return res.status(200).json(result);
  } catch (err: any) {
    return res.status(400).json({ message: err.message || 'Verification failed' });
  }
};

export const forgotPassword = async (req: Request, res: Response) => {
  try {
    const result = await authService.forgotPassword(req.body);
    return res.status(200).json(result);
  } catch (err: any) {
    return res.status(200).json({ message: 'If that email exists, a reset link has been sent' });
  }
};

export const resetPassword = async (req: Request, res: Response) => {
  try {
    const result = await authService.resetPassword(req.body);
    return res.status(200).json(result);
  } catch (err: any) {
    return res.status(400).json({ message: err.message || 'Reset failed' });
  }
};

export const logout = async (req: Request, res: Response) => {
  try {
    const accessJti = req.auth?.jti;
    const accessExp = req.auth?.exp;
    const refreshToken = req.body?.refreshToken || req.cookies?.[env.refreshCookieName];
    const result = await authService.logout(accessJti, accessExp, refreshToken);
    res.clearCookie(env.refreshCookieName, {
      httpOnly: true,
      secure: env.cookieSecure,
      sameSite: env.cookieSameSite,
      domain: env.cookieDomain,
      path: '/api/auth/refresh'
    });
    return res.status(200).json(result);
  } catch (err: any) {
    return res.status(200).json({ message: 'Logged out' });
  }
};

