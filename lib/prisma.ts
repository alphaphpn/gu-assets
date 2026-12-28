import { PrismaClient } from '@prisma/client';

const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient };

export function getPrisma() {
  if (!globalForPrisma.prisma) {
    if (!process.env.DATABASE_URL) throw new Error('DATABASE_URL is not configured. Add it to the deployment environment.');
    globalForPrisma.prisma = new PrismaClient();
  }
  return globalForPrisma.prisma;
}
