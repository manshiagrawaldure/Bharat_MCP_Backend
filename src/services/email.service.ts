import sgMail from '@sendgrid/mail';
import { env } from '../config/config';
import { logger } from '../config/logger';

if (env.sendgridApiKey) {
  sgMail.setApiKey(env.sendgridApiKey);
}

const buildVerifyUrl = (token: string) =>
  `${env.frontendUrl}${env.frontendVerifyPath}?token=${token}`;

const buildResetUrl = (token: string) =>
  `${env.frontendUrl}${env.frontendResetPath}?token=${token}`;

export const sendVerificationEmail = async (to: string, token: string) => {
  if (!env.sendgridApiKey) {
    logger.warn('SendGrid API key not set; skipping email send');
    return;
  }
  const msg = {
    to,
    from: { email: env.emailFrom, name: env.emailFromName },
    subject: 'Verify your email',
    text: `Please verify your email by clicking: ${buildVerifyUrl(token)}`,
    html: `<p>Please verify your email by clicking <a href="${buildVerifyUrl(token)}">this link</a>.</p>`
  };
  await sgMail.send(msg);
};

export const sendPasswordResetEmail = async (to: string, token: string) => {
  if (!env.sendgridApiKey) {
    logger.warn('SendGrid API key not set; skipping email send');
    return;
  }
  const msg = {
    to,
    from: { email: env.emailFrom, name: env.emailFromName },
    subject: 'Password reset request',
    text: `Reset your password using: ${buildResetUrl(token)}`,
    html: `<p>Reset your password using <a href="${buildResetUrl(token)}">this link</a>.</p>`
  };
  await sgMail.send(msg);
};

