import { User } from '../models/user.model';
import { IUser } from '../interfaces/user';

export const findByEmail = (email: string) => User.findOne({ email }).exec();

export const findByPhone = (phone: string) => User.findOne({ phone }).exec();

export const findById = (id: string) => User.findById(id).exec();

export const findByVerificationToken = (token: string) =>
  User.findOne({
    verificationToken: token,
    verificationTokenExpiry: { $gt: new Date() }
  }).exec();

export const findByResetToken = (hashedToken: string) =>
  User.findOne({
    passwordResetToken: hashedToken,
    passwordResetExpiry: { $gt: new Date() }
  }).exec();

export const createUser = (data: Partial<IUser>) => User.create(data);

export const updateLoginState = (id: string, updates: Partial<IUser>) =>
  User.findByIdAndUpdate(id, updates, { new: true }).exec();

export const setVerificationToken = (
  id: string,
  token: string,
  expiry: Date
) =>
  User.findByIdAndUpdate(
    id,
    { verificationToken: token, verificationTokenExpiry: expiry },
    { new: true }
  ).exec();

export const clearVerificationToken = (id: string) =>
  User.findByIdAndUpdate(
    id,
    { verificationToken: null, verificationTokenExpiry: null, isEmailVerified: true },
    { new: true }
  ).exec();

export const setResetToken = (id: string, token: string, expiry: Date) =>
  User.findByIdAndUpdate(
    id,
    { passwordResetToken: token, passwordResetExpiry: expiry },
    { new: true }
  ).exec();

export const clearResetTokenAndPassword = (id: string, password: string) =>
  User.findByIdAndUpdate(
    id,
    {
      password,
      passwordResetToken: null,
      passwordResetExpiry: null
    },
    { new: true }
  ).exec();

export const incrementLoginAttempts = (id: string, attempts: number, lockUntil?: Date | null) =>
  User.findByIdAndUpdate(
    id,
    { loginAttempts: attempts, lockUntil: lockUntil ?? null },
    { new: true }
  ).exec();

export const resetLoginAttempts = (id: string) =>
  User.findByIdAndUpdate(id, { loginAttempts: 0, lockUntil: null }, { new: true }).exec();

export const setLastLoginAt = (id: string, date: Date) =>
  User.findByIdAndUpdate(id, { lastLoginAt: date }, { new: true }).exec();

export const updateProfile = (id: string, updates: Partial<IUser>) =>
  User.findByIdAndUpdate(id, updates, { new: true }).exec();

export const softDeleteUser = (id: string) =>
  User.findByIdAndUpdate(id, { isActive: false }, { new: true }).exec();

