import { Document } from 'mongoose';
import { Role } from '../constants/roles';

export interface IUser {
  email: string;
  phone: string;
  password: string;
  role: Role;
  isEmailVerified: boolean;
  isActive: boolean;
  loginAttempts: number;
  lockUntil: Date | null;
  verificationToken: string | null;
  verificationTokenExpiry: Date | null;
  passwordResetToken: string | null;
  passwordResetExpiry: Date | null;
  lastLoginAt: Date | null;
  createdAt?: Date;
  updatedAt?: Date;
}

export type IUserDocument = IUser & Document;

