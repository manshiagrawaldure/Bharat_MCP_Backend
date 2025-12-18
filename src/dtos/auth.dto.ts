import { z } from 'zod';
import { ROLES } from '../constants/roles';

export const registerDto = z.object({
  email: z.string().email(),
  phone: z.string().min(8).max(20),
  password: z.string().min(8),
  role: z.enum(ROLES)
});

export const loginDto = z.object({
  email: z.string().email(),
  password: z.string().min(1)
});

export const refreshDto = z.object({
  refreshToken: z.string().min(10).optional()
});

export const verifyEmailDto = z.object({
  token: z.string().min(10)
});

export const forgotPasswordDto = z.object({
  email: z.string().email()
});

export const resetPasswordDto = z.object({
  token: z.string().min(10),
  newPassword: z.string().min(8)
});

export const resendVerificationDto = z.object({
  email: z.string().email()
});

export const changePasswordDto = z.object({
  currentPassword: z.string().min(1),
  newPassword: z.string().min(8)
});

export const updateProfileDto = z.object({
  phone: z.string().min(8).max(20).optional()
}).refine(data => data.phone, { message: 'Nothing to update' });

export const deleteAccountDto = z.object({
  password: z.string().min(1)
});

export type RegisterDto = z.infer<typeof registerDto>;
export type LoginDto = z.infer<typeof loginDto>;
export type RefreshDto = z.infer<typeof refreshDto>;
export type VerifyEmailDto = z.infer<typeof verifyEmailDto>;
export type ForgotPasswordDto = z.infer<typeof forgotPasswordDto>;
export type ResetPasswordDto = z.infer<typeof resetPasswordDto>;
export type ResendVerificationDto = z.infer<typeof resendVerificationDto>;
export type ChangePasswordDto = z.infer<typeof changePasswordDto>;
export type UpdateProfileDto = z.infer<typeof updateProfileDto>;
export type DeleteAccountDto = z.infer<typeof deleteAccountDto>;

