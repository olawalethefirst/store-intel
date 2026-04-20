import { createHmac } from 'crypto';
import { ACCESS_TOKEN_TTL_SECONDS } from './auth.constants';
import { TokenService } from './token.service';

const DEFAULT_TIMESTAMP = 1772359200;

describe('TokenService', () => {
  const accessTokenSecret = 'token-service-test-secret';
  const originalAccessTokenSecret = process.env.ACCESS_TOKEN_SECRET;

  beforeEach(() => {
    process.env.ACCESS_TOKEN_SECRET = accessTokenSecret;
    jest.useFakeTimers();
    jest.setSystemTime(new Date('2026-03-01T10:00:00.000Z'));
  });

  afterEach(() => {
    jest.useRealTimers();

    if (originalAccessTokenSecret === undefined) {
      delete process.env.ACCESS_TOKEN_SECRET;
    } else {
      process.env.ACCESS_TOKEN_SECRET = originalAccessTokenSecret;
    }
  });

  it('creates an access token with the expected response shape', () => {
    const service = new TokenService();

    const token = service.createAccessToken({
      userId: 'usr_123',
      email: 'manager@example.com',
    });

    expect(typeof token.accessToken).toBe('string');
    expect(token).toEqual({
      accessToken: token.accessToken,
      tokenType: 'Bearer',
      expiresIn: ACCESS_TOKEN_TTL_SECONDS,
    });
  });

  it('verifies a created access token', () => {
    const service = new TokenService();
    const token = service.createAccessToken({
      userId: 'usr_123',
      email: 'manager@example.com',
    });

    expect(service.verifyAccessToken(token.accessToken)).toEqual({
      sub: 'usr_123',
      email: 'manager@example.com',
      type: 'access',
      iat: DEFAULT_TIMESTAMP,
      exp: DEFAULT_TIMESTAMP + ACCESS_TOKEN_TTL_SECONDS,
    });
  });

  it('rejects malformed tokens', () => {
    const service = new TokenService();

    expect(service.verifyAccessToken('not-a-jwt')).toBeNull();
  });

  it('rejects tokens with tampered signatures', () => {
    const service = new TokenService();
    const token = service.createAccessToken({
      userId: 'usr_123',
      email: 'manager@example.com',
    });

    const tamperedToken = `tampered.${token.accessToken}`;

    expect(service.verifyAccessToken(tamperedToken)).toBeNull();
  });

  it('rejects expired tokens', () => {
    const service = new TokenService();
    const token = service.createAccessToken({
      userId: 'usr_123',
      email: 'manager@example.com',
    });

    jest.setSystemTime(
      new Date((DEFAULT_TIMESTAMP + ACCESS_TOKEN_TTL_SECONDS + 1) * 1000),
    );

    expect(service.verifyAccessToken(token.accessToken)).toBeNull();
  });

  it('rejects tokens whose payload type is not access', () => {
    const service = new TokenService();
    const token = signToken(
      {
        sub: 'usr_123',
        email: 'manager@example.com',
        type: 'refresh',
        iat: DEFAULT_TIMESTAMP,
        exp: DEFAULT_TIMESTAMP + ACCESS_TOKEN_TTL_SECONDS,
      },
      accessTokenSecret,
    );

    expect(service.verifyAccessToken(token)).toBeNull();
  });
});

function signToken(payload: Record<string, unknown>, secret: string) {
  const encodedHeader = base64UrlEncode(
    JSON.stringify({
      alg: 'HS256',
      typ: 'JWT',
    }),
  );
  const encodedPayload = base64UrlEncode(JSON.stringify(payload));
  const signature = base64UrlEncode(
    createHmac('sha256', secret)
      .update(`${encodedHeader}.${encodedPayload}`)
      .digest(),
  );

  return `${encodedHeader}.${encodedPayload}.${signature}`;
}

function base64UrlEncode(value: string | Buffer) {
  return Buffer.from(value).toString('base64url');
}
