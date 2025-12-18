import mongoose, { Schema } from 'mongoose';
import { ROLES } from '../constants/roles';
import { IUserDocument } from '../interfaces/user';

const userSchema = new Schema<IUserDocument>(
  {
    email: { type: String, required: true, unique: true, index: true, lowercase: true, trim: true },
    phone: { type: String, required: true, unique: true, index: true, trim: true },
    password: { type: String, required: true },
    role: { type: String, enum: ROLES, required: true },
    isEmailVerified: { type: Boolean, default: false },
    isActive: { type: Boolean, default: true },
    loginAttempts: { type: Number, default: 0 },
    lockUntil: { type: Date, default: null },
    verificationToken: { type: String, default: null },
    verificationTokenExpiry: { type: Date, default: null },
    passwordResetToken: { type: String, default: null },
    passwordResetExpiry: { type: Date, default: null },
    lastLoginAt: { type: Date, default: null }
  },
  { timestamps: true }
);

export const User = mongoose.model<IUserDocument>('User', userSchema);

