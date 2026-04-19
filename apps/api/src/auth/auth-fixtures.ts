import { randomUUID } from 'crypto';
import {
  RefreshTokenRecord,
  StoreRecord,
  StoreMembershipRecord,
  UserRecord,
} from './auth.types';
import {
  createStoredPasswordHash,
  generateOpaqueToken,
  hashToken,
} from './auth.utils';

export const AUTH_FIXTURE_PASSWORD = 'password123';
export const AUTH_FIXTURE_USER_ID = 'usr_123';
export const AUTH_FIXTURE_STORE_ID = 'st_123';

const FIXTURE_TIMESTAMP = new Date('2026-03-01T10:00:00.000Z');

export function createAuthFixtureState() {
  const users = new Map<string, UserRecord>();
  const stores = new Map<string, StoreRecord>();
  const memberships = new Map<string, StoreMembershipRecord>();
  const refreshTokens = new Map<string, RefreshTokenRecord>();

  users.set(AUTH_FIXTURE_USER_ID, {
    id: AUTH_FIXTURE_USER_ID,
    email: 'manager@example.com',
    firstName: 'Store',
    lastName: 'Manager',
    passwordHash: createStoredPasswordHash(AUTH_FIXTURE_PASSWORD),
    isActive: true,
    archivedAt: null,
    lastLoginAt: null,
    createdAt: FIXTURE_TIMESTAMP,
    updatedAt: FIXTURE_TIMESTAMP,
  });

  stores.set(AUTH_FIXTURE_STORE_ID, {
    id: AUTH_FIXTURE_STORE_ID,
    name: 'Ikeja Branch',
    defaultCurrency: 'NGN',
    timezone: 'Africa/Lagos',
    isActive: true,
    archivedAt: null,
    createdAt: FIXTURE_TIMESTAMP,
    updatedAt: FIXTURE_TIMESTAMP,
  });

  memberships.set(`${AUTH_FIXTURE_STORE_ID}:${AUTH_FIXTURE_USER_ID}`, {
    id: 'sum_123',
    storeId: AUTH_FIXTURE_STORE_ID,
    userId: AUTH_FIXTURE_USER_ID,
    createdAt: FIXTURE_TIMESTAMP,
  });

  return {
    users,
    stores,
    memberships,
    refreshTokens,
  };
}

export function createFixtureRefreshToken(
  userId: string,
  expiresAt: Date,
): {
  record: RefreshTokenRecord;
  rawToken: string;
} {
  const rawToken = generateOpaqueToken();

  return {
    rawToken,
    record: {
      id: randomUUID(),
      userId,
      tokenHash: hashToken(rawToken),
      expiresAt,
      revokedAt: null,
      replacedByTokenId: null,
      lastUsedAt: null,
      createdAt: new Date(),
    },
  };
}
