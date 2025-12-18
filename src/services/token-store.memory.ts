import { TokenStore } from './token-store';

type BlacklistEntry = { expiresAt: number };
type UserBlockEntry = { blockUntil: number };

export class MemoryTokenStore implements TokenStore {
  private blacklist = new Map<string, BlacklistEntry>();
  private userBlocks = new Map<string, UserBlockEntry>();

  private now() {
    return Date.now();
  }

  private prune() {
    const current = this.now();
    for (const [jti, entry] of this.blacklist.entries()) {
      if (entry.expiresAt <= current) this.blacklist.delete(jti);
    }
    for (const [userId, entry] of this.userBlocks.entries()) {
      if (entry.blockUntil <= current) this.userBlocks.delete(userId);
    }
  }

  async blacklistToken(jti: string, ttlSeconds: number) {
    const expiresAt = this.now() + ttlSeconds * 1000;
    this.blacklist.set(jti, { expiresAt });
  }

  async isTokenBlacklisted(jti: string) {
    this.prune();
    return this.blacklist.has(jti);
  }

  async blockUserTokens(userId: string, ttlSeconds: number) {
    const blockUntil = this.now() + ttlSeconds * 1000;
    this.userBlocks.set(userId, { blockUntil });
  }

  async isUserBlocked(userId: string) {
    this.prune();
    const entry = this.userBlocks.get(userId);
    if (!entry) return false;
    return entry.blockUntil > this.now();
  }
}

