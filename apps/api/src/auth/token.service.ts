import { Injectable } from '@nestjs/common';
import { createHmac, timingSafeEqual } from 'crypto';
import { ACCESS_TOKEN_TTL_SECONDS } from './auth.constants';

type AccessTokenPayload = {
  sub: string;
  email: string;
  type: 'access';
  iat: number;
  exp: number;
};

@Injectable()
export class TokenService {
  private readonly accessTokenSecret =
    process.env.ACCESS_TOKEN_SECRET ?? 'storeintel-local-access-secret';

  createAccessToken(input: { userId: string; email: string }) {
    const now = Math.floor(Date.now() / 1000);
    const payload: AccessTokenPayload = {
      sub: input.userId,
      email: input.email,
      type: 'access',
      iat: now,
      exp: now + ACCESS_TOKEN_TTL_SECONDS,
    };

    return {
      accessToken: this.sign(payload),
      expiresIn: ACCESS_TOKEN_TTL_SECONDS,
      tokenType: 'Bearer',
    };
  }

  verifyAccessToken(token: string) {
    return this.verify(token);
  }

  private sign(payload: AccessTokenPayload) {
    const header = {
      alg: 'HS256',
      typ: 'JWT',
    };

    const encodedHeader = base64UrlEncode(JSON.stringify(header));
    const encodedPayload = base64UrlEncode(JSON.stringify(payload));
    const signature = base64UrlEncode(
      createHmac('sha256', this.accessTokenSecret)
        .update(`${encodedHeader}.${encodedPayload}`)
        .digest(),
    );

    return `${encodedHeader}.${encodedPayload}.${signature}`;
  }

  private verify(token: string): AccessTokenPayload | null {
    const [encodedHeader, encodedPayload, signature] = token.split('.');

    if (!encodedHeader || !encodedPayload || !signature) {
      return null;
    }

    const expectedSignature = createHmac('sha256', this.accessTokenSecret)
      .update(`${encodedHeader}.${encodedPayload}`)
      .digest();

    const actualSignature = base64UrlDecode(signature);

    if (
      actualSignature.length !== expectedSignature.length ||
      !timingSafeEqual(actualSignature, expectedSignature)
    ) {
      return null;
    }

    const payload = JSON.parse(
      base64UrlDecode(encodedPayload).toString('utf8'),
    ) as { type?: string; exp?: number };

    if (!payload || payload.type !== 'access') {
      return null;
    }

    if (payload.exp && payload.exp <= Math.floor(Date.now() / 1000)) {
      return null;
    }

    return payload as AccessTokenPayload;
  }
}

export function base64UrlEncode(value: string | Buffer) {
  return Buffer.from(value).toString('base64url');
}

export function base64UrlDecode(value: string) {
  return Buffer.from(value, 'base64url');
}
