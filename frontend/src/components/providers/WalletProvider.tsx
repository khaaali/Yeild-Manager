import React, { createContext, useContext, useEffect, useState } from 'react'
import { ethers } from 'ethers'
import toast from 'react-hot-toast'

interface WalletContextType {
  address: string | null
  isConnected: boolean
  chainId: number | null
  balance: string
  connect: () => Promise<void>
  disconnect: () => void
  switchNetwork: (chainId: number) => Promise<void>
  provider: ethers.BrowserProvider | null
  signer: ethers.JsonRpcSigner | null
}

const WalletContext = createContext<WalletContextType | undefined>(undefined)

export const useWallet = () => {
  const context = useContext(WalletContext)
  if (context === undefined) {
    throw new Error('useWallet must be used within a WalletProvider')
  }
  return context
}

interface WalletProviderProps {
  children: React.ReactNode
}

export const WalletProvider: React.FC<WalletProviderProps> = ({ children }) => {
  const [address, setAddress] = useState<string | null>(null)
  const [isConnected, setIsConnected] = useState(false)
  const [chainId, setChainId] = useState<number | null>(null)
  const [balance, setBalance] = useState<string>('0')
  const [provider, setProvider] = useState<ethers.BrowserProvider | null>(null)
  const [signer, setSigner] = useState<ethers.JsonRpcSigner | null>(null)

  // Base network configuration
  const BASE_CHAIN_ID = 8453
  const BASE_NETWORK = {
    chainId: `0x${BASE_CHAIN_ID.toString(16)}`,
    chainName: 'Base',
    nativeCurrency: {
      name: 'Ether',
      symbol: 'ETH',
      decimals: 18,
    },
    rpcUrls: ['https://mainnet.base.org'],
    blockExplorerUrls: ['https://basescan.org'],
  }

  const connect = async () => {
    try {
      if (!window.ethereum) {
        toast.error('MetaMask is not installed. Please install MetaMask to continue.')
        return
      }

      // Request account access
      const accounts = await window.ethereum.request({
        method: 'eth_requestAccounts',
      })

      if (accounts.length === 0) {
        toast.error('No accounts found. Please connect your wallet.')
        return
      }

      const provider = new ethers.BrowserProvider(window.ethereum)
      const signer = await provider.getSigner()
      const network = await provider.getNetwork()
      const balance = await provider.getBalance(accounts[0])

      setAddress(accounts[0])
      setIsConnected(true)
      setChainId(Number(network.chainId))
      setBalance(ethers.formatEther(balance))
      setProvider(provider)
      setSigner(signer)

      // Check if we're on the correct network
      if (Number(network.chainId) !== BASE_CHAIN_ID) {
        toast.error('Please switch to Base network')
        await switchNetwork(BASE_CHAIN_ID)
      } else {
        toast.success('Wallet connected successfully!')
      }

      // Listen for account changes
      window.ethereum.on('accountsChanged', handleAccountsChanged)
      window.ethereum.on('chainChanged', handleChainChanged)

    } catch (error) {
      console.error('Error connecting wallet:', error)
      toast.error('Failed to connect wallet. Please try again.')
    }
  }

  const disconnect = () => {
    setAddress(null)
    setIsConnected(false)
    setChainId(null)
    setBalance('0')
    setProvider(null)
    setSigner(null)

    // Remove event listeners
    if (window.ethereum) {
      window.ethereum.removeListener('accountsChanged', handleAccountsChanged)
      window.ethereum.removeListener('chainChanged', handleChainChanged)
    }

    toast.success('Wallet disconnected')
  }

  const switchNetwork = async (targetChainId: number) => {
    try {
      if (!window.ethereum) {
        toast.error('MetaMask is not installed')
        return
      }

      await window.ethereum.request({
        method: 'wallet_switchEthereumChain',
        params: [{ chainId: `0x${targetChainId.toString(16)}` }],
      })

      toast.success('Network switched successfully!')
    } catch (switchError: any) {
      // This error code indicates that the chain has not been added to MetaMask
      if (switchError.code === 4902) {
        try {
          await window.ethereum.request({
            method: 'wallet_addEthereumChain',
            params: [BASE_NETWORK],
          })
          toast.success('Base network added successfully!')
        } catch (addError) {
          console.error('Error adding network:', addError)
          toast.error('Failed to add Base network')
        }
      } else {
        console.error('Error switching network:', switchError)
        toast.error('Failed to switch network')
      }
    }
  }

  const handleAccountsChanged = (accounts: string[]) => {
    if (accounts.length === 0) {
      disconnect()
    } else {
      setAddress(accounts[0])
      toast.success('Account changed')
    }
  }

  const handleChainChanged = (chainId: string) => {
    const newChainId = parseInt(chainId, 16)
    setChainId(newChainId)
    
    if (newChainId !== BASE_CHAIN_ID) {
      toast.error('Please switch to Base network')
    } else {
      toast.success('Connected to Base network')
    }
  }

  const updateBalance = async () => {
    if (provider && address) {
      try {
        const balance = await provider.getBalance(address)
        setBalance(ethers.formatEther(balance))
      } catch (error) {
        console.error('Error updating balance:', error)
      }
    }
  }

  // Update balance periodically
  useEffect(() => {
    if (isConnected) {
      updateBalance()
      const interval = setInterval(updateBalance, 30000) // Update every 30 seconds
      return () => clearInterval(interval)
    }
  }, [isConnected, address, provider])

  // Check if wallet is already connected on mount
  useEffect(() => {
    const checkConnection = async () => {
      if (window.ethereum) {
        try {
          const accounts = await window.ethereum.request({
            method: 'eth_accounts',
          })

          if (accounts.length > 0) {
            const provider = new ethers.BrowserProvider(window.ethereum)
            const signer = await provider.getSigner()
            const network = await provider.getNetwork()
            const balance = await provider.getBalance(accounts[0])

            setAddress(accounts[0])
            setIsConnected(true)
            setChainId(Number(network.chainId))
            setBalance(ethers.formatEther(balance))
            setProvider(provider)
            setSigner(signer)

            // Add event listeners
            window.ethereum.on('accountsChanged', handleAccountsChanged)
            window.ethereum.on('chainChanged', handleChainChanged)
          }
        } catch (error) {
          console.error('Error checking wallet connection:', error)
        }
      }
    }

    checkConnection()
  }, [])

  const value: WalletContextType = {
    address,
    isConnected,
    chainId,
    balance,
    connect,
    disconnect,
    switchNetwork,
    provider,
    signer,
  }

  return (
    <WalletContext.Provider value={value}>
      {children}
    </WalletContext.Provider>
  )
}

// Extend Window interface for TypeScript
declare global {
  interface Window {
    ethereum?: any
  }
}
