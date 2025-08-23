import React, { useState, useEffect } from 'react';
import { useWallet } from '../hooks/useWallet';
import { Wallet, LogOut, Loader2, Shield, Zap, AlertCircle } from 'lucide-react';

// Enhanced wallet detection that matches the useWallet hook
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

export const WalletConnect: React.FC = () => {
  const { isConnected, isConnecting, connect, disconnect } = useWallet();
  const [isDisconnecting, setIsDisconnecting] = useState(false);
  const [showWalletOptions, setShowWalletOptions] = useState(false);
  const [availableWallets, setAvailableWallets] = useState<{[key: string]: boolean}>({});

  // Check for available wallets on component mount
  useEffect(() => {
    const wallets = detectWallets();
    setAvailableWallets(wallets);
    console.log('WalletConnect: Available wallets detected:', wallets);
  }, []);

  const handleDisconnect = async () => {
    console.log('User clicked disconnect');
    setIsDisconnecting(true);
    
    try {
      disconnect();
      // Add a small delay to ensure state is cleared and user sees the loading state
      await new Promise(resolve => setTimeout(resolve, 500));
      
      // Refresh available wallets after disconnection
      const updatedWallets = detectWallets();
      setAvailableWallets(updatedWallets);
      console.log('WalletConnect: Updated available wallets after disconnection:', updatedWallets);
    } finally {
      setIsDisconnecting(false);
      console.log('Disconnect completed');
    }
  };

  const handleConnect = async (walletType: 'metamask' | 'trustwallet') => {
    console.log('User clicked connect for:', walletType);
    setShowWalletOptions(false);
    
    try {
      // Pass the wallet type to the connect function
      await connect(walletType);
      
      // Refresh available wallets after successful connection
      const updatedWallets = detectWallets();
      setAvailableWallets(updatedWallets);
      console.log('WalletConnect: Updated available wallets after connection:', updatedWallets);
    } catch (error) {
      console.error('Connection failed:', error);
      // The error is already handled in the useWallet hook
    }
  };

  if (isConnected) {
    return (
      <button
        onClick={handleDisconnect}
        disabled={isDisconnecting}
        className="inline-flex items-center px-4 py-2 border border-red-200 text-sm font-medium rounded-lg text-red-700 bg-red-50 hover:bg-red-100 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500 transition-all duration-200 shadow-sm hover:shadow-md disabled:opacity-50 disabled:cursor-not-allowed"
      >
        {isDisconnecting ? (
          <Loader2 className="w-4 h-4 mr-2 animate-spin" />
        ) : (
          <LogOut className="w-4 h-4 mr-2" />
        )}
        {isDisconnecting ? 'Disconnecting...' : 'Disconnect'}
      </button>
    );
  }

  if (showWalletOptions) {
    return (
      <div className="space-y-3">
        {/* Signature requirement notice */}
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 mb-4">
          <div className="flex items-start space-x-2">
            <AlertCircle className="w-4 h-4 text-blue-600 mt-0.5 flex-shrink-0" />
            <div className="text-sm text-blue-800">
              <p className="font-medium">Signature Required</p>
              <p className="text-blue-700">You'll be asked to sign a message to verify your wallet ownership.</p>
            </div>
          </div>
        </div>

        {/* Debug information - only show in development */}
        {process.env.NODE_ENV === 'development' && (
          <div className="bg-gray-50 border border-gray-200 rounded-lg p-3 mb-4">
            <div className="text-xs text-gray-600">
              <p className="font-medium mb-1">Debug Info:</p>
              <p>MetaMask detected: {window.ethereum?.isMetaMask ? 'Yes' : 'No'}</p>
              <p>Trust Wallet detected: {window.ethereum?.isTrust ? 'Yes' : 'No'}</p>
              <p>Last used wallet: {localStorage.getItem('last_used_wallet') || 'None'}</p>
              <p>Available wallets: {JSON.stringify(availableWallets)}</p>
            </div>
          </div>
        )}

        {/* Multiple wallets notice */}
        {window.ethereum?.isMetaMask && window.ethereum?.isTrust && (
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 mb-4">
            <div className="flex items-start space-x-2">
              <AlertCircle className="w-4 h-4 text-blue-600 mt-0.5 flex-shrink-0" />
              <div className="text-sm text-blue-800">
                <p className="font-medium">Multiple Wallets Available</p>
                <p className="text-blue-700">Both MetaMask and Trust Wallet are detected. You can switch between them freely.</p>
                <p className="text-blue-600 text-xs mt-1">
                  Last used: {localStorage.getItem('last_used_wallet') === 'trustwallet' ? 'Trust Wallet' : 'MetaMask'}
                </p>
              </div>
            </div>
          </div>
        )}

        {/* MetaMask Button */}
        {availableWallets.metamask && (
          <button
            onClick={() => handleConnect('metamask')}
            disabled={isConnecting}
            className={`w-full inline-flex items-center justify-center px-6 py-3 border border-transparent text-sm font-medium rounded-lg text-white bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-orange-500 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 shadow-lg hover:shadow-xl transform hover:scale-105 disabled:transform-none ${
              localStorage.getItem('last_used_wallet') === 'metamask' ? 'ring-2 ring-orange-400 ring-offset-2' : ''
            }`}
          >
            {isConnecting ? (
              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
            ) : (
              <Shield className="w-4 h-4 mr-2" />
            )}
            {isConnecting ? 'Connecting...' : 'MetaMask'}
            {localStorage.getItem('last_used_wallet') === 'metamask' && (
              <span className="ml-2 text-xs bg-orange-400 px-2 py-1 rounded-full">Last Used</span>
            )}
          </button>
        )}
        
        {/* Trust Wallet Button */}
        {availableWallets.trustwallet && (
          <button
            onClick={() => handleConnect('trustwallet')}
            disabled={isConnecting}
            className={`w-full inline-flex items-center justify-center px-6 py-3 border border-transparent text-sm font-medium rounded-lg text-white bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 shadow-lg hover:shadow-xl transform hover:scale-105 disabled:transform-none ${
              localStorage.getItem('last_used_wallet') === 'trustwallet' ? 'ring-2 ring-blue-400 ring-offset-2' : ''
            }`}
          >
            {isConnecting ? (
              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
            ) : (
              <Zap className="w-4 h-4 mr-2" />
            )}
            {isConnecting ? 'Connecting...' : 'Trust Wallet'}
            {localStorage.getItem('last_used_wallet') === 'trustwallet' && (
              <span className="ml-2 text-xs bg-blue-400 px-2 py-1 rounded-full">Last Used</span>
            )}
          </button>
        )}

        {/* Coinbase Wallet Button */}
        {availableWallets.coinbase && (
          <button
            onClick={() => handleConnect('metamask')} // Use same handler for now
            disabled={isConnecting}
            className="w-full inline-flex items-center justify-center px-6 py-3 border border-transparent text-sm font-medium rounded-lg text-white bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 shadow-lg hover:shadow-xl transform hover:scale-105 disabled:transform-none"
          >
            {isConnecting ? (
              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
            ) : (
              <Wallet className="w-4 h-4 mr-2" />
            )}
            {isConnecting ? 'Connecting...' : 'Coinbase Wallet'}
          </button>
        )}

        {/* Brave Wallet Button */}
        {availableWallets.brave && (
          <button
            onClick={() => handleConnect('metamask')} // Use same handler for now
            disabled={isConnecting}
            className="w-full inline-flex items-center justify-center px-6 py-3 border border-transparent text-sm font-medium rounded-lg text-white bg-gradient-to-r from-orange-400 to-orange-500 hover:from-orange-500 hover:to-orange-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-orange-500 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 shadow-lg hover:shadow-xl transform hover:scale-105 disabled:transform-none"
          >
            {isConnecting ? (
              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
            ) : (
              <Shield className="w-4 h-4 mr-2" />
            )}
            {isConnecting ? 'Connecting...' : 'Brave Wallet'}
          </button>
        )}
        
        <button
          onClick={() => setShowWalletOptions(false)}
          disabled={isConnecting}
          className="w-full inline-flex items-center justify-center px-6 py-2 border border-gray-300 text-sm font-medium rounded-lg text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gray-500 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 shadow-sm hover:shadow-md"
        >
          Cancel
        </button>
      </div>
    );
  }

  return (
    <button
      onClick={() => setShowWalletOptions(true)}
      disabled={isConnecting}
      className="inline-flex items-center px-6 py-3 border border-transparent text-sm font-medium rounded-lg text-white bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 shadow-lg hover:shadow-xl transform hover:scale-105 disabled:transform-none"
    >
      {isConnecting ? (
        <Loader2 className="w-4 h-4 mr-2 animate-spin" />
      ) : (
        <Wallet className="w-4 h-4 mr-2" />
      )}
      {isConnecting ? 'Connecting...' : 'Connect Wallet'}
    </button>
  );
};
