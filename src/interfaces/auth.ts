import { Role } from '../constants/roles';

export interface JwtTokens {
  accessToken: string;
  refreshToken?: string;
  accessJti?: string;
  refreshJti?: string;
}

export interface AuthUserPayload {
  id: string;
  email: string;
  role: Role;
  isEmailVerified: boolean;
}

export interface RegisterResult {
  message: string;
  verificationToken?: string;
}

export interface LoginResult extends JwtTokens {
  user: AuthUserPayload;
}

export interface SimpleMessage {
  message: string;
}

export interface MeResult {
  id: string;
  email: string;
  phone: string;
  role: Role;
  isEmailVerified: boolean;
  isActive: boolean;
  lastLoginAt: Date | null;
  createdAt?: Date;
  updatedAt?: Date;
}

