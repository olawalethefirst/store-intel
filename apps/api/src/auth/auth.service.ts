import { HttpStatus, Inject, Injectable } from '@nestjs/common';
import { Response } from 'express';
import {
  ACCESS_TOKEN_TTL_SECONDS,
  AUTH_COOKIE_NAME,
  REFRESH_TOKEN_TTL_SECONDS,
} from './auth.constants';
import { TokenService } from './token.service';
import { ApiException } from '../shared/api-exception';
import { StoreAccessSummary, UserSummary } from './auth.types';
import { verifyStoredPassword } from './auth.utils';
import { LoginDto } from './dto/login.dto';
import { AUTH_REPOSITORY } from './auth.repository';
import type { AuthRepository } from './auth.repository';

@Injectable()
export class AuthService {
  constructor(
    @Inject(AUTH_REPOSITORY)
    private readonly repository: AuthRepository,
    private readonly tokenService: TokenService,
  ) {}

  async login(body: LoginDto, response: Response) {
    const normalizedEmail = body.email.trim().toLowerCase();
    // mock this.repository.findUser - true/false branch
    const user = await this.repository.findUserByEmail(normalizedEmail);

    if (
      !user ||
      !user.isActive ||
      user.archivedAt ||
      !verifyStoredPassword(body.password, user.passwordHash)
    ) {
      throw new ApiException(
        HttpStatus.UNAUTHORIZED,
        'UNAUTHORIZED',
        'Authentication credentials are invalid',
      );
    }

    const now = new Date();
    // mock this.repository.updateLastLogin
    await this.repository.updateLastLogin(user.id, now);
    const session = await this.createSession(user.id, user.email, response);

    return {
      data: {
        ...session.accessToken,
        user: toUserSummary(user),
        stores: (await this.repository.listStoresForUser(user.id)).map(
          toStoreSummary,
        ),
      },
    };
  }

  async refresh(rawRefreshToken: string | undefined, response: Response) {
    const refreshTokenRecord =
      await this.getValidRefreshTokenRecord(rawRefreshToken);
    const user = await this.repository.findUserById(refreshTokenRecord.userId);

    if (!user || !user.isActive || user.archivedAt) {
      throw new ApiException(
        HttpStatus.UNAUTHORIZED,
        'UNAUTHORIZED',
        'Authentication credentials are invalid',
      );
    }

    const now = new Date();
    await this.repository.markRefreshTokenUsed(refreshTokenRecord.id, now);
    await this.repository.revokeRefreshToken(refreshTokenRecord.id, now);
    const session = await this.createSession(user.id, user.email, response);
    await this.repository.linkReplacementToken(
      refreshTokenRecord.id,
      session.refreshTokenId,
    );

    return {
      data: {
        ...session.accessToken,
      },
    };
  }

  async logout(
    userId: string,
    rawRefreshToken: string | undefined,
    response: Response,
  ) {
    const user = await this.repository.findUserById(userId);

    if (!user || !user.isActive || user.archivedAt) {
      throw new ApiException(
        HttpStatus.UNAUTHORIZED,
        'UNAUTHORIZED',
        'Authentication credentials are invalid',
      );
    }

    if (rawRefreshToken) {
      const refreshTokenRecord =
        await this.repository.findRefreshTokenByRawToken(rawRefreshToken);

      if (refreshTokenRecord && !refreshTokenRecord.revokedAt) {
        await this.repository.revokeRefreshToken(
          refreshTokenRecord.id,
          new Date(),
        );
      }
    }

    clearRefreshCookie(response);

    return {
      data: {
        loggedOut: true,
      },
    };
  }

  private async createSession(
    userId: string,
    email: string,
    response: Response,
  ) {
    const accessToken = this.tokenService.createAccessToken({ userId, email });
    const refreshExpiry = new Date(
      Date.now() + REFRESH_TOKEN_TTL_SECONDS * 1000,
    );
    const refreshToken = await this.repository.createRefreshToken(
      userId,
      refreshExpiry,
    );

    response.cookie(
      AUTH_COOKIE_NAME,
      refreshToken.rawToken,
      getCookieOptions(),
    );

    return {
      accessToken: {
        accessToken: accessToken.accessToken,
        tokenType: accessToken.tokenType,
        expiresIn: ACCESS_TOKEN_TTL_SECONDS,
      },
      refreshTokenId: refreshToken.record.id,
    };
  }

  private async getValidRefreshTokenRecord(
    rawRefreshToken: string | undefined,
  ) {
    if (!rawRefreshToken) {
      throw new ApiException(
        HttpStatus.UNAUTHORIZED,
        'UNAUTHORIZED',
        'Refresh token is required',
      );
    }

    const refreshTokenRecord =
      await this.repository.findRefreshTokenByRawToken(rawRefreshToken);

    if (
      !refreshTokenRecord ||
      refreshTokenRecord.revokedAt ||
      refreshTokenRecord.expiresAt.getTime() <= Date.now()
    ) {
      throw new ApiException(
        HttpStatus.UNAUTHORIZED,
        'UNAUTHORIZED',
        'Refresh token is invalid or expired',
      );
    }

    return refreshTokenRecord;
  }
}

function toUserSummary(user: {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
}): UserSummary {
  return {
    id: user.id,
    email: user.email,
    firstName: user.firstName,
    lastName: user.lastName,
  };
}

function toStoreSummary(store: {
  id: string;
  name: string;
  defaultCurrency: string;
  timezone: string;
}): StoreAccessSummary {
  return {
    id: store.id,
    name: store.name,
    defaultCurrency: store.defaultCurrency,
    timezone: store.timezone,
  };
}

const COOKIE_CONFIG = {
  httpOnly: true,
  sameSite: 'lax' as const,
  secure: process.env.NODE_ENV === 'production',
  path: '/',
};

function getCookieOptions() {
  return {
    ...COOKIE_CONFIG,
    maxAge: REFRESH_TOKEN_TTL_SECONDS * 1000,
  };
}

function clearRefreshCookie(response: Response) {
  response.clearCookie(AUTH_COOKIE_NAME, COOKIE_CONFIG);
}
