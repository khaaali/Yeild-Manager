// =============================================================================
// Database Service Layer
// =============================================================================
// Common database operations and utilities

import { prisma } from '@/config/database'
import { logger } from '@/utils/logger'

export class DatabaseService {
  // =============================================================================
  // User Operations
  // =============================================================================

  /**
   * Find or create user by wallet address
   */
  static async findOrCreateUser(walletAddress: string) {
    try {
      const user = await prisma.user.upsert({
        where: { walletAddress },
        update: {},
        create: {
          walletAddress,
          preferences: {},
          isActive: true
        }
      })

      // Create user settings if they don't exist
      await prisma.userSettings.upsert({
        where: { userId: user.id },
        update: {},
        create: {
          userId: user.id,
          slippageTolerance: 0.5,
          gasPricePreference: 'auto',
          notifications: {},
          theme: 'light',
          language: 'en',
          timezone: 'UTC'
        }
      })

      return user
    } catch (error) {
      logger.error('Error finding or creating user:', error)
      throw error
    }
  }

  /**
   * Get user by wallet address
   */
  static async getUserByWallet(walletAddress: string) {
    try {
      return await prisma.user.findUnique({
        where: { walletAddress },
        include: {
          userSettings: true,
          portfolio: true,
          positions: {
            include: {
              poolData: true,
              positionHistory: {
                orderBy: { timestamp: 'desc' },
                take: 10
              }
            }
          },
          transactions: {
            orderBy: { createdAt: 'desc' },
            take: 20
          }
        }
      })
    } catch (error) {
      logger.error('Error getting user by wallet:', error)
      throw error
    }
  }

  // =============================================================================
  // Pool Data Operations
  // =============================================================================

  /**
   * Get current pool data
   */
  static async getPoolData(poolAddress: string) {
    try {
      return await prisma.poolData.findUnique({
        where: { poolAddress },
        include: {
          poolHistory: {
            orderBy: { timestamp: 'desc' },
            take: 30 // Last 30 days
          }
        }
      })
    } catch (error) {
      logger.error('Error getting pool data:', error)
      throw error
    }
  }

  /**
   * Update pool data
   */
  static async updatePoolData(poolAddress: string, data: any) {
    try {
      return await prisma.poolData.upsert({
        where: { poolAddress },
        update: {
          ...data,
          updatedAt: new Date()
        },
        create: {
          poolAddress,
          ...data
        }
      })
    } catch (error) {
      logger.error('Error updating pool data:', error)
      throw error
    }
  }

  /**
   * Add pool history record
   */
  static async addPoolHistory(poolAddress: string, data: any) {
    try {
      return await prisma.poolHistory.create({
        data: {
          poolAddress,
          ...data
        }
      })
    } catch (error) {
      logger.error('Error adding pool history:', error)
      throw error
    }
  }

  // =============================================================================
  // Position Operations
  // =============================================================================

  /**
   * Get user positions
   */
  static async getUserPositions(userId: string) {
    try {
      return await prisma.position.findMany({
        where: { userId },
        include: {
          poolData: true,
          positionHistory: {
            orderBy: { timestamp: 'desc' },
            take: 10
          },
          transactions: {
            orderBy: { createdAt: 'desc' },
            take: 5
          }
        },
        orderBy: { createdAt: 'desc' }
      })
    } catch (error) {
      logger.error('Error getting user positions:', error)
      throw error
    }
  }

  /**
   * Get position by ID
   */
  static async getPosition(positionId: string) {
    try {
      return await prisma.position.findUnique({
        where: { id: positionId },
        include: {
          poolData: true,
          positionHistory: {
            orderBy: { timestamp: 'desc' }
          },
          transactions: {
            orderBy: { createdAt: 'desc' }
          }
        }
      })
    } catch (error) {
      logger.error('Error getting position:', error)
      throw error
    }
  }

  /**
   * Create new position
   */
  static async createPosition(data: any) {
    try {
      const position = await prisma.position.create({
        data,
        include: {
          poolData: true
        }
      })

      // Add initial position history
      await prisma.positionHistory.create({
        data: {
          positionId: position.id,
          timestamp: new Date(),
          token0Amount: position.token0Amount,
          token1Amount: position.token1Amount,
          lpTokensOwned: position.lpTokensOwned,
          poolShare: position.poolShare,
          currentValueUsd: position.currentValueUsd,
          totalFeesEarned: position.totalFeesEarned,
          impermanentLoss: position.impermanentLoss
        }
      })

      return position
    } catch (error) {
      logger.error('Error creating position:', error)
      throw error
    }
  }

  /**
   * Update position
   */
  static async updatePosition(positionId: string, data: any) {
    try {
      const position = await prisma.position.update({
        where: { id: positionId },
        data: {
          ...data,
          updatedAt: new Date()
        }
      })

      // Add position history record
      await prisma.positionHistory.create({
        data: {
          positionId,
          timestamp: new Date(),
          token0Amount: position.token0Amount,
          token1Amount: position.token1Amount,
          lpTokensOwned: position.lpTokensOwned,
          poolShare: position.poolShare,
          currentValueUsd: position.currentValueUsd,
          totalFeesEarned: position.totalFeesEarned,
          impermanentLoss: position.impermanentLoss
        }
      })

      return position
    } catch (error) {
      logger.error('Error updating position:', error)
      throw error
    }
  }

  // =============================================================================
  // Transaction Operations
  // =============================================================================

  /**
   * Get user transactions
   */
  static async getUserTransactions(userId: string, limit = 50) {
    try {
      return await prisma.transaction.findMany({
        where: { userId },
        include: {
          position: {
            include: {
              poolData: true
            }
          }
        },
        orderBy: { createdAt: 'desc' },
        take: limit
      })
    } catch (error) {
      logger.error('Error getting user transactions:', error)
      throw error
    }
  }

  /**
   * Create transaction
   */
  static async createTransaction(data: any) {
    try {
      return await prisma.transaction.create({
        data,
        include: {
          position: {
            include: {
              poolData: true
            }
          }
        }
      })
    } catch (error) {
      logger.error('Error creating transaction:', error)
      throw error
    }
  }

  /**
   * Update transaction status
   */
  static async updateTransactionStatus(transactionHash: string, status: string, data?: any) {
    try {
      return await prisma.transaction.update({
        where: { transactionHash },
        data: {
          status,
          ...data,
          updatedAt: new Date()
        }
      })
    } catch (error) {
      logger.error('Error updating transaction status:', error)
      throw error
    }
  }

  // =============================================================================
  // Portfolio Operations
  // =============================================================================

  /**
   * Get or create user portfolio
   */
  static async getUserPortfolio(userId: string) {
    try {
      return await prisma.portfolio.upsert({
        where: { userId },
        update: {},
        create: {
          userId,
          totalValueUsd: 0,
          totalPnlUsd: 0,
          totalFeesEarned: 0,
          totalImpermanentLoss: 0,
          activePositions: 0,
          totalTransactions: 0
        }
      })
    } catch (error) {
      logger.error('Error getting user portfolio:', error)
      throw error
    }
  }

  /**
   * Update portfolio
   */
  static async updatePortfolio(userId: string, data: any) {
    try {
      return await prisma.portfolio.update({
        where: { userId },
        data: {
          ...data,
          lastUpdated: new Date()
        }
      })
    } catch (error) {
      logger.error('Error updating portfolio:', error)
      throw error
    }
  }

  // =============================================================================
  // Analytics Operations
  // =============================================================================

  /**
   * Get user analytics
   */
  static async getUserAnalytics(userId: string, days = 30) {
    try {
      const startDate = new Date()
      startDate.setDate(startDate.getDate() - days)

      return await prisma.analytics.findMany({
        where: {
          userId,
          date: {
            gte: startDate
          }
        },
        orderBy: { date: 'desc' }
      })
    } catch (error) {
      logger.error('Error getting user analytics:', error)
      throw error
    }
  }

  /**
   * Create analytics record
   */
  static async createAnalytics(data: any) {
    try {
      return await prisma.analytics.upsert({
        where: {
          userId_date: {
            userId: data.userId,
            date: data.date
          }
        },
        update: data,
        create: data
      })
    } catch (error) {
      logger.error('Error creating analytics:', error)
      throw error
    }
  }

  // =============================================================================
  // System Configuration Operations
  // =============================================================================

  /**
   * Get system configuration
   */
  static async getSystemConfig(key: string) {
    try {
      const config = await prisma.systemConfig.findUnique({
        where: { key }
      })
      return config?.value
    } catch (error) {
      logger.error('Error getting system config:', error)
      throw error
    }
  }

  /**
   * Set system configuration
   */
  static async setSystemConfig(key: string, value: string, description?: string) {
    try {
      return await prisma.systemConfig.upsert({
        where: { key },
        update: {
          value,
          description,
          updatedAt: new Date()
        },
        create: {
          key,
          value,
          description,
          isPublic: false
        }
      })
    } catch (error) {
      logger.error('Error setting system config:', error)
      throw error
    }
  }

  // =============================================================================
  // Audit Logging
  // =============================================================================

  /**
   * Create audit log
   */
  static async createAuditLog(data: any) {
    try {
      return await prisma.auditLog.create({
        data: {
          ...data,
          createdAt: new Date()
        }
      })
    } catch (error) {
      logger.error('Error creating audit log:', error)
      // Don't throw error for audit logs to avoid breaking main functionality
    }
  }

  /**
   * Create app log
   */
  static async createAppLog(level: string, message: string, context?: any) {
    try {
      return await prisma.appLog.create({
        data: {
          level,
          message,
          context,
          createdAt: new Date()
        }
      })
    } catch (error) {
      logger.error('Error creating app log:', error)
      // Don't throw error for app logs to avoid breaking main functionality
    }
  }

  // =============================================================================
  // Utility Functions
  // =============================================================================

  /**
   * Get database statistics
   */
  static async getDatabaseStats() {
    try {
      const [
        userCount,
        positionCount,
        transactionCount,
        poolDataCount
      ] = await Promise.all([
        prisma.user.count(),
        prisma.position.count(),
        prisma.transaction.count(),
        prisma.poolData.count()
      ])

      return {
        users: userCount,
        positions: positionCount,
        transactions: transactionCount,
        pools: poolDataCount
      }
    } catch (error) {
      logger.error('Error getting database stats:', error)
      throw error
    }
  }

  /**
   * Clean up old data
   */
  static async cleanupOldData() {
    try {
      const thirtyDaysAgo = new Date()
      thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30)

      // Clean up old app logs
      await prisma.appLog.deleteMany({
        where: {
          createdAt: {
            lt: thirtyDaysAgo
          }
        }
      })

      // Clean up old audit logs (keep for 90 days)
      const ninetyDaysAgo = new Date()
      ninetyDaysAgo.setDate(ninetyDaysAgo.getDate() - 90)

      await prisma.auditLog.deleteMany({
        where: {
          createdAt: {
            lt: ninetyDaysAgo
          }
        }
      })

      logger.info('Database cleanup completed')
    } catch (error) {
      logger.error('Error during database cleanup:', error)
      throw error
    }
  }
}
