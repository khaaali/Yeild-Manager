import { useAccount, useBalance } from 'wagmi'
import { base } from '@reown/appkit/networks'

export const useAppKitWallet = () => {
  const { address, isConnected, isConnecting } = useAccount()
  const { data: balance } = useBalance({
    address,
    watch: true,
  })

  // Get account info
  const account = address ? {
    address,
    balance: balance?.formatted,
    symbol: balance?.symbol,
  } : null

  return {
    // Connection state
    isConnected,
    isConnecting,
    account,
    
    // Balance info
    balance: balance?.formatted,
    balanceSymbol: balance?.symbol,
    
    // Helper functions
    getShortAddress: () => {
      if (!address) return ''
      return `${address.slice(0, 6)}...${address.slice(-4)}`
    },
    
    getExplorerUrl: () => {
      if (!address) return ''
      return `https://basescan.org/address/${address}`
    }
  }
}
