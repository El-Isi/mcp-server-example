import { PrismaClient } from '@prisma/client';

/**
 * Singleton Prisma client.
 * Ensures we don't create multiple database connections.
 */
export const prisma = new PrismaClient({
  log: process.env.NODE_ENV === 'development' ? ['error', 'warn'] : ['error'],
});

// Graceful shutdown
process.on('beforeExit', async () => {
  await prisma.$disconnect();
});
