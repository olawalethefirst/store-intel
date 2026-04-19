import { ExecutionContext, HttpStatus } from '@nestjs/common';
import { ApiException } from '../shared/api-exception';
import { AccessTokenGuard } from './access-token.guard';
import { TokenService } from './token.service';

describe('AccessTokenGuard', () => {
  it('rejects requests without an authorization header', () => {
    const { guard } = createGuard();

    expectUnauthorized(
      () => guard.canActivate(createContext()),
      'Authorization credentials are required',
    );
  });

  it('rejects requests with a non-bearer authorization header', () => {
    const { guard } = createGuard();

    expectUnauthorized(
      () => guard.canActivate(createContext('Basic token')),
      'Authorization credentials are required',
    );
  });

  it('rejects requests with invalid or expired access tokens', () => {
    const { guard, tokenService } = createGuard();
    tokenService.verifyAccessToken.mockReturnValue(null);

    expectUnauthorized(
      () => guard.canActivate(createContext('Bearer invalid')),
      'Authorization credentials are invalid or expired',
    );
  });

  it('trims and verifies bearer tokens', () => {
    const { guard, tokenService } = createGuard();
    const request = createRequest('Bearer access-token   ');
    tokenService.verifyAccessToken.mockReturnValue({
      sub: 'usr_123',
      email: 'manager@example.com',
      type: 'access',
      iat: 1772359200,
      exp: 1772360100,
    });

    expect(guard.canActivate(createContextFromRequest(request))).toBe(true);
    expect(tokenService.verifyAccessToken).toHaveBeenCalledWith('access-token');
    expect(request.auth).toEqual({
      userId: 'usr_123',
      email: 'manager@example.com',
    });
  });
});

type GuardRequest = {
  auth?: {
    userId: string;
    email: string;
  };
  header(name: string): string | undefined;
};

function createGuard() {
  const tokenService = {
    verifyAccessToken: jest.fn(),
  };
  const guard = new AccessTokenGuard(tokenService as unknown as TokenService);

  return {
    guard,
    tokenService,
  };
}

function createRequest(authorization?: string): GuardRequest {
  return {
    header(name: string) {
      return name.toLowerCase() === 'authorization' ? authorization : undefined;
    },
  };
}

function createContext(authorization?: string): ExecutionContext {
  return createContextFromRequest(createRequest(authorization));
}

function createContextFromRequest(request: GuardRequest): ExecutionContext {
  return {
    switchToHttp() {
      return {
        getRequest() {
          return request;
        },
      };
    },
  } as ExecutionContext;
}

function expectUnauthorized(action: () => unknown, message: string) {
  try {
    action();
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
