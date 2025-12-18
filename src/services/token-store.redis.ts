import IORedis from 'ioredis';
import { TokenStore } from './token-store';

const keyJti = (jti: string) => `bl:jti:${jti}`;
const keyUser = (userId: string) => `bl:user:${userId}`;

export class RedisTokenStore implements TokenStore {
  private client: IORedis;

  constructor(url: string) {
    this.client = new IORedis(url, { lazyConnect: true });
  }

  async connect() {
    if (this.client.status === 'ready') return;
    await this.client.connect();
  }

  async blacklistToken(jti: string, ttlSeconds: number) {
    await this.connect();
    await this.client.set(keyJti(jti), '1', 'EX', ttlSeconds);
  }

  async isTokenBlacklisted(jti: string) {
    await this.connect();
    const exists = await this.client.exists(keyJti(jti));
    return exists === 1;
  }

  async blockUserTokens(userId: string, ttlSeconds: number) {
    await this.connect();
    await this.client.set(keyUser(userId), '1', 'EX', ttlSeconds);
  }

  async isUserBlocked(userId: string) {
    await this.connect();
    const exists = await this.client.exists(keyUser(userId));
    return exists === 1;
  }
}

