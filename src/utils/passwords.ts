import bcrypt from 'bcryptjs';
import { env } from '../config/config';

export const hashPassword = (plain: string): Promise<string> => {
  return bcrypt.hash(plain, env.bcryptRounds);
};

export const comparePassword = (plain: string, hash: string): Promise<boolean> => {
  return bcrypt.compare(plain, hash);
};

