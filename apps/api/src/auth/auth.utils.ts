import { createHash, randomBytes, scryptSync, timingSafeEqual } from 'crypto';

export function hashPassword(password: string, salt: string) {
  return scryptSync(password, salt, 64).toString('hex');
}

export function createStoredPasswordHash(password: string, salt?: string) {
  const resolvedSalt = salt ?? randomBytes(16).toString('hex');
  const derivedHash = hashPassword(password, resolvedSalt);

  return `${resolvedSalt}:${derivedHash}`;
}

export function verifyStoredPassword(
  password: string,
  storedPasswordHash: string,
) {
  const [salt, expectedHash] = storedPasswordHash.split(':');

  if (!salt || !expectedHash) {
    return false;
  }

  const derivedHash = hashPassword(password, salt);

  return timingSafeEqual(
    Buffer.from(derivedHash, 'hex'),
    Buffer.from(expectedHash, 'hex'),
  );
}

export function generateOpaqueToken() {
  return randomBytes(48).toString('base64url');
}

export function hashToken(token: string) {
  return createHash('sha256').update(token).digest('hex');
}
