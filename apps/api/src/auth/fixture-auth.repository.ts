import { Injectable } from '@nestjs/common';
import {
  createAuthFixtureState,
  createFixtureRefreshToken,
} from './auth-fixtures';
import { AuthRepository } from './auth.repository';
import { RefreshTokenRecord, StoreRecord, UserRecord } from './auth.types';
import { hashToken } from './auth.utils';

@Injectable()
export class FixtureAuthRepository implements AuthRepository {
  private readonly state = createAuthFixtureState();

  findUserByEmail(email: string): Promise<UserRecord | undefined> {
    return Promise.resolve(
      [...this.state.users.values()].find(
        (user) => user.email.toLowerCase() === email.toLowerCase(),
      ),
    );
  }

  findUserById(userId: string): Promise<UserRecord | undefined> {
    return Promise.resolve(this.state.users.get(userId));
  }

  listStoresForUser(userId: string): Promise<StoreRecord[]> {
    const memberships = [...this.state.memberships.values()].filter(
      (membership) => membership.userId === userId,
    );

    return Promise.resolve(
      memberships
        .map((membership) => this.state.stores.get(membership.storeId))
        .filter((store): store is StoreRecord => Boolean(store)),
    );
  }

  updateLastLogin(userId: string, at: Date): Promise<void> {
    const user = this.state.users.get(userId);

    if (!user) {
      return Promise.resolve();
    }

    user.lastLoginAt = at;
    user.updatedAt = at;

    return Promise.resolve();
  }

  createRefreshToken(userId: string, expiresAt: Date) {
    const refreshToken = createFixtureRefreshToken(userId, expiresAt);

    this.state.refreshTokens.set(refreshToken.record.id, refreshToken.record);

    return Promise.resolve(refreshToken);
  }

  findRefreshTokenByRawToken(
    rawToken: string,
  ): Promise<RefreshTokenRecord | undefined> {
    const tokenHash = hashToken(rawToken);

    return Promise.resolve(
      [...this.state.refreshTokens.values()].find(
        (record) => record.tokenHash === tokenHash,
      ),
    );
  }

  markRefreshTokenUsed(tokenId: string, usedAt: Date): Promise<void> {
    const refreshToken = this.state.refreshTokens.get(tokenId);

    if (!refreshToken) {
      return Promise.resolve();
    }

    refreshToken.lastUsedAt = usedAt;

    return Promise.resolve();
  }

  revokeRefreshToken(tokenId: string, revokedAt: Date): Promise<void> {
    const refreshToken = this.state.refreshTokens.get(tokenId);

    if (!refreshToken || refreshToken.revokedAt) {
      return Promise.resolve();
    }

    refreshToken.revokedAt = revokedAt;

    return Promise.resolve();
  }

  linkReplacementToken(
    tokenId: string,
    replacementTokenId: string,
  ): Promise<void> {
    const refreshToken = this.state.refreshTokens.get(tokenId);

    if (!refreshToken) {
      return Promise.resolve();
    }

    refreshToken.replacedByTokenId = replacementTokenId;

    return Promise.resolve();
  }
}
