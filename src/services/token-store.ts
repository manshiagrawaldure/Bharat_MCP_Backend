export interface TokenStore {
  blacklistToken(jti: string, ttlSeconds: number): Promise<void>;
  isTokenBlacklisted(jti: string): Promise<boolean>;
  blockUserTokens(userId: string, ttlSeconds: number): Promise<void>;
  isUserBlocked(userId: string): Promise<boolean>;
}

