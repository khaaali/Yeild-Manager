import { useState, useEffect, useCallback, useRef } from 'react';
import { ethers } from 'ethers';

const DISCONNECT_KEY = 'wallet_explicitly_disconnected';

// Helper function to safely interact with localStorage
const getLocalStorageItem = (key: string): string | null => {
  try {
    return localStorage.getItem(key);
  } catch (error) {
    console.warn('localStorage not available:', error);
    return null;
  }
};

const setLocalStorageItem = (key: string, value: string): void => {
  try {
    localStorage.setItem(key, value);
  } catch (error) {
    console.warn('localStorage not available:', error);
  }
};

const removeLocalStorageItem = (key: string): void => {
  try {
    localStorage.removeItem(key);
  } catch (error) {
    console.warn('localStorage not available:', error);
  }
};

// Enhanced wallet detection that supports multiple providers
const detectWallets = () => {
  const wallets = {
    metamask: false,
    trustwallet: false,
    coinbase: false,
    walletconnect: false,
    brave: false,
    binance: false
  };

  // Check for various wallet providers
  if (typeof window.ethereum !== 'undefined') {
    const ethereum = window.ethereum as any;
    
    // MetaMask detection
    if (ethereum.isMetaMask) {
      wallets.metamask = true;
    }
    
    // Trust Wallet detection
    if (ethereum.isTrust) {
      wallets.trustwallet = true;
    }
    
    // Coinbase Wallet detection
    if (ethereum.isCoinbaseWallet) {
      wallets.coinbase = true;
    }

    // Brave Wallet detection
    if (ethereum.isBraveWallet) {
      wallets.brave = true;
    }

    // Binance Wallet detection
    if (ethereum.isBinanceWallet) {
      wallets.binance = true;
    }
  }

  // Check for WalletConnect
  if (typeof (window as any).WalletConnect !== 'undefined') {
    wallets.walletconnect = true;
  }

  return wallets;
};

// Function to get the correct provider based on wallet type
const getProvider = (walletType: 'metamask' | 'trustwallet') => {
  if (typeof window.ethereum === 'undefined') {
    throw new Error('No wallet provider found');
  }

  const ethereum = window.ethereum as any;
  
  console.log('getProvider: window.ethereum properties:', {
    isMetaMask: ethereum.isMetaMask,
    isTrust: ethereum.isTrust,
    isCoinbaseWallet: ethereum.isCoinbaseWallet,
    isBraveWallet: ethereum.isBraveWallet,
    isBinanceWallet: ethereum.isBinanceWallet,
    providers: ethereum.providers,
    provider: ethereum
  });

  // For MetaMask - ensure we're using MetaMask specifically
  if (walletType === 'metamask') {
    // Check if there are multiple providers
    if (ethereum.providers && Array.isArray(ethereum.providers)) {
      // Find the MetaMask provider specifically
      const metamaskProvider = ethereum.providers.find((p: any) => p.isMetaMask && !p.isTrust);
      if (metamaskProvider) {
        console.log('getProvider: Using MetaMask provider from providers array');
        setLocalStorageItem('last_used_wallet', 'metamask');
        return new ethers.BrowserProvider(metamaskProvider);
      }
    }
    
    // Fallback to main ethereum object if it's MetaMask
    if (ethereum.isMetaMask) {
      console.log('getProvider: Using MetaMask provider from main ethereum object');
      setLocalStorageItem('last_used_wallet', 'metamask');
      return new ethers.BrowserProvider(ethereum);
    } else {
      throw new Error('MetaMask not detected. Please install MetaMask extension.');
    }
  }

  // For Trust Wallet - ensure we're using Trust Wallet specifically
  if (walletType === 'trustwallet') {
    // Check if there are multiple providers
    if (ethereum.providers && Array.isArray(ethereum.providers)) {
      // Find the Trust Wallet provider specifically
      const trustProvider = ethereum.providers.find((p: any) => p.isTrust && !p.isMetaMask);
      if (trustProvider) {
        console.log('getProvider: Using Trust Wallet provider from providers array');
        setLocalStorageItem('last_used_wallet', 'trustwallet');
        return new ethers.BrowserProvider(trustProvider);
      }
    }
    
    // Fallback to main ethereum object if it's Trust Wallet
    if (ethereum.isTrust) {
      console.log('getProvider: Using Trust Wallet provider from main ethereum object');
      setLocalStorageItem('last_used_wallet', 'trustwallet');
      return new ethers.BrowserProvider(ethereum);
    } else {
      throw new Error('Trust Wallet not detected. Please install Trust Wallet extension.');
    }
  }

  // Fallback to window.ethereum if specific detection fails
  console.log('getProvider: Using fallback provider');
  return new ethers.BrowserProvider(ethereum);
};

// Function to request specific wallet connection
const requestWalletConnection = async (walletType: 'metamask' | 'trustwallet', provider?: any) => {
  try {
    console.log('requestWalletConnection: Requesting connection for wallet type:', walletType);
    
    const ethereum = provider || window.ethereum as any;
    
    // For MetaMask, ensure we're requesting MetaMask specifically
    if (walletType === 'metamask') {
      // Check if there are multiple providers
      if (ethereum.providers && Array.isArray(ethereum.providers)) {
        const metamaskProvider = ethereum.providers.find((p: any) => p.isMetaMask && !p.isTrust);
        if (metamaskProvider) {
          console.log('requestWalletConnection: Requesting MetaMask accounts from specific provider');
          const accounts = await metamaskProvider.request({
            method: 'eth_requestAccounts',
            params: []
          });
          console.log('requestWalletConnection: MetaMask accounts received:', accounts);
          return accounts[0];
        }
      }
      
      // Fallback to main ethereum object
      if (!ethereum.isMetaMask) {
        throw new Error('MetaMask not detected. Please install MetaMask extension.');
      }
      console.log('requestWalletConnection: Requesting MetaMask accounts from main ethereum object');
      const accounts = await ethereum.request({
        method: 'eth_requestAccounts',
        params: []
      });
      console.log('requestWalletConnection: MetaMask accounts received:', accounts);
      return accounts[0];
    }
    
    // For Trust Wallet, ensure we're requesting Trust Wallet specifically
    if (walletType === 'trustwallet') {
      // Check if there are multiple providers
      if (ethereum.providers && Array.isArray(ethereum.providers)) {
        const trustProvider = ethereum.providers.find((p: any) => p.isTrust && !p.isMetaMask);
        if (trustProvider) {
          console.log('requestWalletConnection: Requesting Trust Wallet accounts from specific provider');
          const accounts = await trustProvider.request({
            method: 'eth_requestAccounts',
            params: []
          });
          console.log('requestWalletConnection: Trust Wallet accounts received:', accounts);
          return accounts[0];
        }
      }
      
      // Fallback to main ethereum object
      if (!ethereum.isTrust) {
        throw new Error('Trust Wallet not detected. Please install Trust Wallet extension.');
      }
      console.log('requestWalletConnection: Requesting Trust Wallet accounts from main ethereum object');
      const accounts = await ethereum.request({
        method: 'eth_requestAccounts',
        params: []
      });
      console.log('requestWalletConnection: Trust Wallet accounts received:', accounts);
      return accounts[0];
    }

    // Fallback to general request (should not reach here with current logic)
    console.log('requestWalletConnection: Using fallback account request');
    const accounts = await ethereum.request({
      method: 'eth_requestAccounts',
      params: []
    });
    return accounts[0];
  } catch (error) {
    console.error('Wallet connection request failed:', error);
    throw error;
  }
};

// Function to temporarily disable conflicting wallets
const disableConflictingWallets = (targetWallet: 'metamask' | 'trustwallet') => {
  const ethereum = window.ethereum as any;
  
  // If both wallets are detected, try to force the target wallet
  if (ethereum.isMetaMask && ethereum.isTrust) {
    console.log('disableConflictingWallets: Both wallets detected, attempting to force', targetWallet);
    
    // Try to use the providers array if available
    if (ethereum.providers && Array.isArray(ethereum.providers)) {
      if (targetWallet === 'metamask') {
        const metamaskProvider = ethereum.providers.find((p: any) => p.isMetaMask && !p.isTrust);
        if (metamaskProvider) {
          console.log('disableConflictingWallets: Found MetaMask provider in providers array');
          return metamaskProvider;
        }
      } else if (targetWallet === 'trustwallet') {
        const trustProvider = ethereum.providers.find((p: any) => p.isTrust && !p.isMetaMask);
        if (trustProvider) {
          console.log('disableConflictingWallets: Found Trust Wallet provider in providers array');
          return trustProvider;
        }
      }
    }
    
    // If providers array approach doesn't work, try to modify the ethereum object temporarily
    if (targetWallet === 'metamask') {
      // Temporarily hide Trust Wallet properties
      const originalIsTrust = ethereum.isTrust;
      ethereum.isTrust = false;
      console.log('disableConflictingWallets: Temporarily disabled Trust Wallet detection');
      return { provider: ethereum, restore: () => { ethereum.isTrust = originalIsTrust; } };
    } else if (targetWallet === 'trustwallet') {
      // Temporarily hide MetaMask properties
      const originalIsMetaMask = ethereum.isMetaMask;
      ethereum.isMetaMask = false;
      console.log('disableConflictingWallets: Temporarily disabled MetaMask detection');
      return { provider: ethereum, restore: () => { ethereum.isMetaMask = originalIsMetaMask; } };
    }
  }
  
  return { provider: ethereum, restore: () => {} };
};

// Function to force the browser to use a specific wallet
const forceWalletSelection = (targetWallet: 'metamask' | 'trustwallet') => {
  const ethereum = window.ethereum as any;
  
  console.log('forceWalletSelection: Attempting to force', targetWallet);
  
  // Try multiple approaches to force the correct wallet
  
  // Approach 1: Check if there's a providers array with specific providers
  if (ethereum.providers && Array.isArray(ethereum.providers)) {
    console.log('forceWalletSelection: Found providers array, searching for specific provider');
    
    if (targetWallet === 'metamask') {
      // Look for a provider that is MetaMask
      const metamaskProvider = ethereum.providers.find((p: any) => p.isMetaMask);
      
      if (metamaskProvider) {
        console.log('forceWalletSelection: Found MetaMask provider in providers array');
        return metamaskProvider;
      }
    } else if (targetWallet === 'trustwallet') {
      // Look for a provider that is Trust Wallet
      const trustProvider = ethereum.providers.find((p: any) => p.isTrust);
      
      if (trustProvider) {
        console.log('forceWalletSelection: Found Trust Wallet provider in providers array');
        return trustProvider;
      }
    }
  }
  
  // Approach 2: Create a provider that specifically targets the selected wallet
  if (targetWallet === 'metamask' && ethereum.isMetaMask) {
    console.log('forceWalletSelection: Creating MetaMask-specific provider');
    
    // Create a provider that specifically targets MetaMask
    const forcedProvider = {
      ...ethereum,
      isMetaMask: true,
      isTrust: false,
      isCoinbaseWallet: false,
      isBraveWallet: false,
      isBinanceWallet: false,
      request: async (args: any) => {
        console.log('forceWalletSelection: Making request through MetaMask provider:', args);
        try {
          const result = await ethereum.request(args);
          console.log('forceWalletSelection: MetaMask request successful:', result);
          return result;
        } catch (error) {
          console.error('forceWalletSelection: MetaMask request failed:', error);
          throw error;
        }
      }
    };
    
    return forcedProvider;
  } else if (targetWallet === 'trustwallet' && ethereum.isTrust) {
    console.log('forceWalletSelection: Creating Trust Wallet-specific provider');
    
    // Create a provider that specifically targets Trust Wallet
    const forcedProvider = {
      ...ethereum,
      isMetaMask: false,
      isTrust: true,
      isCoinbaseWallet: false,
      isBraveWallet: false,
      isBinanceWallet: false,
      request: async (args: any) => {
        console.log('forceWalletSelection: Making request through Trust Wallet provider:', args);
        try {
          const result = await ethereum.request(args);
          console.log('forceWalletSelection: Trust Wallet request successful:', result);
          return result;
        } catch (error) {
          console.error('forceWalletSelection: Trust Wallet request failed:', error);
          throw error;
        }
      }
    };
    
    return forcedProvider;
  }
  
  // Approach 3: Fallback to the original ethereum object
  console.log('forceWalletSelection: Using fallback provider');
  return ethereum;
};

// Function to temporarily disable conflicting wallets
const temporarilyDisableConflictingWallet = (targetWallet: 'metamask' | 'trustwallet') => {
  const ethereum = window.ethereum as any;
  
  if (targetWallet === 'metamask' && ethereum.isTrust) {
    console.log('temporarilyDisableConflictingWallet: Temporarily disabling Trust Wallet for MetaMask');
    
    // Store original values
    const originalIsTrust = ethereum.isTrust;
    const originalIsMetaMask = ethereum.isMetaMask;
    
    // Temporarily modify the ethereum object
    ethereum.isTrust = false;
    ethereum.isMetaMask = true;
    
    // Return a function to restore the original state
    return () => {
      console.log('temporarilyDisableConflictingWallet: Restoring original wallet properties');
      ethereum.isTrust = originalIsTrust;
      ethereum.isMetaMask = originalIsMetaMask;
    };
  } else if (targetWallet === 'trustwallet' && ethereum.isMetaMask) {
    console.log('temporarilyDisableConflictingWallet: Temporarily disabling MetaMask for Trust Wallet');
    
    // Store original values
    const originalIsTrust = ethereum.isTrust;
    const originalIsMetaMask = ethereum.isMetaMask;
    
    // Temporarily modify the ethereum object
    ethereum.isMetaMask = false;
    ethereum.isTrust = true;
    
    // Return a function to restore the original state
    return () => {
      console.log('temporarilyDisableConflictingWallet: Restoring original wallet properties');
      ethereum.isMetaMask = originalIsMetaMask;
      ethereum.isTrust = originalIsTrust;
    };
  }
  
  // No conflict, return no-op function
  return () => {};
};

// Function to bypass browser wallet selection and directly request from specific wallet
const bypassWalletSelection = async (walletType: 'metamask' | 'trustwallet') => {
  const ethereum = window.ethereum as any;
  
  console.log('bypassWalletSelection: Attempting to bypass browser wallet selection for:', walletType);
  
  try {
    // Try to use a more direct approach
    if (walletType === 'metamask') {
      // Try to force MetaMask by using a different request method
      console.log('bypassWalletSelection: Attempting direct MetaMask request');
      
      // Method 1: Try to use a specific MetaMask method
      try {
        const accounts = await ethereum.request({
          method: 'eth_requestAccounts',
          params: []
        });
        console.log('bypassWalletSelection: Direct MetaMask request successful:', accounts);
        return accounts[0];
      } catch (error) {
        console.log('bypassWalletSelection: Direct MetaMask request failed, trying alternative method');
      }
      
      // Method 2: Try to use a different approach
      try {
        // Try to access MetaMask through a different property
        if (ethereum.isMetaMask) {
          // Create a temporary provider that only has MetaMask properties
          const tempProvider = {
            request: ethereum.request.bind(ethereum),
            isMetaMask: true,
            isTrust: false
          };
          
          const accounts = await tempProvider.request({
            method: 'eth_requestAccounts',
            params: []
          });
          console.log('bypassWalletSelection: Alternative MetaMask request successful:', accounts);
          return accounts[0];
        }
      } catch (error) {
        console.log('bypassWalletSelection: Alternative MetaMask request failed');
      }
      
    } else if (walletType === 'trustwallet') {
      // Similar approach for Trust Wallet
      console.log('bypassWalletSelection: Attempting direct Trust Wallet request');
      
      try {
        const accounts = await ethereum.request({
          method: 'eth_requestAccounts',
          params: []
        });
        console.log('bypassWalletSelection: Direct Trust Wallet request successful:', accounts);
        return accounts[0];
      } catch (error) {
        console.log('bypassWalletSelection: Direct Trust Wallet request failed');
      }
    }
    
    // If all methods fail, throw an error
    throw new Error(`Failed to connect to ${walletType}`);
    
  } catch (error) {
    console.error('bypassWalletSelection: All methods failed:', error);
    throw error;
  }
};

// Function to provide user instructions for resolving wallet conflicts
const provideWalletConflictInstructions = (targetWallet: 'metamask' | 'trustwallet') => {
  const ethereum = window.ethereum as any;
  
  if (ethereum.isMetaMask && ethereum.isTrust) {
    console.log('provideWalletConflictInstructions: Both wallets detected, providing instructions');
    
    if (targetWallet === 'metamask') {
      const message = `Both MetaMask and Trust Wallet are detected. To use MetaMask:

1. Temporarily disable Trust Wallet extension:
   - Click the Trust Wallet extension icon
   - Click the settings/gear icon
   - Select "Disable" or "Turn off"

2. Refresh this page

3. Try connecting with MetaMask again

Alternatively, you can:
- Use an incognito/private window
- Use a different browser
- Disable Trust Wallet in your browser's extension settings

This is a browser-level conflict that occurs when multiple wallet extensions are active.`;
      
      alert(message);
      return true;
    } else if (targetWallet === 'trustwallet') {
      const message = `Both MetaMask and Trust Wallet are detected. To use Trust Wallet:

1. Temporarily disable MetaMask extension:
   - Click the MetaMask extension icon
   - Click the account menu (top-right)
   - Select "Settings" > "Advanced"
   - Toggle "Show test networks" off and on to refresh

2. Refresh this page

3. Try connecting with Trust Wallet again

Alternatively, you can:
- Use an incognito/private window
- Use a different browser
- Disable MetaMask in your browser's extension settings

This is a browser-level conflict that occurs when multiple wallet extensions are active.`;
      
      alert(message);
      return true;
    }
  }
  
  return false;
};

export const useWallet = () => {
  const [account, setAccount] = useState<string | null>(null);
  const [provider, setProvider] = useState<ethers.BrowserProvider | null>(null);
  const [isConnected, setIsConnected] = useState(false);
  const [isConnecting, setIsConnecting] = useState(false);
  const [hasExplicitlyDisconnected, setHasExplicitlyDisconnected] = useState(() => {
    // Initialize from localStorage on first render
    return getLocalStorageItem(DISCONNECT_KEY) === 'true';
  });

  // Use a ref to track the latest state for debugging
  const stateRef = useRef({ account, isConnected, isConnecting, hasExplicitlyDisconnected });

  // Debug logging for state changes
  useEffect(() => {
    stateRef.current = { account, isConnected, isConnecting, hasExplicitlyDisconnected };
    console.log('useWallet: State changed:', { 
      account, 
      isConnected, 
      isConnecting, 
      hasExplicitlyDisconnected,
      providerExists: !!provider 
    });
  }, [account, isConnected, isConnecting, hasExplicitlyDisconnected, provider]);

  // Function to request signature for authentication
  const requestSignature = async (provider: ethers.BrowserProvider, account: string) => {
    try {
      console.log('useWallet: Requesting signature for authentication...');
      
      // Create a signer
      const signer = await provider.getSigner();
      
      // Create a message to sign
      const message = `Welcome to Personal Yield Manager!

Please sign this message to connect your wallet.

Wallet: ${account}
Timestamp: ${new Date().toISOString()}
Nonce: ${Math.random().toString(36).substring(2, 15)}

This signature is used to verify that you own this wallet address.`;

      // Request signature
      const signature = await signer.signMessage(message);
      console.log('useWallet: Signature received:', signature);
      
      // Verify the signature
      const recoveredAddress = ethers.verifyMessage(message, signature);
      console.log('useWallet: Recovered address:', recoveredAddress);
      console.log('useWallet: Original address:', account);
      
      if (recoveredAddress.toLowerCase() === account.toLowerCase()) {
        console.log('useWallet: Signature verified successfully!');
        return true;
      } else {
        console.error('useWallet: Signature verification failed!');
        return false;
      }
    } catch (error) {
      console.error('useWallet: Signature request failed:', error);
      return false;
    }
  };

  const connect = useCallback(async (walletType: 'metamask' | 'trustwallet' = 'metamask') => {
    console.log('useWallet: Connect function called for wallet type:', walletType);
    
    // Detect available wallets
    const availableWallets = detectWallets();
    console.log('useWallet: Available wallets:', availableWallets);

    if (typeof window.ethereum === 'undefined') {
      alert('Please install MetaMask or Trust Wallet!');
      return;
    }

    setIsConnecting(true);
    setHasExplicitlyDisconnected(false); // Reset the disconnect flag
    removeLocalStorageItem(DISCONNECT_KEY); // Clear from localStorage
    console.log('useWallet: Starting connection process...');
    
    // Store the selected wallet preference
    setLocalStorageItem('last_used_wallet', walletType);
    
    try {
      // Force the correct wallet selection
      const forcedProvider = forceWalletSelection(walletType);
      const walletProvider = new ethers.BrowserProvider(forcedProvider);
      console.log('useWallet: Using forced provider for:', walletType);
      
      // Request account access using the specific wallet
      console.log('useWallet: Requesting accounts...');
      let account: string;
      
      try {
        // Try the standard approach first
        account = await requestWalletConnection(walletType, forcedProvider);
        console.log('useWallet: Got account using standard approach:', account);
      } catch (error) {
        console.log('useWallet: Standard approach failed, trying bypass method:', error);
        // If standard approach fails, try the bypass method
        account = await bypassWalletSelection(walletType);
        console.log('useWallet: Got account using bypass method:', account);
      }
      
      // Check if we're on Base network
      const network = await walletProvider.getNetwork();
      console.log('useWallet: Current network:', network.chainId);
      if (network.chainId !== 8453n) { // Base mainnet
        console.log('useWallet: Switching to Base network...');
        try {
          await window.ethereum.request({
            method: 'wallet_switchEthereumChain',
            params: [{ chainId: '0x2105' }], // Base mainnet
          });
        } catch (switchError: any) {
          // If Base network is not added, add it
          if (switchError.code === 4902) {
            console.log('useWallet: Adding Base network...');
            await window.ethereum.request({
              method: 'wallet_addEthereumChain',
              params: [{
                chainId: '0x2105',
                chainName: 'Base',
                nativeCurrency: {
                  name: 'ETH',
                  symbol: 'ETH',
                  decimals: 18,
                },
                rpcUrls: ['https://mainnet.base.org'],
                blockExplorerUrls: ['https://basescan.org'],
              }],
            });
          }
        }
      }

      // Request signature for authentication
      console.log('useWallet: Requesting signature authentication...');
      const signatureVerified = await requestSignature(walletProvider, account);
      
      if (!signatureVerified) {
        console.log('useWallet: Signature verification failed, aborting connection');
        alert('Connection failed: Please sign the message to verify your wallet ownership.');
        setIsConnecting(false);
        return;
      }

      console.log('useWallet: Setting connected state...');
      
      // Update all state in a single batch to ensure consistency
      setAccount(account);
      setProvider(walletProvider);
      setIsConnected(true);
      setIsConnecting(false);
      
      console.log('useWallet: Wallet connected successfully:', account);
      
    } catch (error) {
      console.error('useWallet: Connection failed:', error);
      setIsConnecting(false);
      
      // Show user-friendly error message
      if (error instanceof Error) {
        if (error.message.includes('User rejected')) {
          alert('Connection cancelled by user.');
        } else if (error.message.includes('not detected')) {
          alert(error.message);
        } else {
          alert('Connection failed: ' + error.message);
        }
      } else {
        alert('Connection failed. Please try again.');
      }
    } finally {
      // Always restore wallet properties
      // restoreWalletProperties(); // This line is removed as per the edit hint
    }
  }, []);

  const disconnect = useCallback(() => {
    console.log('useWallet: Disconnect function called');
    // Set the explicit disconnect flag and persist to localStorage
    setHasExplicitlyDisconnected(true);
    setLocalStorageItem(DISCONNECT_KEY, 'true');
    
    // Clear all state immediately
    setAccount(null);
    setProvider(null);
    setIsConnected(false);
    setIsConnecting(false);
    
    console.log('useWallet: Wallet disconnected');
  }, []);

  // Listen for account changes
  useEffect(() => {
    if (typeof window.ethereum === 'undefined') return;

    const handleAccountsChanged = (accounts: string[]) => {
      console.log('useWallet: Accounts changed:', accounts);
      if (accounts.length === 0) {
        // User disconnected from MetaMask
        console.log('useWallet: User disconnected from MetaMask');
        setHasExplicitlyDisconnected(true);
        setLocalStorageItem(DISCONNECT_KEY, 'true');
        setAccount(null);
        setProvider(null);
        setIsConnected(false);
        setIsConnecting(false);
      } else {
        // User switched accounts - only reconnect if not explicitly disconnected
        console.log('useWallet: User switched accounts, hasExplicitlyDisconnected:', hasExplicitlyDisconnected);
        if (!hasExplicitlyDisconnected) {
          setAccount(accounts[0]);
          setIsConnected(true);
          console.log('useWallet: Reconnected with new account:', accounts[0]);
        } else {
          console.log('useWallet: Not reconnecting due to explicit disconnect');
        }
      }
    };

    const handleChainChanged = () => {
      console.log('useWallet: Chain changed, reloading...');
      window.location.reload();
    };

    const handleDisconnect = () => {
      console.log('useWallet: MetaMask disconnected');
      setHasExplicitlyDisconnected(true);
      setLocalStorageItem(DISCONNECT_KEY, 'true');
      setAccount(null);
      setProvider(null);
      setIsConnected(false);
      setIsConnecting(false);
    };

    window.ethereum.on('accountsChanged', handleAccountsChanged);
    window.ethereum.on('chainChanged', handleChainChanged);
    window.ethereum.on('disconnect', handleDisconnect);

    return () => {
      window.ethereum.removeListener('accountsChanged', handleAccountsChanged);
      window.ethereum.removeListener('chainChanged', handleChainChanged);
      window.ethereum.removeListener('disconnect', handleDisconnect);
    };
  }, [hasExplicitlyDisconnected]);

  // Check if already connected - only on initial load and if not explicitly disconnected
  useEffect(() => {
    const checkConnection = async () => {
      console.log('useWallet: Checking existing connection, hasExplicitlyDisconnected:', hasExplicitlyDisconnected);
      if (typeof window.ethereum === 'undefined' || hasExplicitlyDisconnected) {
        console.log('useWallet: Skipping connection check - no ethereum or explicitly disconnected');
        return;
      }

      try {
        const provider = new ethers.BrowserProvider(window.ethereum);
        const accounts = await provider.listAccounts();
        console.log('useWallet: Found existing accounts:', accounts.length);
        
        if (accounts.length > 0) {
          setAccount(accounts[0].address);
          setProvider(provider);
          setIsConnected(true);
          console.log('useWallet: Found existing connection:', accounts[0].address);
        } else {
          // Ensure we're disconnected if no accounts
          setAccount(null);
          setProvider(null);
          setIsConnected(false);
          console.log('useWallet: No existing connection found');
        }
      } catch (error) {
        console.error('useWallet: Failed to check wallet connection:', error);
        // Ensure we're disconnected on error
        setAccount(null);
        setProvider(null);
        setIsConnected(false);
      }
    };

    checkConnection();
  }, [hasExplicitlyDisconnected]); // Only run when the disconnect flag changes

  return {
    account,
    provider,
    isConnected,
    isConnecting,
    connect,
    disconnect,
  };
};
