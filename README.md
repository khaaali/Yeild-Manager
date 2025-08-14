# EURC-USDC LP Position Manager

A comprehensive DeFi application for managing liquidity provider positions on the Base network, specifically designed for the EURC-USDC trading pair on Aerodrome Finance.

## 🚀 Features

### Core Functionality
- **Position Analysis**: Real-time pool analytics, APY calculations, and risk assessment
- **Atomic Transaction Bundling**: Gas-efficient LP position creation using Compass Labs
- **Position Monitoring**: Live tracking of LP positions with performance metrics
- **Portfolio Management**: Comprehensive portfolio overview and analytics
- **Transaction Logging**: Detailed transaction history and performance analysis

### Key Benefits
- ⚡ **Gas Optimization**: Save up to 30% on gas costs with transaction bundling
- 🛡️ **Risk Management**: Impermanent loss protection and slippage controls
- 📊 **Real-time Analytics**: Live data feeds and performance tracking
- 🔒 **Non-custodial**: Users maintain full control of their assets
- 📱 **Responsive Design**: Mobile-first approach with modern UI/UX

## 🏗️ Architecture

### Technology Stack

#### Frontend
- **React 18** with TypeScript
- **Tailwind CSS** for styling
- **Zustand** for state management
- **Wagmi** for Web3 integration
- **Vite** for build tooling

#### Backend
- **Node.js** with Express
- **PostgreSQL** for data persistence
- **Redis** for caching and real-time data
- **Prisma** for database ORM
- **Socket.io** for WebSocket connections

#### External Integrations
- **Compass Labs API** for transaction bundling
- **Aerodrome Finance** for pool data
- **Base Network** RPC endpoints
- **Price feeds** (Chainlink, CoinGecko)

### System Architecture
```
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│   Frontend      │    │   Backend       │    │   External      │
│   (React/TS)    │◄──►│   (Node.js)     │◄──►│   Services      │
└─────────────────┘    └─────────────────┘    └─────────────────┘
         │                       │                       │
         │                       │                       │
         ▼                       ▼                       ▼
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│   Web3 Wallet   │    │   Database      │    │   Compass Labs  │
│   Integration   │    │   (PostgreSQL)  │    │   API           │
└─────────────────┘    └─────────────────┘    └─────────────────┘
                                │
                                ▼
                       ┌─────────────────┐
                       │   Cache Layer   │
                       │   (Redis)       │
                       └─────────────────┘
```

## 🛠️ Installation & Setup

### Prerequisites
- Node.js 18+ and npm 9+
- Docker and Docker Compose
- PostgreSQL 15+
- Redis 7+

### Quick Start

1. **Clone the repository**
   ```bash
   git clone https://github.com/your-org/yield-manager-app.git
   cd yield-manager-app
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up environment variables**
   ```bash
   cp .env.example .env
   # Edit .env with your configuration
   ```

4. **Start with Docker (Recommended)**
   ```bash
   npm run docker:up
   ```

5. **Or start locally**
   ```bash
   # Terminal 1: Start backend
   cd backend && npm run dev
   
   # Terminal 2: Start frontend
   cd frontend && npm run dev
   ```

6. **Access the application**
   - Frontend: http://localhost:3000
   - Backend API: http://localhost:3001
   - API Documentation: http://localhost:3001/api-docs

### Environment Variables

Create a `.env` file in the root directory:

```env
# Database (Development - use strong passwords in production)
DATABASE_URL="postgresql://yield_user:yield_password@localhost:5432/yield_manager"
REDIS_URL="redis://localhost:6379"

# JWT (Change this in production!)
JWT_SECRET="your-super-secret-jwt-key"

# External APIs (Replace with your actual API keys)
COMPASS_LABS_API_KEY="your-compass-labs-api-key"
AERODROME_API_URL="https://api.aerodrome.finance"
BASE_RPC_URL="https://mainnet.base.org"

# Frontend
FRONTEND_URL="http://localhost:3000"

# Smart Contract Addresses (Public Base Network - Safe to commit)
EURC_ADDRESS="0x1aBaEA1f7C830bD89Acc67eC4b516f9B288A4a85"
USDC_ADDRESS="0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913"
AERODROME_ROUTER="0x420DD381b31aEf6683db6B902084cB0FFECe40Da"
```

**⚠️ Security Note**: The `.env` file is excluded from Git. Never commit real API keys or secrets. Use the `env.example` file as a template.

## 📁 Project Structure

```
yield-manager-app/
├── frontend/                 # React frontend application
│   ├── src/
│   │   ├── components/       # Reusable UI components
│   │   ├── pages/           # Page components
│   │   ├── hooks/           # Custom React hooks
│   │   ├── services/        # API and Web3 services
│   │   ├── stores/          # Zustand state stores
│   │   ├── types/           # TypeScript type definitions
│   │   └── utils/           # Utility functions
│   ├── public/              # Static assets
│   └── package.json
├── backend/                  # Node.js backend API
│   ├── src/
│   │   ├── controllers/     # Request handlers
│   │   ├── services/        # Business logic
│   │   ├── models/          # Data models
│   │   ├── middleware/      # Express middleware
│   │   ├── routes/          # API routes
│   │   ├── utils/           # Utility functions
│   │   └── config/          # Configuration files
│   ├── prisma/              # Database schema and migrations
│   └── package.json
├── docs/                    # Documentation
├── docker-compose.yml       # Docker configuration
├── package.json             # Root package.json
└── README.md
```

## 🚀 Development

### Available Scripts

#### Root Level
```bash
npm run dev              # Start both frontend and backend
npm run build            # Build both frontend and backend
npm run test             # Run tests for both
npm run lint             # Lint both frontend and backend
npm run docker:up        # Start with Docker
npm run docker:down      # Stop Docker containers
```

#### Frontend
```bash
cd frontend
npm run dev              # Start development server
npm run build            # Build for production
npm run preview          # Preview production build
npm run test             # Run tests
npm run lint             # Lint code
```

#### Backend
```bash
cd backend
npm run dev              # Start development server
npm run build            # Build for production
npm run start            # Start production server
npm run test             # Run tests
npm run db:migrate       # Run database migrations
npm run db:seed          # Seed database with sample data
```

### Database Setup

1. **Run migrations**
   ```bash
   cd backend
   npm run db:migrate
   ```

2. **Seed with sample data**
   ```bash
   npm run db:seed
   ```

3. **View database (optional)**
   ```bash
   npm run db:studio
   ```

## 🧪 Testing

### Frontend Testing
```bash
cd frontend
npm run test              # Run all tests
npm run test:watch        # Run tests in watch mode
npm run test:coverage     # Generate coverage report
```

### Backend Testing
```bash
cd backend
npm run test              # Run all tests
npm run test:watch        # Run tests in watch mode
npm run test:coverage     # Generate coverage report
```

## 📊 API Documentation

The API documentation is available at `/api-docs` when the backend is running.

### Key Endpoints

#### Authentication
- `POST /api/v1/auth/wallet` - Authenticate with wallet signature
- `POST /api/v1/auth/refresh` - Refresh JWT token

#### Analysis
- `GET /api/v1/analysis/pool` - Get pool analytics
- `POST /api/v1/analysis/calculate` - Calculate position parameters
- `GET /api/v1/analysis/risk` - Get risk assessment

#### Positions
- `GET /api/v1/positions` - Get user positions
- `POST /api/v1/positions/create` - Create new position
- `PUT /api/v1/positions/:id` - Update position
- `DELETE /api/v1/positions/:id` - Remove position

#### Transactions
- `GET /api/v1/transactions` - Get transaction history
- `POST /api/v1/transactions` - Log new transaction
- `GET /api/v1/transactions/export` - Export transaction data

#### Portfolio
- `GET /api/v1/portfolio/overview` - Get portfolio overview
- `GET /api/v1/portfolio/performance` - Get performance metrics
- `GET /api/v1/portfolio/analytics` - Get detailed analytics

## 🔒 Security

### Security Features
- **Non-custodial**: No private key storage
- **Wallet Signing**: Message signing for authentication
- **Rate Limiting**: API rate limiting to prevent abuse
- **Input Validation**: Comprehensive input sanitization
- **HTTPS/TLS**: Data encryption in transit
- **SQL Injection Prevention**: Parameterized queries

### Smart Contract Security
- **Audited Contracts**: Integration with audited protocols
- **Slippage Protection**: Configurable slippage tolerance
- **Transaction Simulation**: Pre-execution simulation
- **Emergency Pause**: Circuit breaker mechanisms

## 🚀 Deployment

### Production Deployment

1. **Build the application**
   ```bash
   npm run build
   ```

2. **Set up production environment**
   ```bash
   # Set NODE_ENV=production
   # Configure production database
   # Set up SSL certificates
   ```

3. **Deploy with Docker**
   ```bash
   docker-compose -f docker-compose.prod.yml up -d
   ```

### Environment Configuration

#### Development
- Database: Local PostgreSQL
- Cache: Local Redis
- Logging: Console output
- CORS: Localhost origins

#### Production
- Database: Managed PostgreSQL (AWS RDS, GCP Cloud SQL)
- Cache: Managed Redis (AWS ElastiCache, GCP Memorystore)
- Logging: Structured logging with ELK stack
- CORS: Production domain origins
- SSL: HTTPS with valid certificates

## 📈 Performance

### Performance Targets
- **Page Load Time**: < 3 seconds
- **API Response Time**: < 1 second
- **Real-time Updates**: < 5 seconds
- **Transaction Execution**: < 30 seconds

### Optimization Strategies
- **Caching**: Redis for frequently accessed data
- **CDN**: Static asset delivery
- **Database Indexing**: Optimized query performance
- **Connection Pooling**: Database connection management
- **Code Splitting**: Lazy loading of components

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

### Development Guidelines
- Follow TypeScript strict mode
- Write unit tests for new features
- Follow the existing code style
- Update documentation as needed
- Ensure all tests pass before submitting

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🆘 Support

### Getting Help
- **Documentation**: Check the `/docs` folder
- **Issues**: Create an issue on GitHub
- **Discussions**: Use GitHub Discussions
- **Email**: support@yieldmanager.com

### Common Issues

#### Wallet Connection Issues
- Ensure MetaMask is installed and unlocked
- Check if you're connected to Base network
- Clear browser cache and try again

#### Transaction Failures
- Check gas prices and network congestion
- Verify token balances and approvals
- Ensure slippage tolerance is appropriate

#### Performance Issues
- Check network connectivity
- Clear browser cache
- Try refreshing the page

## 🔮 Roadmap

### Phase 1: MVP (Current)
- ✅ Basic position analysis
- ✅ LP position creation
- ✅ Position monitoring
- ✅ Transaction logging

### Phase 2: Enhanced Features (Q2 2024)
- 🔄 Advanced analytics dashboard
- 🔄 Mobile application
- 🔄 Multi-chain support
- 🔄 Advanced risk management

### Phase 3: AI & Automation (Q3 2024)
- 🤖 AI-powered insights
- 🤖 Automated strategies
- 🤖 Advanced backtesting
- 🤖 Portfolio optimization

### Phase 4: Scale & Optimize (Q4 2024)
- 🚀 Performance optimization
- 🚀 Enterprise features
- 🚀 Global expansion
- 🚀 Advanced integrations

## 🙏 Acknowledgments

- **Aerodrome Finance** for the DEX infrastructure
- **Compass Labs** for transaction bundling technology
- **Base Network** for the Layer 2 scaling solution
- **OpenZeppelin** for secure smart contract libraries
- **Ethereum Foundation** for the blockchain infrastructure

---

**Built with ❤️ for the DeFi community**
