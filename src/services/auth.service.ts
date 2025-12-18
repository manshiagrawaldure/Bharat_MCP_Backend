import {
  RegisterDto,
  LoginDto,
  RefreshDto,
  VerifyEmailDto,
  ForgotPasswordDto,
  ResetPasswordDto,
  ResendVerificationDto,
  ChangePasswordDto,
  UpdateProfileDto,
  DeleteAccountDto
} from '../dtos/auth.dto';
import {
  RegisterResult,
  LoginResult,
  SimpleMessage,
  MeResult
} from '../interfaces/auth';
import {
  findByEmail,
  findByPhone,
  findById,
  findByVerificationToken,
  findByResetToken,
  createUser,
  resetLoginAttempts,
  incrementLoginAttempts,
  setVerificationToken,
  clearVerificationToken,
  setResetToken,
  clearResetTokenAndPassword,
  setLastLoginAt,
  updateProfile,
  softDeleteUser
} from '../repositories/user.repository';
import { hashPassword, comparePassword } from '../utils/passwords';
import { randomToken, sha256 } from '../utils/crypto';
import { signAccessToken, signRefreshToken, verifyRefreshToken, RefreshPayload } from '../utils/jwt';
import { tokenStore } from './token-store.factory';
import { addHours, addMinutes, secondsUntil, expiryToSeconds } from '../utils/time';
import { env } from '../config/config';
import { sendVerificationEmail, sendPasswordResetEmail } from './email.service';

export class AuthService {
  async register(input: RegisterDto): Promise<RegisterResult> {
    const existingEmail = await findByEmail(input.email);
    if (existingEmail) throw new Error('Email already registered');
    const existingPhone = await findByPhone(input.phone);
    if (existingPhone) throw new Error('Phone already registered');

    const hashed = await hashPassword(input.password);
    const user = await createUser({
      email: input.email,
      phone: input.phone,
      password: hashed,
      role: input.role,
      isEmailVerified: false,
      isActive: true,
      loginAttempts: 0,
      lockUntil: null
    });

    const verificationToken = randomToken(32);
    const verificationTokenHash = sha256(verificationToken);
    const expiry = addHours(env.emailVerificationExpiryHours);
    await setVerificationToken(user.id, verificationTokenHash, expiry);
    await sendVerificationEmail(user.email, verificationToken);

    // Dev/testing helper: include plain token for manual verification
    const devVerificationToken = env.nodeEnv === 'development' ? verificationToken : undefined;

    return {
      message: 'Registration successful. Check your email to verify.',
      verificationToken: devVerificationToken
    };
  }

  async verifyEmail(input: VerifyEmailDto): Promise<SimpleMessage> {
    const hashed = sha256(input.token);
    const user = await findByVerificationToken(hashed);
    if (!user) throw new Error('Invalid or expired token');
    await clearVerificationToken(user.id);
    return { message: 'Email verified successfully' };
  }

  async login(input: LoginDto): Promise<LoginResult> {
    const user = await findByEmail(input.email);
    if (!user) throw new Error('Invalid credentials');

    if (user.lockUntil && user.lockUntil > new Date()) {
      throw new Error('Account locked. Try later');
    }
    if (!user.isActive) throw new Error('Account deactivated');

    const passwordOk = await comparePassword(input.password, user.password);
    if (!passwordOk) {
      const attempts = (user.loginAttempts || 0) + 1;
      if (attempts >= env.rateLimitMaxAttempts) {
        const lockUntil = addMinutes(env.accountLockMinutes);
        await incrementLoginAttempts(user.id, attempts, lockUntil);
        throw new Error('Account locked due to failed attempts');
      }
      await incrementLoginAttempts(user.id, attempts);
      throw new Error('Invalid credentials');
    }

    // If password is correct but email not verified, re-issue verification token and block login
    if (!user.isEmailVerified) {
      const verificationToken = randomToken(32);
      const verificationTokenHash = sha256(verificationToken);
      const expiry = addHours(env.emailVerificationExpiryHours);
      await setVerificationToken(user.id, verificationTokenHash, expiry);
      await sendVerificationEmail(user.email, verificationToken);
      const err: any = new Error('Email not verified');
      err.verificationToken = env.nodeEnv === 'development' ? verificationToken : undefined;
      err.needEmailVerification = true;
      throw err;
    }

    await resetLoginAttempts(user.id);
    await setLastLoginAt(user.id, new Date());
    const { token: accessToken, jti: accessJti } = signAccessToken({
      userId: user.id,
      email: user.email,
      role: user.role
    });
    const { token: refreshToken, jti: refreshJti } = signRefreshToken({ userId: user.id });

    return {
      accessToken,
      refreshToken,
      accessJti,
      refreshJti,
      user: { id: user.id, email: user.email, role: user.role, isEmailVerified: user.isEmailVerified }
    };
  }

  async refresh(input: RefreshDto) {
    let payload: RefreshPayload;
    try {
      if (!input.refreshToken) throw new Error('Missing refresh token');
      payload = verifyRefreshToken(input.refreshToken);
    } catch {
      throw new Error('Invalid refresh token');
    }
    if (payload.type !== 'refresh') throw new Error('Invalid refresh token');
    if (payload.jti && (await tokenStore.isTokenBlacklisted(payload.jti))) throw new Error('Token revoked');
    if (await tokenStore.isUserBlocked(payload.sub)) throw new Error('Session invalidated');

    const user = await findById(payload.sub);
    if (!user || !user.isActive) throw new Error('User not found or inactive');
    if (!user.isEmailVerified) throw new Error('Email not verified');

    const { token: accessToken, jti: accessJti } = signAccessToken({
      userId: user.id,
      email: user.email,
      role: user.role
    });

    return { accessToken, accessJti };
  }

  async forgotPassword(input: ForgotPasswordDto): Promise<SimpleMessage> {
    const user = await findByEmail(input.email);
    if (!user) return { message: 'If that email exists, a reset link has been sent' };

    const token = randomToken(32);
    const hashed = sha256(token);
    const expiry = addHours(env.passwordResetExpiryHours);
    await setResetToken(user.id, hashed, expiry);
    await sendPasswordResetEmail(user.email, token);
    const exposeReset = env.nodeEnv === 'development' || process.env.EXPOSE_RESET_IN_RESPONSE === 'true';
    return {
      message: 'If that email exists, a reset link has been sent',
      ...(exposeReset ? { resetToken: token } : {})
    };
  }

  async resetPassword(input: ResetPasswordDto): Promise<SimpleMessage> {
    const hashed = sha256(input.token);
    const user = await findByResetToken(hashed);
    if (!user) throw new Error('Invalid or expired reset token');

    const newHash = await hashPassword(input.newPassword);
    await clearResetTokenAndPassword(user.id, newHash);

    const blockSeconds = expiryToSeconds(env.jwtRefreshExpiry);
    await tokenStore.blockUserTokens(user.id, blockSeconds);

    return { message: 'Password reset successful. Please login.' };
  }

  async logout(accessJti?: string, accessExp?: number, refreshToken?: string): Promise<SimpleMessage> {
    if (accessJti && accessExp) {
      const ttl = secondsUntil(accessExp * 1000);
      await tokenStore.blacklistToken(accessJti, ttl);
    }
    if (refreshToken) {
      try {
        const payload = verifyRefreshToken(refreshToken);
        const ttl = payload.exp ? secondsUntil(payload.exp * 1000) : expiryToSeconds(env.jwtRefreshExpiry);
        await tokenStore.blacklistToken(payload.jti, ttl);
      } catch {
        // ignore invalid refresh token on logout
      }
    }
    return { message: 'Logged out' };
  }

  async resendVerification(input: ResendVerificationDto): Promise<SimpleMessage> {
    const user = await findByEmail(input.email);
    if (!user) return { message: 'If that email exists, a verification link has been sent' };
    if (user.isEmailVerified) return { message: 'Email already verified' };

    const token = randomToken(32);
    const tokenHash = sha256(token);
    const expiry = addHours(env.emailVerificationExpiryHours);
    await setVerificationToken(user.id, tokenHash, expiry);
    await sendVerificationEmail(user.email, token);
    const exposeVerification =
      env.nodeEnv === 'development' || process.env.EXPOSE_VERIFICATION_IN_RESPONSE === 'true';
    return {
      message: 'Verification link sent',
      ...(exposeVerification ? { verificationToken: token } : {})
    };
  }

  async changePassword(userId: string, input: ChangePasswordDto): Promise<SimpleMessage> {
    const user = await findById(userId);
    if (!user) throw new Error('User not found');
    const ok = await comparePassword(input.currentPassword, user.password);
    if (!ok) throw new Error('Invalid current password');

    const newHash = await hashPassword(input.newPassword);
    await clearResetTokenAndPassword(user.id, newHash);

    const blockSeconds = expiryToSeconds(env.jwtRefreshExpiry);
    await tokenStore.blockUserTokens(user.id, blockSeconds);

    return { message: 'Password changed. Please login again.' };
  }

  async me(userId: string): Promise<MeResult> {
    const user = await findById(userId);
    if (!user) throw new Error('User not found');
    return {
      id: user.id,
      email: user.email,
      phone: user.phone,
      role: user.role,
      isEmailVerified: user.isEmailVerified,
      isActive: user.isActive,
      lastLoginAt: user.lastLoginAt,
      createdAt: user.createdAt,
      updatedAt: user.updatedAt
    };
  }

  async updateProfile(userId: string, input: UpdateProfileDto): Promise<SimpleMessage> {
    const user = await findById(userId);
    if (!user) throw new Error('User not found');

    const updates: any = {};

    if (input.phone && input.phone !== user.phone) {
      const existingPhone = await findByPhone(input.phone);
      if (existingPhone && existingPhone.id !== userId) throw new Error('Phone already in use');
      updates.phone = input.phone;
    }

    if (!Object.keys(updates).length) {
      return { message: 'No changes applied' };
    }

    await updateProfile(userId, updates);
    return { message: 'Profile updated' };
  }

  async deleteAccount(
    userId: string,
    input: DeleteAccountDto,
    accessJti?: string,
    accessExp?: number
  ): Promise<SimpleMessage> {
    const user = await findById(userId);
    if (!user) throw new Error('User not found');
    const ok = await comparePassword(input.password, user.password);
    if (!ok) throw new Error('Invalid password');

    await softDeleteUser(userId);

    const blockSeconds = expiryToSeconds(env.jwtRefreshExpiry);
    await tokenStore.blockUserTokens(userId, blockSeconds);

    if (accessJti && accessExp) {
      const ttl = secondsUntil(accessExp * 1000);
      await tokenStore.blacklistToken(accessJti, ttl);
    }

    return { message: 'Account deleted' };
  }
}

