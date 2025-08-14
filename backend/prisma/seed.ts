// =============================================================================
// EURC-USDC LP Position Manager - Database Seed
// =============================================================================
// This file contains sample data for development and testing

import { PrismaClient } from '../src/generated/client'

const prisma = new PrismaClient()

async function main() {
  console.log('🌱 Starting database seed...')

  // =============================================================================
  // System Configuration
  // =============================================================================

  console.log('📋 Creating system configuration...')
  
  const systemConfigs = [
    {
      key: 'EURC_TOKEN_ADDRESS',
      value: '0x1aBaEA1f7C830bD89Acc67eC4b516f9B288A4a85',
      description: 'EURC token contract address on Base network',
      isPublic: true
    },
    {
      key: 'USDC_TOKEN_ADDRESS',
      value: '0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913',
      description: 'USDC token contract address on Base network',
      isPublic: true
    },
    {
      key: 'AERODROME_ROUTER_ADDRESS',
      value: '0x420DD381b31aEf6683db6B902084cB0FFECe40Da',
      description: 'Aerodrome Finance router contract address',
      isPublic: true
    },
    {
      key: 'EURC_USDC_POOL_ADDRESS',
      value: '0x420DD381b31aEf6683db6B902084cB0FFECe40Da',
      description: 'EURC-USDC pool address on Aerodrome',
      isPublic: true
    },
    {
      key: 'DEFAULT_SLIPPAGE_TOLERANCE',
      value: '0.5',
      description: 'Default slippage tolerance percentage',
      isPublic: true
    },
    {
      key: 'MAX_GAS_PRICE_GWEI',
      value: '100',
      description: 'Maximum gas price in GWEI',
      isPublic: true
    }
  ]

  for (const config of systemConfigs) {
    await prisma.systemConfig.upsert({
      where: { key: config.key },
      update: config,
      create: config
    })
  }

  // =============================================================================
  // Sample Users
  // =============================================================================

  console.log('👥 Creating sample users...')

  const sampleUsers = [
    {
      walletAddress: '0x742d35Cc6634C0532925a3b8D4C9db96C4b4d8b6',
      preferences: {
        theme: 'dark',
        notifications: {
          email: true,
          push: false,
          telegram: false
        }
      }
    },
    {
      walletAddress: '0x8ba1f109551bD432803012645Hac136c772c3c7',
      preferences: {
        theme: 'light',
        notifications: {
          email: false,
          push: true,
          telegram: true
        }
      }
    }
  ]

  for (const userData of sampleUsers) {
    const user = await prisma.user.upsert({
      where: { walletAddress: userData.walletAddress },
      update: {},
      create: userData
    })

    // Create user settings
    await prisma.userSettings.upsert({
      where: { userId: user.id },
      update: {},
      create: {
        userId: user.id,
        slippageTolerance: 0.5,
        gasPricePreference: 'auto',
        notifications: userData.preferences.notifications,
        theme: userData.preferences.theme,
        language: 'en',
        timezone: 'UTC'
      }
    })
  }

  // =============================================================================
  // Pool Data
  // =============================================================================

  console.log('🏊 Creating pool data...')

  const poolData = await prisma.poolData.upsert({
    where: { poolAddress: '0x420DD381b31aEf6683db6B902084cB0FFECe40Da' },
    update: {},
    create: {
      poolAddress: '0x420DD381b31aEf6683db6B902084cB0FFECe40Da',
      token0Address: '0x1aBaEA1f7C830bD89Acc67eC4b516f9B288A4a85', // EURC
      token1Address: '0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913', // USDC
      totalSupply: '1000000000000000000000000', // 1M LP tokens
      reserve0: '500000000000000000000000', // 500K EURC
      reserve1: '500000000000000000000000', // 500K USDC
      feeRate: 0.003, // 0.3%
      apy: 12.5,
      tvlUsd: 1000000, // $1M TVL
      volume24h: 50000, // $50K 24h volume
      price0: 1.08, // EURC price in USD
      price1: 1.00  // USDC price in USD
    }
  })

  // =============================================================================
  // Sample Positions
  // =============================================================================

  console.log('📊 Creating sample positions...')

  const users = await prisma.user.findMany()
  
  for (const user of users) {
    // Create sample position
    const position = await prisma.position.create({
      data: {
        userId: user.id,
        poolAddress: poolData.poolAddress,
        lpTokenAddress: '0x420DD381b31aEf6683db6B902084cB0FFECe40Da',
        token0Amount: '1000000000000000000000', // 1000 EURC
        token1Amount: '1000000000000000000000', // 1000 USDC
        lpTokensOwned: '1000000000000000000000', // 1000 LP tokens
        poolShare: 0.001, // 0.1% of pool
        entryPriceToken0: 1.08, // EURC entry price
        entryPriceToken1: 1.00, // USDC entry price
        currentValueUsd: 2160, // Current value in USD
        totalFeesEarned: 25.50, // Total fees earned
        impermanentLoss: -15.25, // Impermanent loss
        status: 'active',
        notes: 'Sample position for development'
      }
    })

    // Create position history
    await prisma.positionHistory.create({
      data: {
        positionId: position.id,
        timestamp: new Date(Date.now() - 24 * 60 * 60 * 1000), // 1 day ago
        token0Amount: '1000000000000000000000',
        token1Amount: '1000000000000000000000',
        lpTokensOwned: '1000000000000000000000',
        poolShare: 0.001,
        currentValueUsd: 2100,
        totalFeesEarned: 20.00,
        impermanentLoss: -10.00
      }
    })

    // Create sample transactions
    await prisma.transaction.create({
      data: {
        userId: user.id,
        positionId: position.id,
        transactionHash: `0x${Math.random().toString(16).substring(2, 66)}`,
        transactionType: 'ADD_LIQUIDITY',
        token0Amount: '1000000000000000000000',
        token1Amount: '1000000000000000000000',
        lpTokensAmount: '1000000000000000000000',
        gasUsed: BigInt(150000),
        gasPrice: '20000000000', // 20 GWEI
        gasCostUsd: 15.00,
        blockNumber: BigInt(12345678),
        blockTimestamp: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000), // 1 week ago
        status: 'confirmed',
        notes: 'Initial position creation'
      }
    })

    // Create portfolio
    await prisma.portfolio.upsert({
      where: { userId: user.id },
      update: {},
      create: {
        userId: user.id,
        totalValueUsd: 2160,
        totalPnlUsd: 160,
        totalFeesEarned: 25.50,
        totalImpermanentLoss: -15.25,
        activePositions: 1,
        totalTransactions: 1
      }
    })

    // Create analytics data
    await prisma.analytics.create({
      data: {
        userId: user.id,
        date: new Date(),
        totalValueUsd: 2160,
        dailyPnlUsd: 60,
        dailyFeesEarned: 5.50,
        dailyImpermanentLoss: -5.25,
        apy: 12.5,
        volatility: 0.15,
        sharpeRatio: 1.2
      }
    })

    // Create risk assessment
    await prisma.riskAssessment.create({
      data: {
        userId: user.id,
        positionId: position.id,
        riskScore: 65,
        riskLevel: 'MEDIUM',
        impermanentLossRisk: 0.15,
        volatilityRisk: 0.25,
        liquidityRisk: 0.10,
        recommendations: {
          suggestions: [
            'Consider rebalancing if EURC price moves significantly',
            'Monitor pool liquidity for optimal entry/exit timing',
            'Diversify across multiple pools to reduce risk'
          ]
        }
      }
    })
  }

  // =============================================================================
  // Pool History
  // =============================================================================

  console.log('📈 Creating pool history...')

  const poolHistoryData = [
    {
      timestamp: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000), // 1 week ago
      totalSupply: '950000000000000000000000',
      reserve0: '475000000000000000000000',
      reserve1: '475000000000000000000000',
      apy: 11.8,
      tvlUsd: 950000,
      volume24h: 45000,
      price0: 1.06,
      price1: 1.00
    },
    {
      timestamp: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000), // 3 days ago
      totalSupply: '975000000000000000000000',
      reserve0: '487500000000000000000000',
      reserve1: '487500000000000000000000',
      apy: 12.1,
      tvlUsd: 975000,
      volume24h: 48000,
      price0: 1.07,
      price1: 1.00
    }
  ]

  for (const historyData of poolHistoryData) {
    await prisma.poolHistory.create({
      data: {
        poolAddress: poolData.poolAddress,
        ...historyData
      }
    })
  }

  // =============================================================================
  // Audit Logs
  // =============================================================================

  console.log('📝 Creating sample audit logs...')

  const auditLogs = [
    {
      userId: users[0].id,
      action: 'USER_LOGIN',
      resource: 'AUTH',
      resourceId: users[0].id,
      details: { method: 'wallet_signature' },
      ipAddress: '192.168.1.100',
      userAgent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36'
    },
    {
      userId: users[0].id,
      action: 'POSITION_CREATED',
      resource: 'POSITION',
      resourceId: 'sample_position_id',
      details: { 
        poolAddress: poolData.poolAddress,
        token0Amount: '1000000000000000000000',
        token1Amount: '1000000000000000000000'
      },
      ipAddress: '192.168.1.100',
      userAgent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36'
    }
  ]

  for (const logData of auditLogs) {
    await prisma.auditLog.create({
      data: logData
    })
  }

  // =============================================================================
  // App Logs
  // =============================================================================

  console.log('📋 Creating sample app logs...')

  const appLogs = [
    {
      level: 'INFO',
      message: 'Application started successfully',
      context: { version: '1.0.0', environment: 'development' }
    },
    {
      level: 'INFO',
      message: 'Database connection established',
      context: { database: 'postgresql', host: 'localhost' }
    },
    {
      level: 'WARN',
      message: 'Pool data update delayed',
      context: { poolAddress: poolData.poolAddress, delay: '30s' }
    }
  ]

  for (const logData of appLogs) {
    await prisma.appLog.create({
      data: logData
    })
  }

  console.log('✅ Database seed completed successfully!')
  console.log('')
  console.log('📊 Sample data created:')
  console.log(`   - ${users.length} users`)
  console.log(`   - 1 pool data record`)
  console.log(`   - ${users.length} positions`)
  console.log(`   - ${users.length} portfolios`)
  console.log(`   - ${users.length} analytics records`)
  console.log(`   - ${users.length} risk assessments`)
  console.log(`   - ${systemConfigs.length} system configurations`)
  console.log(`   - ${poolHistoryData.length} pool history records`)
  console.log(`   - ${auditLogs.length} audit logs`)
  console.log(`   - ${appLogs.length} app logs`)
  console.log('')
  console.log('🚀 You can now start the application with sample data!')
}

main()
  .catch((e) => {
    console.error('❌ Error during seeding:', e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
