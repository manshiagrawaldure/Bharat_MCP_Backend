import cron from 'node-cron';
import { User } from '../models/user.model';
import { logger } from '../config/logger';

// Daily cleanup of expired verification/reset tokens
export const scheduleTokenCleanup = () => {
  cron.schedule('0 3 * * *', async () => {
    try {
      const now = new Date();
      const res1 = await User.updateMany(
        { verificationTokenExpiry: { $lt: now }, verificationToken: { $ne: null } },
        { verificationToken: null, verificationTokenExpiry: null }
      );
      const res2 = await User.updateMany(
        { passwordResetExpiry: { $lt: now }, passwordResetToken: { $ne: null } },
        { passwordResetToken: null, passwordResetExpiry: null }
      );
      logger.info(
        { clearedVerifications: res1.modifiedCount, clearedResets: res2.modifiedCount },
        'Token cleanup completed'
      );
    } catch (err) {
      logger.error({ err }, 'Token cleanup failed');
    }
  });
};

