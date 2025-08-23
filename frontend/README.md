# Personal Yield Manager Frontend

A React-based frontend for managing EURC-USDC LP positions on Base network.

## Wallet Connection Features

### Recent Fix: Wallet Disconnect Persistence

The wallet disconnect functionality has been improved to properly handle user-initiated disconnections and prevent automatic reconnection on page refresh.

#### What was fixed:
- **Issue**: Disconnecting the wallet would clear local state, but refreshing the browser would automatically reconnect if MetaMask still had accounts available
- **Solution**: Added a persistent disconnect flag using localStorage that remembers when the user has explicitly disconnected
- **Result**: Once disconnected, the wallet stays disconnected until the user explicitly clicks "Connect Wallet" again

#### Key improvements:
1. **Persistent Disconnect State**: Uses localStorage to remember disconnect state across page refreshes
2. **Explicit Disconnect Tracking**: Tracks when user has explicitly disconnected vs. MetaMask events
3. **Better User Feedback**: Shows loading state during disconnect process
4. **Error Handling**: Gracefully handles localStorage unavailability (private browsing mode)

#### How to test:
1. Connect your wallet using the "Connect Wallet" button
2. Click the "Disconnect" button
3. Refresh the page - the wallet should remain disconnected
4. Only clicking "Connect Wallet" again should reconnect

#### Technical details:
- Uses `hasExplicitlyDisconnected` state flag to prevent automatic reconnection
- Persists disconnect state in localStorage with key `wallet_explicitly_disconnected`
- Handles MetaMask events (`accountsChanged`, `disconnect`) appropriately
- Provides fallback for environments where localStorage is not available

## Development

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Build for production
npm run build
```

## Environment Variables

Create a `.env` file in the frontend directory with:

```env
VITE_RPC_URL=https://mainnet.base.org
VITE_CHAIN_ID=8453
```

## Features

- **Wallet Connection**: MetaMask integration with Base network support
- **Position Overview**: View current LP positions and performance
- **Add Liquidity**: Add new liquidity to EURC-USDC pools
- **Remove Liquidity**: Remove liquidity from existing positions
- **Transaction History**: Track all yield management transactions
- **Real-time Updates**: Live updates of position values and yields
