import React, { useState, useEffect, useRef } from 'react';
import { History, ArrowUpRight, ArrowDownLeft, Clock, CheckCircle, AlertCircle, ExternalLink, Filter, Download } from 'lucide-react';
import { useAccount, useBlockNumber, useTransactionReceipt } from 'wagmi';
import { formatEther, formatUnits } from 'viem';
import { API_CONFIG, getEtherscanV2ApiUrl } from '../config/api';
import { TransactionStorageService } from '../services/transactionStorage';
import { Transaction } from '../types/transaction';

interface TransactionHistoryProps {
  onNotification: (type: 'success' | 'error' | 'info', message: string) => void;
}

export const TransactionHistory: React.FC<TransactionHistoryProps> = ({ onNotification }) => {
  const { address } = useAccount();
  const { data: blockNumber } = useBlockNumber();
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<'all' | 'incoming' | 'outgoing' | 'contract'>('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [forceRefresh, setForceRefresh] = useState(false);
  const [prices, setPrices] = useState<{ eth: number; usdc: number }>({ eth: 0, usdc: 0 });
  const [pricesLoading, setPricesLoading] = useState(true);
  const [filteredCount, setFilteredCount] = useState(0);
  const notificationShownRef = useRef<{ [key: string]: boolean }>({});

  // Fetch current prices for ETH and USDC
  useEffect(() => {
    const fetchPrices = async () => {
      try {
        setPricesLoading(true);
        console.log('Fetching current prices...');
        
        // Fetch ETH price from CoinGecko
        const ethResponse = await fetch('https://api.coingecko.com/api/v3/simple/price?ids=ethereum&vs_currencies=usd');
        const ethData = await ethResponse.json();
        const ethPrice = ethData.ethereum?.usd || 0;
        
        // USDC is pegged to USD, but let's fetch it anyway for consistency
        const usdcResponse = await fetch('https://api.coingecko.com/api/v3/simple/price?ids=usd-coin&vs_currencies=usd');
        const usdcData = await usdcResponse.json();
        const usdcPrice = usdcData['usd-coin']?.usd || 1;
        
        setPrices({ eth: ethPrice, usdc: usdcPrice });
        console.log('Current prices:', { eth: ethPrice, usdc: usdcPrice });
        
      } catch (error) {
        console.error('Error fetching prices:', error);
        // Set fallback prices
        setPrices({ eth: 3000, usdc: 1 });
      } finally {
        setPricesLoading(false);
      }
    };

    fetchPrices();
  }, []);

  // Fetch transaction history
  useEffect(() => {
    if (!address) return;
    
    // Reset notification flags when address changes
    notificationShownRef.current = {};

    const fetchTransactions = async () => {
      setLoading(true);
      
      // Validate address format
      if (!address || address.length !== 42 || !address.startsWith('0x')) {
        onNotification('error', 'Invalid wallet address format');
        setLoading(false);
        return;
      }

      console.log('Fetching transactions for address:', address);
      
      // Clear any existing sample data cache if we have a real API key
      if (API_CONFIG.ETHERSCAN_API_KEY !== 'YourApiKeyToken' && address) {
        const cachedData = TransactionStorageService.loadTransactions(address);
        if (cachedData && cachedData.length > 0) {
          // Check if cached data looks like sample data (has mock addresses)
          const isSampleData = cachedData.some(tx => 
            tx.from === '0x742d35Cc6634C0532925a3b8D4C9db96C4b4d8b6' ||
            tx.to === '0x742d35Cc6634C0532925a3b8D4C9db96C4b4d8b6'
          );
          if (isSampleData) {
            TransactionStorageService.clearTransactions();
            console.log('Cleared sample data cache');
          }
        }
      }
      
      // First, try to load from cache (unless force refresh)
      if (!forceRefresh && address) {
        const cachedTransactions = TransactionStorageService.loadTransactions(address);
        if (cachedTransactions && cachedTransactions.length > 0) {
          // Check if cached data has the correct structure (with proper type field)
          const hasCorrectStructure = cachedTransactions.every(tx => 
            tx.type && typeof tx.type === 'string' && 
            ['incoming', 'outgoing', 'contract'].includes(tx.type)
          );
          
          if (hasCorrectStructure) {
            console.log('Using cached transactions with correct structure');
            setTransactions(cachedTransactions);
            setLoading(false);
            return;
          } else {
            console.log('Cached transactions have incorrect structure, clearing cache');
            TransactionStorageService.clearTransactions();
            // Continue to fetch fresh data
          }
        }
      }

      try {
        // Use Etherscan V2 API for transactions with built-in timestamps
        console.log('Fetching transactions from Etherscan V2 API for address:', address);
        
        // Show notification only once per fetch
        const notificationKey = `fetching-${address}`;
        if (!notificationShownRef.current[notificationKey]) {
          onNotification('info', 'Fetching transactions with built-in timestamps...');
          notificationShownRef.current[notificationKey] = true;
        }
        
        // Get both ETH and ERC-20 token transactions using Etherscan V2 API
        const [ethResponse, tokenResponse] = await Promise.all([
          // ETH transactions
          fetch(getEtherscanV2ApiUrl({
            module: 'account',
            action: 'txlist',
            address: address,
            startblock: '0',
            endblock: '99999999',
            page: '1',
            offset: '50',
            sort: 'desc',
            apikey: API_CONFIG.ETHERSCAN_API_KEY
          })),
          // ERC-20 token transfers
          fetch(getEtherscanV2ApiUrl({
            module: 'account',
            action: 'tokentx',
            address: address,
            startblock: '0',
            endblock: '99999999',
            page: '1',
            offset: '50',
            sort: 'desc',
            apikey: API_CONFIG.ETHERSCAN_API_KEY
          }))
        ]);
        
        if (!ethResponse.ok || !tokenResponse.ok) {
          throw new Error(`Etherscan V2 API request failed: ${ethResponse.status} ${tokenResponse.statusText}`);
        }

        const [ethData, tokenData] = await Promise.all([
          ethResponse.json(),
          tokenResponse.json()
        ]);

        console.log('Etherscan V2 ETH API response:', ethData);
        console.log('Etherscan V2 Token API response:', tokenData);

        if (ethData.status !== '1') {
          throw new Error(`Etherscan V2 ETH API error: ${ethData.message || 'Unknown error'}`);
        }

        if (tokenData.status !== '1') {
          throw new Error(`Etherscan V2 Token API error: ${tokenData.message || 'Unknown error'}`);
        }

        const ethTransactions = ethData.result || [];
        const tokenTransactions = tokenData.result || [];
        
        // Combine and deduplicate transactions, but only include transactions that actually involve the user's address
        const allTransactions = [...ethTransactions, ...tokenTransactions];
        const transactionMap = new Map();
        const userAddrLower = address.toLowerCase();
        
        // Store filtered count for debug panel
        setFilteredCount(allTransactions.length);
        
        console.log('🔍 Filtering transactions for address:', address);
        console.log('📊 Raw transaction counts - ETH:', ethTransactions.length, 'Tokens:', tokenTransactions.length);
        
        allTransactions.forEach((tx: any) => {
          if (tx.hash && !transactionMap.has(tx.hash)) {
            const fromLower = tx.from?.toLowerCase() || '';
            const toLower = tx.to?.toLowerCase() || '';
            
            // Only include transactions where the user's address is actually involved
            if (fromLower === userAddrLower || toLower === userAddrLower) {
              // Additional validation: Check for obvious scam indicators
              const value = tx.value || '0';
              const valueNum = parseFloat(value);
              
              // Filter out transactions with suspiciously large values (likely scams)
              const isSuspiciousValue = valueNum > 1e20; // More than 100 ETH equivalent
              
              // Filter out transactions with suspicious token symbols
              const tokenSymbol = tx.tokenSymbol || '';
              const suspiciousTokens = ['cbBTC', 'BRM', 'US_CIRCLE', 'claim'];
              const hasSuspiciousToken = suspiciousTokens.some(suspicious => 
                tokenSymbol.toLowerCase().includes(suspicious.toLowerCase())
              );
              
              // Filter out transactions with suspicious comments/descriptions
              const comment = tx.comment || '';
              const suspiciousComments = ['claim', 'telegram', 't.me', 'free', 'airdrop'];
              const hasSuspiciousComment = suspiciousComments.some(suspicious => 
                comment.toLowerCase().includes(suspicious.toLowerCase())
              );
              
              if (!isSuspiciousValue && !hasSuspiciousToken && !hasSuspiciousComment) {
                console.log('✅ Valid transaction:', {
                  hash: tx.hash.slice(0, 10) + '...',
                  from: fromLower === userAddrLower ? 'USER (sender)' : fromLower.slice(0, 10) + '...',
                  to: toLower === userAddrLower ? 'USER (receiver)' : toLower.slice(0, 10) + '...',
                  value: value,
                  tokenSymbol: tokenSymbol,
                  isUserSender: fromLower === userAddrLower,
                  isUserReceiver: toLower === userAddrLower
                });
                transactionMap.set(tx.hash, tx);
              } else {
                console.log('❌ Filtered out suspicious transaction:', {
                  hash: tx.hash.slice(0, 10) + '...',
                  reason: isSuspiciousValue ? 'Suspicious value' : 
                          hasSuspiciousToken ? 'Suspicious token' : 
                          hasSuspiciousComment ? 'Suspicious comment' : 'Unknown',
                  value: value,
                  tokenSymbol: tokenSymbol,
                  comment: comment
                });
              }
            } else {
              console.log('❌ Transaction not involving user address:', {
                hash: tx.hash.slice(0, 10) + '...',
                from: fromLower.slice(0, 10) + '...',
                to: toLower.slice(0, 10) + '...',
                userAddress: userAddrLower.slice(0, 10) + '...'
              });
            }
          }
        });
        
        const transactions = Array.from(transactionMap.values());
        console.log(`Retrieved ${transactions.length} total transactions (${ethTransactions.length} ETH + ${tokenTransactions.length} tokens) with built-in timestamps from Etherscan V2`);

        if (transactions.length > 0) {
          // Process transactions (timestamps are built-in!)
          const formattedTransactions: Transaction[] = transactions.map((tx: any) => {
            // Handle decimal values properly
            const parseValue = (value: any) => {
              if (value === null || value === undefined) return BigInt(0);
              if (typeof value === 'string') {
                // Remove any decimal part for BigInt conversion
                const integerPart = value.split('.')[0];
                return BigInt(integerPart || '0');
              }
              if (typeof value === 'number') {
                // Convert decimal to integer by removing decimal part
                return BigInt(Math.floor(value));
              }
              return BigInt(0);
            };

            // Get timestamp from BaseScan response (built-in!)
            const timestamp = tx.timeStamp ? 
              parseInt(tx.timeStamp) * 1000 : // Convert seconds to milliseconds
              Date.now(); // Fallback to current time

            // Determine transaction type
            const determineTransactionType = (tx: any, userAddress: string): 'incoming' | 'outgoing' | 'contract' => {
              const userAddrLower = userAddress.toLowerCase();
              const fromLower = tx.from?.toLowerCase() || '';
              const toLower = tx.to?.toLowerCase() || '';
              
              console.log('Transaction type detection:', {
                userAddress: userAddrLower,
                from: fromLower,
                to: toLower,
                methodId: tx.methodId,
                hash: tx.hash
              });
              
              // If user is the sender (from address matches user address)
              if (fromLower === userAddrLower) {
                console.log(`Transaction ${tx.hash.slice(0, 10)}... detected as OUTGOING (user is sender)`);
                return 'outgoing';
              }
              
              // If user is the receiver (to address matches user address)
              if (toLower === userAddrLower) {
                console.log(`Transaction ${tx.hash.slice(0, 10)}... detected as INCOMING (user is receiver)`);
                return 'incoming';
              }
              
              // If neither, it might be a contract interaction
              console.log(`Transaction ${tx.hash.slice(0, 10)}... detected as CONTRACT (user not directly involved)`);
              return 'contract';
            };

            return {
              hash: tx.hash,
              blockNumber: BigInt(tx.blockNumber || '0'),
              from: tx.from,
              to: tx.to,
              value: parseValue(tx.value),
              gasUsed: BigInt(tx.gasUsed || '0'),
              gasPrice: BigInt(tx.gasPrice || '0'),
              status: tx.isError === '0' ? 'success' : 'failed',
              timestamp: timestamp,
              type: determineTransactionType(tx, address),
              method: getTransactionMethod(tx),
              comment: getTransactionComment(tx),
              // Store original decimal value for display
              originalValue: tx.value,
              asset: tx.tokenSymbol || 'ETH' // Use token symbol for ERC-20, default to ETH
            };
          });
          
          setTransactions(formattedTransactions);
          
          if (address) {
            TransactionStorageService.saveTransactions(address, formattedTransactions);
          }
          
          // Show success notification only once per fetch
          const successKey = `success-${address}`;
          if (!notificationShownRef.current[successKey]) {
            const filteredCount = allTransactions.length - transactions.length;
            const message = filteredCount > 0 
              ? `Loaded ${formattedTransactions.length} valid transactions (filtered out ${filteredCount} suspicious/scam transactions)`
              : `Loaded ${formattedTransactions.length} valid transactions involving your address`;
            onNotification('success', message);
            notificationShownRef.current[successKey] = true;
          }
        } else {
          // No valid transactions found - show helpful message
          const totalFiltered = allTransactions.length;
          if (totalFiltered > 0) {
            onNotification('info', `No valid transactions found. Filtered out ${totalFiltered} suspicious/scam transactions. If you have legitimate transactions, they should appear here.`);
          } else {
            onNotification('info', 'No transactions found for this wallet on Base network. Try making a transaction first!');
          }
          setTransactions([]);
        }
              } catch (error) {
          console.error('Error fetching transactions from Etherscan V2:', error);
          onNotification('error', `Failed to fetch transactions: ${error instanceof Error ? error.message : 'Unknown error'}`);
        
        // Fallback to mock data if API fails
        if (address) {
          const mockTransactions = generateMockTransactions(address);
          setTransactions(mockTransactions);
          TransactionStorageService.saveTransactions(address, mockTransactions);
        }
      } finally {
        setLoading(false);
      }
    };

    fetchTransactions();
  }, [address, forceRefresh]); // Added forceRefresh to dependency array

  const getTransactionComment = (tx: any): string => {
    if (tx.methodId === '0xa9059cbb') return 'Token Transfer';
    if (tx.methodId === '0x23b872dd') return 'Token Approval';
    if (tx.methodId === '0x') return 'ETH Transfer';
    if (tx.to === '0x') return 'Contract Creation';
    return 'Smart Contract Interaction';
  };

  const getTransactionMethod = (tx: any): string => {
    if (tx.methodId === '0xa9059cbb') return 'Transfer';
    if (tx.methodId === '0x23b872dd') return 'Approval';
    if (tx.methodId === '0x') return 'Transfer';
    if (tx.to === '0x') return 'Contract Creation';
    return 'Contract Interaction';
  };

  const generateMockTransactions = (walletAddress: string): Transaction[] => {
    const now = Date.now();
    const mockTxs: Transaction[] = [
      {
        hash: '0x1234567890abcdef1234567890abcdef1234567890abcdef1234567890abcdef',
        blockNumber: BigInt(12345678),
        from: '0x742d35Cc6634C0532925a3b8D4C9db96C4b4d8b6',
        to: walletAddress,
        value: BigInt('1000000000000000000'), // 1 ETH
        gasUsed: BigInt(21000),
        gasPrice: BigInt('20000000000'), // 20 gwei
        status: 'success',
        timestamp: now - 3600000, // 1 hour ago
        type: 'incoming',
        method: 'Transfer',
        comment: 'Received from friend'
      },
      {
        hash: '0xabcdef1234567890abcdef1234567890abcdef1234567890abcdef1234567890',
        blockNumber: BigInt(12345677),
        from: walletAddress,
        to: '0x742d35Cc6634C0532925a3b8D4C9db96C4b4d8b6',
        value: BigInt('500000000000000000'), // 0.5 ETH
        gasUsed: BigInt(21000),
        gasPrice: BigInt('25000000000'), // 25 gwei
        status: 'success',
        timestamp: now - 7200000, // 2 hours ago
        type: 'outgoing',
        method: 'Transfer',
        comment: 'Payment for services'
      },
      {
        hash: '0x9876543210fedcba9876543210fedcba9876543210fedcba9876543210fedcba',
        blockNumber: BigInt(12345676),
        from: walletAddress,
        to: '0x742d35Cc6634C0532925a3b8D4C9db96C4b4d8b6',
        value: BigInt('100000000000000000'), // 0.1 ETH
        gasUsed: BigInt(65000),
        gasPrice: BigInt('30000000000'), // 30 gwei
        status: 'success',
        timestamp: now - 86400000, // 1 day ago
        type: 'contract',
        method: 'Add Liquidity',
        comment: 'Added EURC-USDC liquidity'
      },
      {
        hash: '0xfedcba0987654321fedcba0987654321fedcba0987654321fedcba0987654321',
        blockNumber: BigInt(12345675),
        from: '0x742d35Cc6634C0532925a3b8D4C9db96C4b4d8b6',
        to: walletAddress,
        value: BigInt('2000000000000000000'), // 2 ETH
        gasUsed: BigInt(21000),
        gasPrice: BigInt('18000000000'), // 18 gwei
        status: 'success',
        timestamp: now - 172800000, // 2 days ago
        type: 'incoming',
        method: 'Transfer',
        comment: 'Refund from exchange'
      },
      {
        hash: '0x5555555555555555555555555555555555555555555555555555555555555555',
        blockNumber: BigInt(12345674),
        from: walletAddress,
        to: '0x742d35Cc6634C0532925a3b8D4C9db96C4b4d8b6',
        value: BigInt('750000000000000000'), // 0.75 ETH
        gasUsed: BigInt(45000),
        gasPrice: BigInt('22000000000'), // 22 gwei
        status: 'failed',
        timestamp: now - 259200000, // 3 days ago
        type: 'outgoing',
        method: 'Swap',
        comment: 'Failed token swap (insufficient balance)'
      }
    ];
    return mockTxs;
  };

  // FIXED: Improved date formatting with Berlin timezone and better accuracy
  const formatDate = (timestamp: number): string => {
    // Create date object and set to Berlin timezone
    const date = new Date(timestamp);
    
    // Check if timestamp is valid
    if (isNaN(timestamp)) {
      console.warn('Invalid timestamp:', timestamp);
      return 'Invalid date';
    }
    
    // Always show Berlin time for transaction timestamps
    return date.toLocaleString('de-DE', {
      timeZone: 'Europe/Berlin',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit'
    });
  };

  const formatAmount = (transaction: Transaction): { eth: string; usd: string } => {
    let ethValue = 0;
    
    // Use original decimal value if available, otherwise format the BigInt value
    if (transaction.originalValue !== undefined && transaction.originalValue !== null) {
      const value = transaction.originalValue;
      if (typeof value === 'number') {
        ethValue = value;
      } else if (typeof value === 'string') {
        const numValue = parseFloat(value);
        ethValue = isNaN(numValue) ? 0 : numValue;
      }
    } else {
      // Fallback to BigInt formatting
      try {
        ethValue = Number(transaction.value);
      } catch {
        ethValue = 0;
      }
    }
    
    // Convert to ETH if it's in wei
    if (ethValue > 1e10) { // Likely in wei
      ethValue = ethValue / 1e18;
    }
    
    const usdValue = ethValue * prices.eth;
    
    return {
      eth: ethValue.toFixed(6),
      usd: usdValue.toFixed(2)
    };
  };

  const formatGasFee = (gasUsed: bigint, gasPrice: bigint): { eth: string; usd: string } => {
    const fee = gasUsed * gasPrice;
    const feeInEth = formatEther(fee);
    const numFee = parseFloat(feeInEth);
    const usdFee = numFee * prices.eth;
    
    return {
      eth: numFee >= 0.001 ? `${numFee.toFixed(4)} ETH` : `${(numFee * 1000).toFixed(2)} mETH`,
      usd: `$${usdFee.toFixed(2)}`
    };
  };

  const formatTokenAmount = (transaction: Transaction): { token: string; usd: string } => {
    let tokenValue = 0;
    
    // Use original decimal value if available
    if (transaction.originalValue !== undefined && transaction.originalValue !== null) {
      const value = transaction.originalValue;
      if (typeof value === 'number') {
        tokenValue = value;
      } else if (typeof value === 'string') {
        const numValue = parseFloat(value);
        tokenValue = isNaN(numValue) ? 0 : numValue;
      }
    } else {
      try {
        tokenValue = Number(transaction.value);
      } catch {
        tokenValue = 0;
      }
    }
    
    // Convert to token units if it's in wei
    if (tokenValue > 1e10) { // Likely in wei
      tokenValue = tokenValue / 1e18;
    }
    
    // Estimate USD value (this is approximate for tokens)
    const usdValue = tokenValue * (transaction.asset === 'USDC' ? prices.usdc : prices.eth * 0.1); // Rough estimate for other tokens
    
    return {
      token: tokenValue.toFixed(6),
      usd: `$${usdValue.toFixed(2)}`
    };
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'success':
        return <CheckCircle className="w-4 h-4 text-green-500" />;
      case 'pending':
        return <Clock className="w-4 h-4 text-yellow-500" />;
      case 'failed':
        return <AlertCircle className="w-4 h-4 text-red-500" />;
      default:
        return <Clock className="w-4 h-4 text-gray-500" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'success':
        return 'bg-green-100 text-green-800';
      case 'pending':
        return 'bg-yellow-100 text-yellow-800';
      case 'failed':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'incoming':
        return <ArrowDownLeft className="w-4 h-4 text-green-600" />;
      case 'outgoing':
        return <ArrowUpRight className="w-4 h-4 text-red-600" />;
      case 'contract':
        return <History className="w-4 h-4 text-blue-600" />;
      default:
        return <History className="w-4 h-4 text-gray-600" />;
    }
  };

  // FIXED: Improved filtering logic with better accuracy and debugging
  const filteredTransactions = transactions
    .filter(tx => {
      // Filter by type
      const matchesFilter = filter === 'all' || tx.type === filter;
      
      // Enhanced debug logging for all transactions when filtering
      if (filter !== 'all') {
        console.log('Filtering transaction:', {
          filter,
          txType: tx.type,
          matchesFilter,
          txHash: tx.hash,
          from: tx.from,
          to: tx.to,
          userAddress: address
        });
      }
      
      // Search functionality
      const matchesSearch = searchTerm === '' || 
        tx.hash.toLowerCase().includes(searchTerm.toLowerCase()) ||
        tx.comment?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        tx.method?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        tx.from.toLowerCase().includes(searchTerm.toLowerCase()) ||
        tx.to.toLowerCase().includes(searchTerm.toLowerCase());
      
      const finalResult = matchesFilter && matchesSearch;
      
      // Log the final result for debugging
      if (filter !== 'all') {
        console.log(`Transaction ${tx.hash.slice(0, 10)}... - Type: ${tx.type}, Filter: ${filter}, Matches: ${finalResult}`);
      }
      
      return finalResult;
    })
    .sort((a, b) => {
      // Sort by timestamp in descending order (newest first)
      return b.timestamp - a.timestamp;
    });

  const exportTransactions = () => {
    const csvContent = [
      ['Date', 'Type', 'Amount', 'Gas Fee', 'Status', 'Hash', 'Comment'].join(','),
      ...filteredTransactions.map(tx => [
        new Date(tx.timestamp).toISOString(),
        tx.type,
        formatAmount(tx),
        formatGasFee(tx.gasUsed, tx.gasPrice),
        tx.status,
        tx.hash,
        tx.comment || ''
      ].join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `transactions-${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    window.URL.revokeObjectURL(url);
    
    onNotification('success', 'Transaction history exported to CSV');
  };

  // Force clear all cache and reload
  const forceClearCache = () => {
    console.log('Force clearing all cache...');
    
    // Clear TransactionStorageService cache
    TransactionStorageService.clearTransactions();
    
    // Clear all localStorage items that might contain transaction data
    const keysToRemove = [];
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (key && (key.includes('transaction') || key.includes('Transaction') || key.includes('cache'))) {
        keysToRemove.push(key);
      }
    }
    
    keysToRemove.forEach(key => {
      console.log('Removing cached item:', key);
      localStorage.removeItem(key);
    });
    
    // Clear sessionStorage as well
    sessionStorage.clear();
    
    onNotification('success', 'All cache cleared. Reloading page...');
    
    // Force page reload
    setTimeout(() => {
      window.location.reload();
    }, 1000);
  };



  if (loading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold text-gray-900">Transaction History</h2>
            <p className="text-gray-600">Loading your transaction history...</p>
          </div>
        </div>
        <div className="flex items-center justify-center h-64">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
            <p className="text-gray-600">Loading transactions...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* API Status and Price Information */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* API Status */}
        <div className="bg-green-50 border border-green-200 rounded-lg p-4">
          <div className="flex items-start space-x-3">
            <div className="flex-shrink-0">
              <CheckCircle className="w-5 h-5 text-green-600" />
            </div>
            <div className="flex-1">
              <h3 className="text-sm font-medium text-green-800">Connected to Etherscan V2 API (Enhanced)</h3>
              <p className="text-sm text-green-700 mt-1">
                Your app is now using Etherscan V2 API with built-in timestamps for faster, more accurate data.
              </p>
              <p className="text-xs text-green-600 mt-2">
                💡 <strong>No transactions showing?</strong> This means your wallet hasn't made any transactions on Base network yet. 
                Try sending some ETH or tokens to see your transaction history!
              </p>
            </div>
          </div>
        </div>

        {/* Current Prices */}
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
          <div className="flex items-start space-x-3">
            <div className="flex-shrink-0">
              <Clock className="w-5 h-5 text-blue-600" />
            </div>
            <div className="flex-1">
              <h3 className="text-sm font-medium text-blue-800">Current Prices</h3>
              {pricesLoading ? (
                <div className="flex items-center space-x-2 mt-1">
                  <div className="animate-spin rounded-full h-3 w-3 border-b-2 border-blue-600"></div>
                  <span className="text-sm text-blue-700">Loading prices...</span>
                </div>
              ) : (
                <div className="space-y-1 mt-1">
                  <p className="text-sm text-blue-700">
                    <span className="font-medium">ETH:</span> ${prices.eth.toFixed(2)}
                  </p>
                  <p className="text-sm text-blue-700">
                    <span className="font-medium">USDC:</span> ${prices.usdc.toFixed(2)}
                  </p>
                </div>
              )}
              <p className="text-xs text-blue-600 mt-2">
                💰 All transaction values and gas fees are displayed in USD equivalents
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Storage Info */}
      <div className="bg-gray-50 rounded-lg p-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="w-2 h-2 bg-green-500 rounded-full"></div>
            <div>
              <p className="text-sm font-medium text-gray-900">Data Storage</p>
              <p className="text-xs text-gray-600">
                {TransactionStorageService.hasFreshData(address || '') 
                  ? 'Using cached data from browser storage' 
                  : 'Data will be cached locally for faster loading'}
              </p>
            </div>
          </div>
          <div className="flex items-center space-x-2">
            <button
              onClick={() => {
                TransactionStorageService.clearTransactions();
                onNotification('success', 'Cached data cleared');
                // Reload transactions
                window.location.reload();
              }}
              className="text-xs text-gray-500 hover:text-gray-700 transition-colors"
            >
              Clear Cache
            </button>
            <span className="text-xs text-gray-400">•</span>
            <span className="text-xs text-gray-500">
              {(() => {
                const info = TransactionStorageService.getStorageInfo();
                return info.lastUpdated ? `Last updated: ${info.lastUpdated}` : 'No cached data';
              })()}
            </span>
          </div>
        </div>
      </div>

      {/* Page Header */}
      <div className="flex items-center justify-between">
        <div>
          <div className="flex items-center space-x-3">
            <h2 className="text-2xl font-bold text-gray-900">Transaction History</h2>
            {loading && (
              <div className="flex items-center space-x-2">
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-600"></div>
                <span className="text-sm text-blue-600 font-medium">Preparing...</span>
              </div>
            )}
          </div>
          <p className="text-gray-600">View your wallet's transaction history on Base network</p>
        </div>
        <div className="flex items-center space-x-3">
          <button
            onClick={exportTransactions}
            className="bg-green-500 text-white px-4 py-2 rounded-lg hover:bg-green-600 transition-colors flex items-center space-x-2"
          >
            <Download className="w-4 h-4" />
            <span>Export CSV</span>
          </button>
        </div>
      </div>



      {/* Debug Info - Enhanced for transaction filtering */}
      <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
        <div className="flex items-start space-x-3">
          <div className="flex-shrink-0">
            <AlertCircle className="w-5 h-5 text-yellow-600" />
          </div>
          <div className="flex-1">
            <h3 className="text-sm font-medium text-yellow-800">Transaction Filtering Debug</h3>
            <p className="text-sm text-yellow-700 mt-1">
              Current filter: <strong>{filter}</strong> | 
              Total transactions: <strong>{transactions.length}</strong> | 
              Filtered: <strong>{filteredTransactions.length}</strong>
            </p>
            <p className="text-xs text-yellow-600 mt-2">
              Transaction types: Incoming: {transactions.filter(tx => tx.type === 'incoming').length}, 
              Outgoing: {transactions.filter(tx => tx.type === 'outgoing').length}, 
              Contract: {transactions.filter(tx => tx.type === 'contract').length}
            </p>
            <p className="text-xs text-yellow-600 mt-2">
              <strong>Your address:</strong> {address}
            </p>
            <p className="text-xs text-yellow-600 mt-2">
              <strong>Filtering:</strong> Scam detection enabled (filters suspicious values, tokens, and comments)
            </p>
            <p className="text-xs text-yellow-600 mt-2">
              <strong>Valid transactions:</strong> {transactions.length} | <strong>Filtered out:</strong> {filteredCount - transactions.length}
            </p>
            <p className="text-xs text-yellow-600 mt-2">
              <strong>First 3 valid transactions:</strong>
              {transactions.slice(0, 3).map((tx, index) => (
                <div key={index} className="ml-2 mt-1">
                  {index + 1}: {tx.type} | From: {tx.from?.slice(0, 10)}... | To: {tx.to?.slice(0, 10)}... | 
                  {tx.from?.toLowerCase() === address?.toLowerCase() ? ' ✅ SENDER' : ''}
                  {tx.to?.toLowerCase() === address?.toLowerCase() ? ' ✅ RECEIVER' : ''}
                </div>
              ))}
            </p>
            <p className="text-xs text-yellow-600">
              Check browser console for detailed transaction type detection logs.
            </p>
          </div>
        </div>
      </div>

      {/* Filters and Search */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
        <div className="flex flex-col sm:flex-row gap-4">
          {/* Filter Buttons */}
          <div className="flex space-x-2">
            {[
              { key: 'all', label: 'All', count: transactions.length },
              { key: 'incoming', label: 'Incoming', count: transactions.filter(tx => tx.type === 'incoming').length },
              { key: 'outgoing', label: 'Outgoing', count: transactions.filter(tx => tx.type === 'outgoing').length },
              { key: 'contract', label: 'Contract', count: transactions.filter(tx => tx.type === 'contract').length },
            ].map((filterOption) => (
              <button
                key={filterOption.key}
                onClick={() => {
                  console.log('Setting filter to:', filterOption.key);
                  setFilter(filterOption.key as any);
                }}
                className={`px-3 py-1 rounded-lg text-sm font-medium transition-colors ${
                  filter === filterOption.key
                    ? 'bg-blue-500 text-white'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                {filterOption.label} ({filterOption.count})
              </button>
            ))}
          </div>

          {/* Search */}
          <div className="flex-1">
            <input
              type="text"
              placeholder="Search transactions..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            />
          </div>
        </div>
      </div>

      {/* Transaction List */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200">
        <div className="px-6 py-4 border-b border-gray-200">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-medium text-gray-900">
              Recent Transactions ({filteredTransactions.length})
            </h3>
            {filteredTransactions.length > 0 && !pricesLoading && (
              <div className="text-sm text-gray-600">
                <span className="font-medium">Total Value:</span> $
                {filteredTransactions.reduce((total, tx) => {
                  if (tx.asset === 'ETH') {
                    return total + parseFloat(formatAmount(tx).usd);
                  } else {
                    return total + parseFloat(formatTokenAmount(tx).usd.replace('$', ''));
                  }
                }, 0).toFixed(2)}
              </div>
            )}
          </div>
        </div>
        <div className="divide-y divide-gray-200">
          {loading ? (
            // Loading state
            <div className="px-6 py-12 text-center">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
              <p className="text-gray-600 font-medium">Loading transactions...</p>
              <p className="text-sm text-gray-500 mt-2">Fetching data from blockchain</p>
              <div className="mt-4 space-y-2">
                <div className="flex items-center justify-center space-x-2">
                  <div className="animate-pulse bg-gray-200 h-4 w-4 rounded"></div>
                  <span className="text-xs text-gray-500">Processing transaction timestamps</span>
                </div>
                <div className="flex items-center justify-center space-x-2">
                  <div className="animate-pulse bg-gray-200 h-4 w-4 rounded"></div>
                  <span className="text-xs text-gray-500">Validating transaction types</span>
                </div>
                <div className="flex items-center justify-center space-x-2">
                  <div className="animate-pulse bg-gray-200 h-4 w-4 rounded"></div>
                  <span className="text-xs text-gray-500">Preparing data for display</span>
                </div>
              </div>
            </div>
          ) : filteredTransactions.length === 0 ? (
            <div className="px-6 py-12 text-center">
              <History className="w-12 h-12 text-gray-400 mx-auto mb-4" />
              <p className="text-gray-500">No transactions found</p>
              {transactions.length === 0 && (
                <p className="text-sm text-gray-400 mt-2">This wallet has no transaction history on Base network</p>
              )}
            </div>
          ) : (
                          filteredTransactions.map((tx, index) => (
              <div key={`${tx.hash}-${index}`} className="px-6 py-4 hover:bg-gray-50 transition-colors">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <div className="p-2 bg-gray-100 rounded-lg">
                      {getTypeIcon(tx.type)}
                    </div>
                    <div>
                      <div className="flex items-center space-x-2">
                        <p className="font-medium text-gray-900">
                          {tx.method || 'Transaction'}
                        </p>
                        {getStatusIcon(tx.status)}
                        <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(tx.status)}`}>
                          {tx.status}
                        </span>
                      </div>
                      <p className="text-sm text-gray-600">{tx.comment}</p>
                      <p className="text-xs text-gray-500">
                        {formatDate(tx.timestamp)}
                        <span className="text-gray-400 ml-2">(Raw: {tx.timestamp})</span>
                      </p>
                    </div>
                  </div>
                  
                  <div className="text-right">
                    <div className="flex items-center space-x-4">
                      <div className="text-right">
                        {/* Transaction Amount */}
                        {tx.asset === 'ETH' ? (
                          <div>
                            <p className={`font-medium ${tx.type === 'incoming' ? 'text-green-600' : 'text-red-600'}`}>
                              {tx.type === 'incoming' ? '+' : '-'}{formatAmount(tx).eth} ETH
                            </p>
                            <p className="text-sm text-gray-600">
                              ${formatAmount(tx).usd}
                            </p>
                          </div>
                        ) : (
                          <div>
                            <p className={`font-medium ${tx.type === 'incoming' ? 'text-green-600' : 'text-red-600'}`}>
                              {tx.type === 'incoming' ? '+' : '-'}{formatTokenAmount(tx).token} {tx.asset}
                            </p>
                            <p className="text-sm text-gray-600">
                              {formatTokenAmount(tx).usd}
                            </p>
                          </div>
                        )}
                        
                        {/* Gas Fee */}
                        <div className="mt-1">
                          <p className="text-xs text-gray-500">
                            Gas: {formatGasFee(tx.gasUsed, tx.gasPrice).eth}
                          </p>
                          <p className="text-xs text-gray-500">
                            {formatGasFee(tx.gasUsed, tx.gasPrice).usd}
                          </p>
                        </div>
                        
                        {/* Total Cost (for outgoing transactions) */}
                        {tx.type === 'outgoing' && tx.asset === 'ETH' && (
                          <div className="mt-1">
                            <p className="text-xs text-red-500 font-medium">
                              Total: ${(parseFloat(formatAmount(tx).usd) + parseFloat(formatGasFee(tx.gasUsed, tx.gasPrice).usd.replace('$', ''))).toFixed(2)}
                            </p>
                          </div>
                        )}
                      </div>
                      <button
                        onClick={() => {
                          window.open(`https://basescan.org/tx/${tx.hash}`, '_blank');
                          onNotification('info', 'Opening transaction on BaseScan');
                        }}
                        className="text-gray-400 hover:text-gray-600 transition-colors"
                      >
                        <ExternalLink className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
                
                {/* Transaction Hash */}
                <div className="mt-2 text-xs text-gray-500 font-mono">
                  {tx.hash.slice(0, 10)}...{tx.hash.slice(-8)}
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};
