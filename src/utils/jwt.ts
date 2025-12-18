import jwt from 'jsonwebtoken';
import { env } from '../config/config';
import { randomToken } from './crypto';
import { Role } from '../constants/roles';

export interface AccessPayload extends jwt.JwtPayload {
  sub: string;
  email: string;
  role: Role;
  type: 'access';
  jti: string;
}

export interface RefreshPayload extends jwt.JwtPayload {
  sub: string;
  type: 'refresh';
  jti: string;
}

export const signAccessToken = (data: { userId: string; email: string; role: Role }) => {
  const jti = randomToken(12);
  const secret = env.jwtAccessSecret as jwt.Secret;
  const payload: AccessPayload = {
    sub: data.userId,
    email: data.email,
    role: data.role,
    type: 'access',
    jti
  };
  const options: jwt.SignOptions = { expiresIn: env.jwtAccessExpiry as any };
  const token = jwt.sign(payload, secret, options);
  return { token, jti };
};

export const signRefreshToken = (data: { userId: string }) => {
  const jti = randomToken(12);
  const secret = env.jwtRefreshSecret as jwt.Secret;
  const payload: RefreshPayload = { sub: data.userId, type: 'refresh', jti };
  const options: jwt.SignOptions = { expiresIn: env.jwtRefreshExpiry as any };
  const token = jwt.sign(payload, secret, options);
  return { token, jti };
};

export const verifyAccessToken = (token: string): AccessPayload => {
  return jwt.verify(token, env.jwtAccessSecret) as AccessPayload;
};

export const verifyRefreshToken = (token: string): RefreshPayload => {
  return jwt.verify(token, env.jwtRefreshSecret) as RefreshPayload;
};

