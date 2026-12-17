import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from '../../prisma/generated/client';
import { env } from './env';

export * from '../../prisma/generated/client';

const globalForPrisma = globalThis as unknown as { __bncPrisma?: PrismaClient };

export const prisma: PrismaClient =
  globalForPrisma.__bncPrisma ??
  new PrismaClient({
    adapter: new PrismaPg({ connectionString: env.DATABASE_URL }),
  });

if (!env.isProduction) {
  globalForPrisma.__bncPrisma = prisma;
}

export async function disconnectDb(): Promise<void> {
  await prisma.$disconnect();
}
