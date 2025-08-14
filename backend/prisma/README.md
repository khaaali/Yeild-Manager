# Database Setup - EURC-USDC LP Position Manager

This directory contains the Prisma database schema and configuration for the Yield Manager application.

## 📁 File Structure

```
prisma/
├── schema.prisma          # Main database schema
├── migrations/            # Database migrations
│   └── 20241201000000_initial_schema/
│       └── migration.sql  # Initial migration
├── seed.ts               # Database seed file
└── README.md             # This file
```

## 🗄️ Database Schema Overview

### Core Models

#### **Users**
- Wallet-based authentication
- User preferences and settings
- Portfolio overview

#### **Pool Data**
- Real-time pool analytics
- Historical pool data
- Price and liquidity information

#### **Positions**
- User LP positions
- Position history tracking
- Performance metrics

#### **Transactions**
- Transaction history
- Gas costs and status tracking
- Block information

#### **Portfolios**
- User portfolio summaries
- Performance tracking
- Risk metrics

### Analytics & Reporting

#### **Analytics**
- Daily performance data
- APY and volatility tracking
- Sharpe ratio calculations

#### **Risk Assessment**
- Position risk scoring
- Impermanent loss risk
- Recommendations

### Configuration & Settings

#### **User Settings**
- Slippage tolerance
- Gas price preferences
- Notification settings
- Theme and language

#### **System Config**
- Contract addresses
- Default parameters
- Public configuration

### Audit & Logging

#### **Audit Logs**
- User action tracking
- Security monitoring
- Compliance logging

#### **App Logs**
- Application logging
- Error tracking
- Performance monitoring

## 🚀 Setup Instructions

### 1. Install Dependencies

```bash
cd backend
npm install
```

### 2. Environment Configuration

Copy the environment file and configure your database:

```bash
cp env.example .env
```

Update the `.env` file with your database configuration:

```env
DATABASE_URL="postgresql://yield_user:yield_password@localhost:5432/yield_manager"
```

### 3. Database Setup

#### **Option A: Using Docker (Recommended)**

```bash
# Start the development environment
npm run docker:up

# Generate Prisma client
npm run db:generate

# Run migrations
npm run db:migrate

# Seed the database
npm run db:seed
```

#### **Option B: Local PostgreSQL**

```bash
# Create database
createdb yield_manager

# Generate Prisma client
npm run db:generate

# Run migrations
npm run db:migrate

# Seed the database
npm run db:seed
```

### 4. Verify Setup

```bash
# Check database connection
npm run db:studio

# View database stats
curl http://localhost:3001/api/v1/health
```

## 📊 Available Scripts

| Script | Description |
|--------|-------------|
| `npm run db:generate` | Generate Prisma client |
| `npm run db:migrate` | Run database migrations |
| `npm run db:seed` | Seed database with sample data |
| `npm run db:studio` | Open Prisma Studio (database GUI) |
| `npm run db:push` | Push schema changes to database |
| `npm run db:reset` | Reset database and run migrations |

## 🔧 Database Operations

### **Generate Prisma Client**

```bash
npm run db:generate
```

This creates the TypeScript client in `src/generated/client/`.

### **Create Migration**

```bash
npm run db:migrate
```

This creates a new migration file and applies it to the database.

### **Seed Database**

```bash
npm run db:seed
```

This populates the database with sample data for development.

### **View Database**

```bash
npm run db:studio
```

This opens Prisma Studio in your browser for database management.

## 📈 Sample Data

The seed file creates:

- **2 sample users** with wallet addresses
- **1 EURC-USDC pool** with realistic data
- **Sample positions** for each user
- **Transaction history** with various types
- **Portfolio data** with performance metrics
- **Analytics records** for the last 30 days
- **Risk assessments** with recommendations
- **System configuration** with contract addresses
- **Audit and app logs** for testing

## 🔍 Database Relationships

### **User Relationships**
```
User (1) → (N) Position
User (1) → (1) Portfolio
User (1) → (1) UserSettings
User (1) → (N) Transaction
User (1) → (N) Analytics
User (1) → (N) RiskAssessment
```

### **Position Relationships**
```
Position (N) → (1) User
Position (N) → (1) PoolData
Position (1) → (N) PositionHistory
Position (1) → (N) Transaction
```

### **Pool Relationships**
```
PoolData (1) → (N) Position
PoolData (1) → (N) PoolHistory
```

## 🛡️ Security Features

### **Data Protection**
- All sensitive data uses environment variables
- Database credentials are encrypted
- Audit logging for all user actions
- Input validation and sanitization

### **Access Control**
- Wallet-based authentication
- User-specific data isolation
- Role-based permissions (future)
- Rate limiting on API endpoints

## 📊 Performance Optimization

### **Indexes**
- Wallet address lookups
- Position queries by user
- Transaction history
- Pool data updates
- Analytics date ranges

### **Caching**
- Redis integration for frequently accessed data
- Pool data caching
- User session management
- API response caching

## 🔄 Data Maintenance

### **Cleanup Jobs**
- Old app logs (30 days)
- Old audit logs (90 days)
- Expired sessions
- Temporary data

### **Backup Strategy**
- Daily automated backups
- Point-in-time recovery
- Cross-region replication (production)

## 🚨 Troubleshooting

### **Common Issues**

#### **Connection Failed**
```bash
# Check if PostgreSQL is running
docker ps | grep postgres

# Check database URL
echo $DATABASE_URL
```

#### **Migration Failed**
```bash
# Reset database
npm run db:reset

# Check migration status
npx prisma migrate status
```

#### **Seed Failed**
```bash
# Check if tables exist
npm run db:studio

# Re-run seed
npm run db:seed
```

### **Logs**
```bash
# View application logs
tail -f logs/app.log

# View database logs
docker logs yield-manager-postgres
```

## 📚 Additional Resources

- [Prisma Documentation](https://www.prisma.io/docs/)
- [PostgreSQL Documentation](https://www.postgresql.org/docs/)
- [Database Design Best Practices](https://www.prisma.io/dataguide/)
- [Migration Strategies](https://www.prisma.io/dataguide/types/relational/migrations)

## 🤝 Contributing

When making database changes:

1. **Create a new migration** for schema changes
2. **Update the seed file** if adding new sample data
3. **Test migrations** on a clean database
4. **Update documentation** for new models
5. **Add appropriate indexes** for performance

---

**Note**: This database setup is designed for development. For production, ensure proper security measures, backups, and monitoring are in place.
