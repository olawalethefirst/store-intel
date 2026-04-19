import { HttpStatus } from '@nestjs/common';
import { Response } from 'express';
import {
  ACCESS_TOKEN_TTL_SECONDS,
  AUTH_COOKIE_NAME,
  REFRESH_TOKEN_TTL_SECONDS,
} from './auth.constants';
import { AuthRepository } from './auth.repository';
import { AuthService } from './auth.service';
import { RefreshTokenRecord, StoreRecord, UserRecord } from './auth.types';
import { createStoredPasswordHash, hashToken } from './auth.utils';
import { TokenService } from './token.service';
import { ApiException } from '../shared/api-exception';

const NOW = new Date('2026-03-01T10:00:00.000Z');
const VALID_PASSWORD = 'password123';
const ACCESS_TOKEN = 'access-token';

describe('AuthService', () => {
  beforeEach(() => {
    jest.useFakeTimers();
    jest.setSystemTime(NOW);
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  describe('login', () => {
    it('normalizes email, creates a session, and returns auth summary data', async () => {
      const { service, repository, response } = createService();
      const user = createUser();
      const store = createStore();
      repository.findUserByEmail.mockResolvedValue(user);
      repository.createRefreshToken.mockResolvedValue(
        createRefreshTokenResult(user.id, 'new-refresh-token', 'rft_new'),
      );
      repository.listStoresForUser.mockResolvedValue([store]);

      await expect(
        service.login(
          {
            email: '  MANAGER@EXAMPLE.COM ',
            password: VALID_PASSWORD,
          },
          response,
        ),
      ).resolves.toEqual({
        data: {
          accessToken: ACCESS_TOKEN,
          tokenType: 'Bearer',
          expiresIn: ACCESS_TOKEN_TTL_SECONDS,
          user: {
            id: user.id,
            email: user.email,
            firstName: user.firstName,
            lastName: user.lastName,
          },
          stores: [
            {
              id: store.id,
              name: store.name,
              defaultCurrency: store.defaultCurrency,
              timezone: store.timezone,
            },
          ],
        },
      });

      expect(repository.findUserByEmail).toHaveBeenCalledWith(
        'manager@example.com',
      );
      expect(repository.updateLastLogin).toHaveBeenCalledWith(user.id, NOW);
      expect(response.cookie).toHaveBeenCalledWith(
        AUTH_COOKIE_NAME,
        'new-refresh-token',
        expect.objectContaining({
          httpOnly: true,
          maxAge: REFRESH_TOKEN_TTL_SECONDS * 1000,
          path: '/',
          sameSite: 'lax',
        }),
      );
    });

    it.each([
      ['missing user', undefined],
      ['inactive user', createUser({ isActive: false })],
      ['archived user', createUser({ archivedAt: new Date('2026-02-01') })],
    ])('rejects login for %s', async (_caseName, user) => {
      const { service, repository, response } = createService();
      repository.findUserByEmail.mockResolvedValue(user);

      await expectUnauthorized(
        service.login(
          {
            email: 'manager@example.com',
            password: VALID_PASSWORD,
          },
          response,
        ),
        'Authentication credentials are invalid',
      );
      expect(response.cookie).not.toHaveBeenCalled();
    });

    it('rejects login with an invalid password', async () => {
      const { service, repository, response } = createService();
      repository.findUserByEmail.mockResolvedValue(createUser());

      await expectUnauthorized(
        service.login(
          {
            email: 'manager@example.com',
            password: 'wrong-password',
          },
          response,
        ),
        'Authentication credentials are invalid',
      );
      expect(response.cookie).not.toHaveBeenCalled();
    });
  });

  describe('refresh', () => {
    it('rotates a valid refresh token and returns a new access token', async () => {
      const { service, repository, response } = createService();
      const user = createUser();
      repository.findRefreshTokenByRawToken.mockResolvedValue(
        createRefreshTokenRecord({ userId: user.id }),
      );
      repository.findUserById.mockResolvedValue(user);
      repository.createRefreshToken.mockResolvedValue(
        createRefreshTokenResult(
          user.id,
          'replacement-refresh-token',
          'rft_new',
        ),
      );

      await expect(
        service.refresh('old-refresh-token', response),
      ).resolves.toEqual({
        data: {
          accessToken: ACCESS_TOKEN,
          tokenType: 'Bearer',
          expiresIn: ACCESS_TOKEN_TTL_SECONDS,
        },
      });

      expect(response.cookie).toHaveBeenCalledWith(
        AUTH_COOKIE_NAME,
        'replacement-refresh-token',
        expect.objectContaining({
          httpOnly: true,
          maxAge: REFRESH_TOKEN_TTL_SECONDS * 1000,
          path: '/',
          sameSite: 'lax',
        }),
      );
    });

    it('rejects refresh when the raw refresh token is missing', async () => {
      const { service, response } = createService();

      await expectUnauthorized(
        service.refresh(undefined, response),
        'Refresh token is required',
      );
      expect(response.cookie).not.toHaveBeenCalled();
    });

    it.each([
      ['missing token record', undefined],
      [
        'revoked token record',
        createRefreshTokenRecord({
          revokedAt: new Date('2026-03-01T09:00:00Z'),
        }),
      ],
      [
        'expired token record',
        createRefreshTokenRecord({ expiresAt: new Date(NOW.getTime() - 1000) }),
      ],
    ])('rejects refresh for %s', async (_caseName, refreshTokenRecord) => {
      const { service, repository, response } = createService();
      repository.findRefreshTokenByRawToken.mockResolvedValue(
        refreshTokenRecord,
      );

      await expectUnauthorized(
        service.refresh('raw-refresh-token', response),
        'Refresh token is invalid or expired',
      );
      expect(response.cookie).not.toHaveBeenCalled();
    });

    it.each([
      ['missing user', undefined],
      ['inactive user', createUser({ isActive: false })],
      ['archived user', createUser({ archivedAt: new Date('2026-02-01') })],
    ])('rejects refresh for %s', async (_caseName, user) => {
      const { service, repository, response } = createService();
      repository.findRefreshTokenByRawToken.mockResolvedValue(
        createRefreshTokenRecord(),
      );
      repository.findUserById.mockResolvedValue(user);

      await expectUnauthorized(
        service.refresh('raw-refresh-token', response),
        'Authentication credentials are invalid',
      );
      expect(response.cookie).not.toHaveBeenCalled();
    });
  });

  describe('logout', () => {
    it('revokes the active refresh token, clears the cookie, and returns loggedOut', async () => {
      const { service, repository, response } = createService();
      const user = createUser();
      const refreshTokenRecord = createRefreshTokenRecord({ userId: user.id });
      repository.findUserById.mockResolvedValue(user);
      repository.findRefreshTokenByRawToken.mockResolvedValue(
        refreshTokenRecord,
      );

      await expect(
        service.logout(user.id, 'raw-refresh-token', response),
      ).resolves.toEqual({
        data: {
          loggedOut: true,
        },
      });
      expect(repository.revokeRefreshToken).toHaveBeenCalledWith(
        refreshTokenRecord.id,
        NOW,
      );
      expect(response.clearCookie).toHaveBeenCalledWith(
        AUTH_COOKIE_NAME,
        expect.objectContaining({
          httpOnly: true,
          path: '/',
          sameSite: 'lax',
        }),
      );
    });

    it('clears the cookie when no raw refresh token is present', async () => {
      const { service, repository, response } = createService();
      repository.findUserById.mockResolvedValue(createUser());

      await expect(
        service.logout('usr_123', undefined, response),
      ).resolves.toEqual({
        data: {
          loggedOut: true,
        },
      });
      expect(response.clearCookie).toHaveBeenCalledWith(
        AUTH_COOKIE_NAME,
        expect.any(Object),
      );
    });

    it.each([
      ['missing user', undefined],
      ['inactive user', createUser({ isActive: false })],
      ['archived user', createUser({ archivedAt: new Date('2026-02-01') })],
    ])('rejects logout for %s', async (_caseName, user) => {
      const { service, repository, response } = createService();
      repository.findUserById.mockResolvedValue(user);

      await expectUnauthorized(
        service.logout('usr_123', 'raw-refresh-token', response),
        'Authentication credentials are invalid',
      );
      expect(response.clearCookie).not.toHaveBeenCalled();
    });
  });
});

type AuthRepositoryMock = {
  [Key in keyof AuthRepository]: jest.MockedFunction<AuthRepository[Key]>;
};

type TokenServiceMock = {
  createAccessToken: jest.MockedFunction<TokenService['createAccessToken']>;
};

type ResponseMock = {
  clearCookie: jest.MockedFunction<(name: string, options?: object) => void>;
  cookie: jest.MockedFunction<
    (name: string, value: string, options?: object) => void
  >;
};

function createService() {
  const repository = createRepositoryMock();
  const tokenService: TokenServiceMock = {
    createAccessToken: (
      jest.fn() as jest.MockedFunction<TokenService['createAccessToken']>
    ).mockReturnValue({
      accessToken: ACCESS_TOKEN,
      tokenType: 'Bearer',
      expiresIn: ACCESS_TOKEN_TTL_SECONDS,
    }),
  };
  const response: ResponseMock = {
    clearCookie: jest.fn(),
    cookie: jest.fn(),
  };
  const service = new AuthService(
    repository,
    tokenService as unknown as TokenService,
  );

  return {
    repository,
    response: response as unknown as Response & ResponseMock,
    service,
    tokenService,
  };
}

function createRepositoryMock(): AuthRepositoryMock {
  return {
    createRefreshToken: jest.fn() as jest.MockedFunction<
      AuthRepository['createRefreshToken']
    >,
    findRefreshTokenByRawToken: jest.fn() as jest.MockedFunction<
      AuthRepository['findRefreshTokenByRawToken']
    >,
    findUserByEmail: jest.fn() as jest.MockedFunction<
      AuthRepository['findUserByEmail']
    >,
    findUserById: jest.fn() as jest.MockedFunction<
      AuthRepository['findUserById']
    >,
    linkReplacementToken: jest.fn() as jest.MockedFunction<
      AuthRepository['linkReplacementToken']
    >,
    listStoresForUser: jest.fn() as jest.MockedFunction<
      AuthRepository['listStoresForUser']
    >,
    markRefreshTokenUsed: jest.fn() as jest.MockedFunction<
      AuthRepository['markRefreshTokenUsed']
    >,
    revokeRefreshToken: jest.fn() as jest.MockedFunction<
      AuthRepository['revokeRefreshToken']
    >,
    updateLastLogin: jest.fn() as jest.MockedFunction<
      AuthRepository['updateLastLogin']
    >,
  };
}

function createUser(overrides: Partial<UserRecord> = {}): UserRecord {
  return {
    id: 'usr_123',
    email: 'manager@example.com',
    firstName: 'Store',
    lastName: 'Manager',
    passwordHash: createStoredPasswordHash(VALID_PASSWORD, 'test-salt'),
    isActive: true,
    archivedAt: null,
    lastLoginAt: null,
    createdAt: new Date('2026-02-01T10:00:00.000Z'),
    updatedAt: new Date('2026-02-01T10:00:00.000Z'),
    ...overrides,
  };
}

function createStore(overrides: Partial<StoreRecord> = {}): StoreRecord {
  return {
    id: 'st_123',
    name: 'Ikeja Branch',
    defaultCurrency: 'NGN',
    timezone: 'Africa/Lagos',
    isActive: true,
    archivedAt: null,
    createdAt: new Date('2026-02-01T10:00:00.000Z'),
    updatedAt: new Date('2026-02-01T10:00:00.000Z'),
    ...overrides,
  };
}

function createRefreshTokenRecord(
  overrides: Partial<RefreshTokenRecord> = {},
): RefreshTokenRecord {
  return {
    id: 'rft_123',
    userId: 'usr_123',
    tokenHash: hashToken('raw-refresh-token'),
    expiresAt: new Date(NOW.getTime() + REFRESH_TOKEN_TTL_SECONDS * 1000),
    revokedAt: null,
    replacedByTokenId: null,
    lastUsedAt: null,
    createdAt: new Date('2026-02-01T10:00:00.000Z'),
    ...overrides,
  };
}

function createRefreshTokenResult(
  userId: string,
  rawToken: string,
  recordId: string,
) {
  return {
    rawToken,
    record: createRefreshTokenRecord({
      id: recordId,
      userId,
      tokenHash: hashToken(rawToken),
    }),
  };
}

async function expectUnauthorized(action: Promise<unknown>, message: string) {
  try {
    await action;
  } catch (error: unknown) {
    expect(error).toBeInstanceOf(ApiException);

    const apiException = error as ApiException;
    const response = apiException.getResponse() as {
      error: {
        code: string;
        message: string;
      };
    };

    expect(apiException.getStatus()).toBe(HttpStatus.UNAUTHORIZED);
    expect(response.error).toEqual({
      code: 'UNAUTHORIZED',
      message,
    });
    return;
  }

  throw new Error('Expected action to throw an ApiException');
}
