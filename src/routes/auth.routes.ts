                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      import { Router } from 'express';
import { register, login, refresh, verifyEmail, forgotPassword, resetPassword, logout } from '../controllers/auth.controller';
import { validateBody } from '../middleware/validate.middleware';
import {
  registerDto,
  loginDto,
  refreshDto,
  verifyEmailDto,
  forgotPasswordDto,
  resetPasswordDto
} from '../dtos/auth.dto';
import { requireAuth } from '../middleware/auth.middleware';
import { loginLimiter, registerLimiter, forgotPasswordLimiter } from '../middleware/rate-limiters';
import { attachTokenFromHeader } from '../middleware/token-from-header.middleware';
import { attachTokenFromQuery } from '../middleware/token-from-query.middleware';
import { attachRefreshFromAuthHeader } from '../middleware/refresh-from-authorization.middleware';
import { attachRefreshFromCookie } from '../middleware/refresh-from-cookie.middleware';

const router = Router();

router.post('/register', registerLimiter, validateBody(registerDto), register);
router.post('/login', loginLimiter, validateBody(loginDto), login);
router.get(
  '/refresh',
  attachRefreshFromCookie,
  attachRefreshFromAuthHeader,
  validateBody(refreshDto),
  refresh
);
router.get(
  '/verify-email',
  attachTokenFromHeader('x-verification-token'),
  attachTokenFromQuery('token'),
  validateBody(verifyEmailDto),
  verifyEmail
);
router.post('/forgot-password', forgotPasswordLimiter, validateBody(forgotPasswordDto), forgotPassword);
router.post(
  '/reset-password',
  attachTokenFromHeader('x-reset-token'),
  attachTokenFromQuery('token'),
  validateBody(resetPasswordDto),
  resetPassword
);
router.post('/logout', requireAuth, logout);

export { router as authRouter };

