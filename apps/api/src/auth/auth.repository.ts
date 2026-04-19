import { RefreshTokenRecord, StoreRecord, UserRecord } from './auth.types';

export const AUTH_REPOSITORY = Symbol('AUTH_REPOSITORY');

export interface AuthRepository {
  findUserByEmail(email: string): Promise<UserRecord | undefined>;
  findUserById(userId: string): Promise<UserRecord | undefined>;
  listStoresForUser(userId: string): Promise<StoreRecord[]>;
  updateLastLogin(userId: string, at: Date): Promise<void>;
  createRefreshToken(
    userId: string,
    expiresAt: Date,
  ): Promise<{
    record: RefreshTokenRecord;
    rawToken: string;
  }>;
  findRefreshTokenByRawToken(
    rawToken: string,
  ): Promise<RefreshTokenRecord | undefined>;
  markRefreshTokenUsed(tokenId: string, usedAt: Date): Promise<void>;
  revokeRefreshToken(tokenId: string, revokedAt: Date): Promise<void>;
  linkReplacementToken(
    tokenId: string,
    replacementTokenId: string,
  ): Promise<void>;
}
