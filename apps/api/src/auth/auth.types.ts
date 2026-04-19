import { Request } from 'express';

export type UserRecord = {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  passwordHash: string;
  isActive: boolean;
  archivedAt: Date | null;
  lastLoginAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
};

export type StoreRecord = {
  id: string;
  name: string;
  defaultCurrency: string;
  timezone: string;
  isActive: boolean;
  archivedAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
};

export type StoreMembershipRecord = {
  id: string;
  storeId: string;
  userId: string;
  createdAt: Date;
};

export type RefreshTokenRecord = {
  id: string;
  userId: string;
  tokenHash: string;
  expiresAt: Date;
  revokedAt: Date | null;
  replacedByTokenId: string | null;
  lastUsedAt: Date | null;
  createdAt: Date;
};

export type UserSummary = {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
};

export type StoreAccessSummary = {
  id: string;
  name: string;
  defaultCurrency: string;
  timezone: string;
};

export type AuthenticatedRequest = Request & {
  auth?: {
    userId: string;
    email: string;
  };
};
