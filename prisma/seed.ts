import { PrismaClient } from '@prisma/client';
import {
  AUTH_FIXTURE_PASSWORD,
  AUTH_FIXTURE_STORE_ID,
  AUTH_FIXTURE_USER_ID,
} from '../apps/api/src/auth/auth-fixtures';
import { createStoredPasswordHash } from '../apps/api/src/auth/auth.utils';
import { PrismaPg } from '@prisma/adapter-pg';

const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL });
const prisma = new PrismaClient({ adapter});

async function main() {
  await prisma.user.upsert({
    where: {
      email: 'manager@example.com',
    },
    update: {
      firstName: 'Ola',
      lastName: 'Black',
      isActive: true,
      archivedAt: null,
      passwordHash: createStoredPasswordHash(AUTH_FIXTURE_PASSWORD),
    },
    create: {
      id: AUTH_FIXTURE_USER_ID,
      email: 'manager@example.com',
      firstName: 'Store',
      lastName: 'Manager',
      passwordHash: createStoredPasswordHash(AUTH_FIXTURE_PASSWORD),
      isActive: true,
    },
  });

  await prisma.store.upsert({
    where: {
      id: AUTH_FIXTURE_STORE_ID,
    },
    update: {
      name: 'Ikeja Branch',
      defaultCurrency: 'NGN',
      timezone: 'Africa/Lagos',
      isActive: true,
      archivedAt: null,
    },
    create: {
      id: AUTH_FIXTURE_STORE_ID,
      name: 'Ikeja Branch',
      defaultCurrency: 'NGN',
      timezone: 'Africa/Lagos',
      isActive: true,
    },
  });

  await prisma.storeUserMembership.upsert({
    where: {
      storeId_userId: {
        storeId: AUTH_FIXTURE_STORE_ID,
        userId: AUTH_FIXTURE_USER_ID,
      },
    },
    update: {},
    create: {
      id: 'sum_123',
      storeId: AUTH_FIXTURE_STORE_ID,
      userId: AUTH_FIXTURE_USER_ID,
    },
  });
}

main()
  .catch((error) => {
    console.error('Failed to seed auth fixtures', error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
