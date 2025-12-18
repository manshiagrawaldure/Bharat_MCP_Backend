import dotenv from 'dotenv';

dotenv.config();

const toNumber = (value: string | undefined, fallback: number): number => {
  const parsed = Number(value);
  return Number.isNaN(parsed) ? fallback : parsed;
};

const toDuration = (value: string | undefined, fallback: string): string | number => {
  if (!value) return fallback;
  const parsed = Number(value);
  return Number.isNaN(parsed) ? value : parsed;
};

export const env = {
  nodeEnv: process.env.NODE_ENV || 'development',
  port: toNumber(process.env.PORT, 5000),
  apiBaseUrl: process.env.API_BASE_URL || '/api',
  mongoUri: process.env.MONGODB_URI || 'mongodb://localhost:27017/auth_system',
  redisUrl: process.env.REDIS_URL || '',
  jwtAccessSecret: process.env.JWT_ACCESS_SECRET || 'change_me_access',
  jwtRefreshSecret: process.env.JWT_REFRESH_SECRET || 'change_me_refresh',
  jwtAccessExpiry: toDuration(process.env.JWT_ACCESS_EXPIRY, '1h'),
  jwtRefreshExpiry: toDuration(process.env.JWT_REFRESH_EXPIRY, '30d'),
  bcryptRounds: toNumber(process.env.BCRYPT_ROUNDS, 12),
  rateLimitWindowMinutes: toNumber(process.env.RATE_LIMIT_WINDOW_MINUTES, 15),
  rateLimitMaxAttempts: toNumber(process.env.RATE_LIMIT_MAX_ATTEMPTS, 100),
  accountLockMinutes: toNumber(process.env.ACCOUNT_LOCK_DURATION_MINUTES, 15),
  emailVerificationExpiryHours: toNumber(process.env.EMAIL_VERIFICATION_EXPIRY_HOURS, 24),
  passwordResetExpiryHours: toNumber(process.env.PASSWORD_RESET_EXPIRY_HOURS, 1),
  sendgridApiKey: process.env.SENDGRID_API_KEY || '',
  emailFrom: process.env.EMAIL_FROM || 'noreply@example.com',
  emailFromName: process.env.EMAIL_FROM_NAME || 'Your App Name',
  frontendUrl: process.env.FRONTEND_URL || 'http://localhost:3000',
  frontendVerifyPath: process.env.FRONTEND_VERIFY_EMAIL_PATH || '/verify-email',
  frontendResetPath: process.env.FRONTEND_RESET_PASSWORD_PATH || '/reset-password',
  refreshCookieName: process.env.REFRESH_COOKIE_NAME || 'refresh_token',
  cookieDomain: process.env.COOKIE_DOMAIN || undefined,
  cookieSecure: process.env.COOKIE_SECURE === 'true' || process.env.NODE_ENV === 'production',
  cookieSameSite: (process.env.COOKIE_SAMESITE as 'strict' | 'lax' | 'none' | undefined) || 'strict'
};

export const isDev = env.nodeEnv === 'development';

