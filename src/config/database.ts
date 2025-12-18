import mongoose from 'mongoose';
import { env } from './config';
import { logger } from './logger';

export const connectDatabase = async (): Promise<void> => {
  const uri = env.mongoUri;
  try {
    await mongoose.connect(uri);
    logger.info({ uri }, 'MongoDB connected');
  } catch (err) {
    logger.error({ err }, 'MongoDB connection failed');
    throw err;
  }
};

