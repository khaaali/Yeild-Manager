// =============================================================================
// Database Configuration - Prisma Client Setup
// =============================================================================

import { PrismaClient } from '../generated/client'
import { logger } from '@/utils/logger'

// Create Prisma client instance
const prisma = new PrismaClient({
  log: [
    {
      emit: 'event',
      level: 'query',
    },
    {
      emit: 'event',
      level: 'error',
    },
    {
      emit: 'event',
      level: 'info',
    },
    {
      emit: 'event',
      level: 'warn',
    },
  ],
})

// Log queries in development
if (process.env.NODE_ENV === 'development') {
  prisma.$on('query', (e) => {
    logger.debug('Query: ' + e.query)
    logger.debug('Params: ' + e.params)
    logger.debug('Duration: ' + e.duration + 'ms')
  })
}

// Log errors
prisma.$on('error', (e) => {
  logger.error('Prisma Error:', e)
})

// Log info
prisma.$on('info', (e) => {
  logger.info('Prisma Info:', e)
})

// Log warnings
prisma.$on('warn', (e) => {
  logger.warn('Prisma Warning:', e)
})

// Database connection function
export async function connectDatabase(): Promise<void> {
  try {
    await prisma.$connect()
    logger.info('✅ Database connected successfully')
  } catch (error) {
    logger.error('❌ Database connection failed:', error)
    throw error
  }
}

// Database disconnection function
export async function disconnectDatabase(): Promise<void> {
  try {
    await prisma.$disconnect()
    logger.info('✅ Database disconnected successfully')
  } catch (error) {
    logger.error('❌ Database disconnection failed:', error)
    throw error
  }
}

// Graceful shutdown
process.on('SIGINT', async () => {
  logger.info('🔄 Shutting down database connection...')
  await disconnectDatabase()
  process.exit(0)
})

process.on('SIGTERM', async () => {
  logger.info('🔄 Shutting down database connection...')
  await disconnectDatabase()
  process.exit(0)
})

export { prisma }
