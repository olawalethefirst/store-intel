import { Injectable } from '@nestjs/common';
import { randomUUID } from 'crypto';
import { PrismaService } from '../shared/prisma/prisma.service';
import { AuthRepository } from './auth.repository';
import { RefreshTokenRecord, StoreRecord, UserRecord } from './auth.types';
import { generateOpaqueToken, hashToken } from './auth.utils';

@Injectable()
export class PrismaAuthRepository implements AuthRepository {
  constructor(private readonly prisma: PrismaService) {}

  async findUserByEmail(email: string): Promise<UserRecord | undefined> {
    const user = await this.prisma.user.findUnique({
      where: {
        email,
      },
    });

    return user === null ? undefined : toUserRecord(user);
  }

  async findUserById(userId: string): Promise<UserRecord | undefined> {
    const user = await this.prisma.user.findUnique({
      where: {
        id: userId,
      },
    });

    return user === null ? undefined : toUserRecord(user);
  }

  async listStoresForUser(userId: string): Promise<StoreRecord[]> {
    const memberships = await this.prisma.storeUserMembership.findMany({
      where: {
        userId,
      },
      include: {
        store: true,
      },
    });

    return memberships.map(({ store }) => toStoreRecord(store));
  }

  async updateLastLogin(userId: string, at: Date): Promise<void> {
    await this.prisma.user.update({
      where: {
        id: userId,
      },
      data: {
        lastLoginAt: at,
      },
    });
  }

  async createRefreshToken(userId: string, expiresAt: Date) {
    const rawToken = generateOpaqueToken();
    const record = await this.prisma.refreshToken.create({
      data: {
        id: randomUUID(),
        userId,
        tokenHash: hashToken(rawToken),
        expiresAt,
      },
    });

    return {
      rawToken,
      record: toRefreshTokenRecord(record),
    };
  }

  async findRefreshTokenByRawToken(
    rawToken: string,
  ): Promise<RefreshTokenRecord | undefined> {
    const record = await this.prisma.refreshToken.findUnique({
      where: {
        tokenHash: hashToken(rawToken),
      },
    });

    return record === null ? undefined : toRefreshTokenRecord(record);
  }

  async markRefreshTokenUsed(tokenId: string, usedAt: Date): Promise<void> {
    await this.prisma.refreshToken.update({
      where: {
        id: tokenId,
      },
      data: {
        lastUsedAt: usedAt,
      },
    });
  }

  async revokeRefreshToken(tokenId: string, revokedAt: Date): Promise<void> {
    await this.prisma.refreshToken.updateMany({
      where: {
        id: tokenId,
        revokedAt: null,
      },
      data: {
        revokedAt,
      },
    });
  }

  async linkReplacementToken(
    tokenId: string,
    replacementTokenId: string,
  ): Promise<void> {
    await this.prisma.refreshToken.update({
      where: {
        id: tokenId,
      },
      data: {
        replacedByTokenId: replacementTokenId,
      },
    });
  }
}

function toUserRecord(user: {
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
}): UserRecord {
  return {
    id: user.id,
    email: user.email,
    firstName: user.firstName,
    lastName: user.lastName,
    passwordHash: user.passwordHash,
    isActive: user.isActive,
    archivedAt: user.archivedAt,
    lastLoginAt: user.lastLoginAt,
    createdAt: user.createdAt,
    updatedAt: user.updatedAt,
  };
}

function toStoreRecord(store: {
  id: string;
  name: string;
  defaultCurrency: string;
  timezone: string;
  isActive: boolean;
  archivedAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
}): StoreRecord {
  return {
    id: store.id,
    name: store.name,
    defaultCurrency: store.defaultCurrency,
    timezone: store.timezone,
    isActive: store.isActive,
    archivedAt: store.archivedAt,
    createdAt: store.createdAt,
    updatedAt: store.updatedAt,
  };
}

function toRefreshTokenRecord(record: {
  id: string;
  userId: string;
  tokenHash: string;
  expiresAt: Date;
  revokedAt: Date | null;
  replacedByTokenId: string | null;
  lastUsedAt: Date | null;
  createdAt: Date;
}): RefreshTokenRecord {
  return {
    id: record.id,
    userId: record.userId,
    tokenHash: record.tokenHash,
    expiresAt: record.expiresAt,
    revokedAt: record.revokedAt,
    replacedByTokenId: record.replacedByTokenId,
    lastUsedAt: record.lastUsedAt,
    createdAt: record.createdAt,
  };
}
