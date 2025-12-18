import { env } from '../config/config';
import { TokenStore } from './token-store';
import { MemoryTokenStore } from './token-store.memory';
import { RedisTokenStore } from './token-store.redis';
import { logger } from '../config/logger';

let tokenStore: TokenStore;

if (env.redisUrl) {
  try {
    const redisStore = new RedisTokenStore(env.redisUrl);
    tokenStore = redisStore;
    logger.info('Using Redis token store');
  } catch (err) {
    logger.error({ err }, 'Failed to init Redis token store, falling back to memory');
    tokenStore = new MemoryTokenStore();
  }
} else {
  logger.info('Using in-memory token store');
  tokenStore = new MemoryTokenStore();
}

export { tokenStore };

