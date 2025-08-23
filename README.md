# Personal Yield Manager

A simple, personal DeFi yield tracking tool for managing EURC-USDC LP positions on Base network. Built for speed and personal use, not as a commercial product.

## 🎯 Overview

This is a **personal tool** designed to help you manage your EURC-USDC liquidity provider positions on the Base network. It's built with simplicity in mind - no complex backend, no user management, just a straightforward interface for tracking and managing your positions.

## ✨ Features

- **Wallet Connection**: Connect MetaMask or WalletConnect
- **Position Overview**: View your current LP positions and performance
- **Add Liquidity**: Add EURC and USDC to the pool (coming soon)
- **Remove Liquidity**: Remove your positions (coming soon)
- **Transaction History**: Track your past transactions (coming soon)
- **Local Storage**: All data stored locally in your browser

## 🏗️ Architecture

- **Frontend Only**: Single-page React application
- **No Backend**: Direct blockchain integration
- **Local Storage**: Data stored in browser localStorage
- **Static Hosting**: Deploy to Vercel/Netlify

## 🚀 Quick Start

### Prerequisites

- Node.js 18+ 
- MetaMask wallet
- Base network configured in MetaMask

### Installation

1. **Clone the repository**
   ```bash
   git clone <your-repo-url>
   cd personal-yield-manager
   ```

2. **Install dependencies**
   ```bash
   npm run install:frontend
   ```

3. **Start development server**
   ```bash
   npm run dev
   ```

4. **Open your browser**
   Navigate to `http://localhost:5173`

### Connect Your Wallet

1. Click "Connect Wallet" 
2. Approve the connection in MetaMask
3. Switch to Base network if prompted
4. Start managing your positions!

## 📁 Project Structure

```
frontend/
├── src/
│   ├── components/          # React components
│   │   ├── WalletConnect.tsx
│   │   ├── PositionOverview.tsx
│   │   ├── AddLiquidity.tsx
│   │   ├── RemoveLiquidity.tsx
│   │   └── TransactionHistory.tsx
│   ├── hooks/              # Custom React hooks
│   │   └── useWallet.ts
│   ├── services/           # External services
│   │   ├── contracts.ts    # Contract ABIs and addresses
│   │   └── storage.ts      # localStorage utilities
│   ├── types/              # TypeScript types
│   │   └── index.ts
│   └── App.tsx             # Main app component
├── package.json
└── vite.config.ts
```

## 🔧 Configuration

### Environment Variables

Create a `.env` file in the `frontend` directory:

```env
VITE_RPC_URL=https://mainnet.base.org
VITE_POOL_ADDRESS=0x...  # EURC-USDC pool address
VITE_ROUTER_ADDRESS=0x420DD381b31aEf6683db6B902084cB0FFECe40Da
```

### Contract Addresses

The app uses these Base network contracts:

- **Aerodrome Router**: `0x420DD381b31aEf6683db6B902084cB0FFECe40Da`
- **USDC Token**: `0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913`
- **EURC Token**: `0x...` (need to find actual address)
- **EURC-USDC Pool**: `0x...` (need to find actual address)

## 🛠️ Development

### Available Scripts

```bash
npm run dev          # Start development server
npm run build        # Build for production
npm run preview      # Preview production build
npm run clean        # Clean node_modules and dist
```

### Adding Features

1. **New Component**: Create in `src/components/`
2. **New Hook**: Create in `src/hooks/`
3. **New Service**: Create in `src/services/`
4. **New Type**: Add to `src/types/index.ts`

## 📊 Data Storage

All data is stored locally in your browser:

- **Positions**: Your LP position data
- **Transactions**: Transaction history
- **Settings**: User preferences
- **Last Sync**: Last data update timestamp

### Data Export/Import

The app supports data export/import for backup:

```typescript
// Export your data
const data = exportData();
// Save to file or cloud storage

// Import your data
importData(jsonData);
```

## 🔒 Security

- **Non-custodial**: Your private keys never leave your wallet
- **Local Storage**: All data stored locally in your browser
- **Direct Integration**: Connects directly to blockchain contracts
- **No Backend**: No server-side data storage

## 🚀 Deployment

### Vercel (Recommended)

1. **Push to GitHub**
2. **Connect to Vercel**
3. **Deploy automatically**

### Netlify

1. **Build the project**: `npm run build`
2. **Upload `frontend/dist` to Netlify**

### Custom Domain

Configure your custom domain in Vercel/Netlify settings.

## 📈 Roadmap

### Week 1: Foundation ✅
- [x] Project setup
- [x] Wallet connection
- [x] Basic UI layout

### Week 2: Core Features
- [ ] Position reading from contracts
- [ ] Add liquidity functionality
- [ ] Real-time position updates

### Week 3: Advanced Features
- [ ] Remove liquidity
- [ ] Transaction history
- [ ] Basic analytics

### Week 4: Polish & Deploy
- [ ] Error handling
- [ ] UI improvements
- [ ] Production deployment

## 🤝 Contributing

This is a personal project, but if you find bugs or want to suggest improvements:

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Submit a pull request

## 📝 License

MIT License - feel free to use this code for your own projects.

## ⚠️ Disclaimer

This is a **personal tool** for educational and personal use. It is not financial advice. Always do your own research and understand the risks of DeFi liquidity provision.

## 🆘 Support

If you encounter issues:

1. Check the browser console for errors
2. Ensure you're connected to Base network
3. Verify your wallet has sufficient balance
4. Check that contract addresses are correct

---

**Built with ❤️ for personal DeFi management**
