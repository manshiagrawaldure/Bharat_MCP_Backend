import rateLimit from 'express-rate-limit';
import { env } from '../config/config';

const windowMs = env.rateLimitWindowMinutes * 60 * 1000;

export const loginLimiter = rateLimit({
  windowMs,
  max: env.rateLimitMaxAttempts * 2, // allow a few retries
  standardHeaders: true,
  legacyHeaders: false,
  message: { message: 'Too many login attempts. Please try again later.' }
});

export const registerLimiter = rateLimit({
  windowMs,
  max: env.rateLimitMaxAttempts * 2,
  standardHeaders: true,
  legacyHeaders: false,
  message: { message: 'Too many registrations from this IP. Please try again later.' }
});

export const forgotPasswordLimiter = rateLimit({
  windowMs,
  max: env.rateLimitMaxAttempts * 2,
  standardHeaders: true,
  legacyHeaders: false,
  message: { message: 'Too many reset requests. Please try again later.' }
});

export const resendVerificationLimiter = rateLimit({
  windowMs,
  max: env.rateLimitMaxAttempts * 2,
  standardHeaders: true,
  legacyHeaders: false,
  message: { message: 'Too many verification requests. Please try again later.' }
});

