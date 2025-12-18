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
      // For temporary testing: keep refresh token in response when explicitly allowed
      const exposeRefresh = env.nodeEnv === 'development' || process.env.EXPOSE_REFRESH_IN_RESPONSE === 'true';
      if (!exposeRefresh) {
        delete result.refreshToken;
        delete result.refreshJti;
      }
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

export const resendVerification = async (req: Request, res: Response) => {
  try {
    const result = await authService.resendVerification(req.body);
    return res.status(200).json(result);
  } catch (err: any) {
    return res.status(400).json({ message: err.message || 'Resend failed' });
  }
};

export const changePassword = async (req: Request, res: Response) => {
  try {
    if (!req.user) return res.status(401).json({ message: 'Unauthorized' });
    const result = await authService.changePassword(req.user.id, req.body);
    // Clear refresh cookie; client must log in again
    res.clearCookie(env.refreshCookieName, {
      httpOnly: true,
      secure: env.cookieSecure,
      sameSite: env.cookieSameSite,
      domain: env.cookieDomain,
      path: '/api/auth/refresh'
    });
    return res.status(200).json(result);
  } catch (err: any) {
    return res.status(400).json({ message: err.message || 'Change password failed' });
  }
};

export const me = async (req: Request, res: Response) => {
  try {
    if (!req.user) return res.status(401).json({ message: 'Unauthorized' });
    const result = await authService.me(req.user.id);
    return res.status(200).json(result);
  } catch (err: any) {
    return res.status(400).json({ message: err.message || 'Fetch failed' });
  }
};

export const updateProfile = async (req: Request, res: Response) => {
  try {
    if (!req.user) return res.status(401).json({ message: 'Unauthorized' });
    const result = await authService.updateProfile(req.user.id, req.body);
    return res.status(200).json(result);
  } catch (err: any) {
    return res.status(400).json({ message: err.message || 'Update failed' });
  }
};

export const deleteAccount = async (req: Request, res: Response) => {
  try {
    if (!req.user) return res.status(401).json({ message: 'Unauthorized' });
    const result = await authService.deleteAccount(req.user.id, req.body, req.auth?.jti, req.auth?.exp);
    res.clearCookie(env.refreshCookieName, {
      httpOnly: true,
      secure: env.cookieSecure,
      sameSite: env.cookieSameSite,
      domain: env.cookieDomain,
      path: '/api/auth/refresh'
    });
    return res.status(200).json(result);
  } catch (err: any) {
    return res.status(400).json({ message: err.message || 'Delete failed' });
  }
};

