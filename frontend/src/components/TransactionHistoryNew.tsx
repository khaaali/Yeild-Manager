import React, { useState, useEffect, useRef } from 'react';
import { History, ArrowUpRight, ArrowDownLeft, Clock, CheckCircle, AlertCircle, ExternalLink, Filter, Download, DollarSign, Zap, Search } from 'lucide-react';
import { useAccount } from 'wagmi';
import { formatEther } from 'viem';
import { API_CONFIG, getEtherscanV2ApiUrl } from '../config/api';

interface TransactionData {
  hash: string;
  blockNumber: string;
  from: string;
  to: string;
  value: string;
  gasUsed: string;
  gasPrice: string;
  timeStamp: string;
  isError: string;
  methodId?: string;
  tokenSymbol?: string;
  tokenName?: string;
  tokenDecimal?: string;
  contractAddress?: string;
  input?: string;
  functionName?: string;
  traceId?: string;
  txreceipt_status?: string;
}

interface TokenTransfer {
  hash: string;
  blockNumber: string;
  from: string;
  to: string;
  value: string;
  timeStamp: string;
  tokenSymbol: string;
  tokenName: string;
  tokenDecimal: string;
  contractAddress: string;
  gasUsed: string;
  gasPrice: string;
  isError: string;
}

interface ContractInteraction {
  hash: string;
  blockNumber: string;
  from: string;
  to: string;
  value: string;
  gasUsed: string;
  gasPrice: string;
  timeStamp: string;
  isError: string;
  input: string;
  functionName?: string;
  methodId?: string;
}

interface ProcessedTransaction {
  hash: string;
  blockNumber: number;
  from: string;
  to: string;
  value: number;
  valueFormatted: string;
  valueUSD: number;
  gasUsed: number;
  gasPrice: number;
  gasCostETH: number;
  gasCostUSD: number;
  totalCostUSD: number;
  timestamp: number;
  status: 'success' | 'failed';
  type: 'incoming' | 'outgoing' | 'contract';
  asset: string;
  method: string;
  isLegitimate: boolean;
  // Enhanced fields for token transfers and contract interactions
  isTokenTransfer: boolean;
  isContractInteraction: boolean;
  tokenSymbol?: string;
  tokenName?: string;
  tokenDecimals?: number;
  contractAddress?: string;
  functionName?: string;
  inputData?: string;
  tokenAmount?: number;
  tokenAmountFormatted?: string;
}

interface TransactionHistoryNewProps {
  onNotification: (type: 'success' | 'error' | 'info', message: string) => void;
}

export const TransactionHistoryNew: React.FC<TransactionHistoryNewProps> = ({ onNotification }) => {
  const { address } = useAccount();
  const [transactions, setTransactions] = useState<ProcessedTransaction[]>([]);
  const [filteredOutTransactions, setFilteredOutTransactions] = useState<ProcessedTransaction[]>([]);
  const [loading, setLoading] = useState(false);
  const [filter, setFilter] = useState<'all' | 'incoming' | 'outgoing' | 'contract' | 'token' | 'contract-interaction' | 'transfer' | 'defi' | 'yield' | 'approval' | 'filtered-out'>('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [searchType, setSearchType] = useState<'all' | 'hash' | 'address' | 'method' | 'amount' | 'token'>('all');
  const [sortBy, setSortBy] = useState<'date' | 'amount' | 'gas' | 'method' | 'type' | 'status'>('date');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');
  const [ethPrice, setEthPrice] = useState(3000); // Default ETH price
  const [gasPrice, setGasPrice] = useState<{
    gwei: number | null;
    usd: number | null;
  }>({
    gwei: null,
    usd: null
  }); // Current gas prices
  const [lastUpdated, setLastUpdated] = useState<Date>(new Date()); // Last update time
  const [isRefreshingGas, setIsRefreshingGas] = useState(false); // Gas price refresh loading state
  const searchInputRef = useRef<HTMLInputElement>(null);
  const [stats, setStats] = useState({
    total: 0,
    filtered: 0,
    incoming: 0,
    outgoing: 0,
    contracts: 0
  });

  // Helper functions - defined at the top to avoid initialization issues
  const getFunctionCategory = (methodName: string): string => {
    if (!methodName) return 'Contract Call';
    
    // Use exact method name matching for consistency
    switch (methodName) {
      // Yield Farming
      case 'Deposit':
      case 'Withdraw':
      case 'Stake':
        return 'Yield Farming';
      
      // DeFi
      case 'SwapExactTokensForTokens':
      case 'SwapExactETHForTokens':
      case 'SwapExactTokensForETH':
      case 'SwapTokensForExactTokens':
      case 'SwapTokensForExactETH':
      case 'AddLiquidity':
      case 'AddLiquidityETH':
      case 'RemoveLiquidity':
      case 'RemoveLiquidityETH':
        return 'DeFi';
      
      // Transfers
      case 'Transfer':
      case 'TransferFrom':
      case 'SafeTransferFrom':
        return 'Transfer';
      
      // Approvals
      case 'Approve':
      case 'SetApprovalForAll':
        return 'Approval';
      
      // Token Management
      case 'Mint':
      case 'Burn':
      case 'BurnFrom':
        return 'Token Management';
      
      // Ownership
      case 'TransferOwnership':
      case 'RenounceOwnership':
        return 'Ownership';
      
      // Emergency
      case 'Pause':
      case 'Unpause':
        return 'Emergency';
      
      default:
        return 'Contract Call';
    }
  };

  const getMethodSignature = (tx: ProcessedTransaction): string => {
    if (tx.inputData && tx.inputData !== '0x' && tx.inputData.length >= 10) {
      const methodId = tx.inputData.slice(0, 10);
      return methodId;
    }
    return '0x';
  };

  // Get transaction counts for consistent filtering
  const getTransactionCounts = () => {
    const counts = {
      all: transactions.length,
      incoming: transactions.filter(tx => tx.type === 'incoming').length,
      outgoing: transactions.filter(tx => tx.type === 'outgoing').length,
      contract: transactions.filter(tx => tx.type === 'contract').length,
      token: transactions.filter(tx => tx.isTokenTransfer).length,
      contractInteraction: transactions.filter(tx => tx.isContractInteraction).length,
      transfer: transactions.filter(tx => getFunctionCategory(tx.method) === 'Transfer').length,
      defi: transactions.filter(tx => getFunctionCategory(tx.method) === 'DeFi').length,
      yield: transactions.filter(tx => getFunctionCategory(tx.method) === 'Yield Farming').length,
      approval: transactions.filter(tx => getFunctionCategory(tx.method) === 'Approval').length
    };
    return counts;
  };

  // Fetch ETH price and gas price
  useEffect(() => {
    const fetchPrices = async () => {
      try {
        // Fetch ETH price from CoinGecko
        console.log('🔍 Attempting to fetch ETH price from CoinGecko...');
        let ethPrice = 3000; // Default fallback price
        
        const ethResponse = await fetch('https://api.coingecko.com/api/v3/simple/price?ids=ethereum&vs_currencies=usd', {
          headers: {
            'Accept': 'application/json',
          }
        });
        
        if (ethResponse.ok) {
          const ethData = await ethResponse.json();
          ethPrice = ethData.ethereum?.usd || 3000;
          console.log('💰 ETH Price from CoinGecko:', ethPrice);
        } else {
          console.warn('⚠️ CoinGecko failed, using fallback price');
        }
        
        setEthPrice(ethPrice);
        
        // Try to fetch gas price from Alchemy for Base network
        console.log('🔍 Attempting to fetch gas prices from Alchemy for Base network...');
        const gasResponse = await fetch(`${API_CONFIG.ALCHEMY_API_URL}/${API_CONFIG.ALCHEMY_API_KEY}`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            jsonrpc: '2.0',
            id: 1,
            method: 'eth_gasPrice',
            params: []
          })
        });
        
        console.log('🔍 Gas API Response Status:', gasResponse.status, gasResponse.statusText);
        
        if (gasResponse.ok) {
          const gasData = await gasResponse.json();
          console.log('📊 Raw Alchemy Gas API Response:', gasData);
          
          if (gasData.result) {
            console.log('✅ Alchemy Gas API Success - Raw Result:', gasData.result);
            
            // Alchemy returns gas price in hex format, convert to decimal
            const gasPriceHex = gasData.result;
            const gasPriceWei = parseInt(gasPriceHex, 16);
            const gasPriceGwei = gasPriceWei / 1e9; // Convert from Wei to Gwei
            
            console.log('⛽ Alchemy Gas Price Conversion:', {
              hex: gasPriceHex,
              wei: gasPriceWei,
              gwei: gasPriceGwei
            });
            
            // Use the same gas price for all tiers (Alchemy provides current gas price)
            const slowGasPrice = gasPriceGwei * 0.8; // 20% lower for slow
            const standardGasPrice = gasPriceGwei; // Current gas price for standard
            const fastGasPrice = gasPriceGwei * 1.2; // 20% higher for fast
            
            console.log('⛽ Parsed Gas Prices (Gwei):', {
              slow: slowGasPrice,
              standard: standardGasPrice,
              fast: fastGasPrice
            });
            
            // Calculate USD costs for each gas price (assuming 21,000 gas for standard transaction)
            // Convert Gwei to USD: (gwei * 1e-9) * ethPrice * gasLimit
            const slowGasUSD = (slowGasPrice * 1e-9 * ethPrice * 21000);
            const standardGasUSD = (standardGasPrice * 1e-9 * ethPrice * 21000);
            const fastGasUSD = (fastGasPrice * 1e-9 * ethPrice * 21000);
            
            console.log('💰 Calculated USD Costs:', {
              slow: slowGasUSD,
              standard: standardGasUSD,
              fast: fastGasUSD,
              ethPrice: ethPrice,
              gasLimit: 21000
            });
            
            setGasPrice({
              gwei: standardGasPrice,
              usd: standardGasUSD
            });
            setLastUpdated(new Date());
            
            console.log('✅ Gas Price State Updated:', {
              slow: { gwei: slowGasPrice, usd: slowGasUSD },
              standard: { gwei: standardGasPrice, usd: standardGasUSD },
              fast: { gwei: fastGasPrice, usd: fastGasUSD }
            });
          } else {
            console.warn('⚠️ Alchemy Gas API Error - Invalid response. Gas prices not available.');
            console.error('❌ Alchemy Gas API Error - Invalid Response:', gasData);
            
            // Set gas prices to null to show "Not Available"
            setGasPrice({
              gwei: null,
              usd: null
            });
            setLastUpdated(new Date());
            
            console.log('❌ Gas prices not available due to API error');
          }
        } else {
          console.error('❌ Gas API Request Failed:', gasResponse.status, gasResponse.statusText);
          
          // Set gas prices to null to show "Not Available"
          setGasPrice({
            gwei: null,
            usd: null
          });
          setLastUpdated(new Date());
        }
      } catch (error) {
        console.warn('Failed to fetch prices, gas prices not available:', error);
        setEthPrice(3000);
        setGasPrice({ 
          gwei: null, 
          usd: null 
        });
      }
    };
    fetchPrices();
  }, []);

  // Global keyboard shortcut for search
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.ctrlKey && e.key === 'f') {
        e.preventDefault();
        searchInputRef.current?.focus();
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, []);

  // Validate if transaction is legitimate
  const isLegitimateTransaction = (tx: TransactionData, userAddress: string): boolean => {
    const userAddr = userAddress.toLowerCase();
    const fromAddr = tx.from?.toLowerCase() || '';
    const toAddr = tx.to?.toLowerCase() || '';
    
    // Must involve user's address
    if (fromAddr !== userAddr && toAddr !== userAddr) {
      return false;
    }
    
    // Filter out suspicious tokens
    const suspiciousTokens = ['cbbtc', 'brm', 'us_circle', 'claim', 'free', 'airdrop', 'telegram', 't.me'];
    const tokenSymbol = (tx.tokenSymbol || '').toLowerCase();
    const tokenName = (tx.tokenName || '').toLowerCase();
    
    if (suspiciousTokens.some(suspicious => 
      tokenSymbol.includes(suspicious) || tokenName.includes(suspicious)
    )) {
      return false;
    }
    
    // Filter out unrealistic values (> $100k)
    const value = parseFloat(tx.value || '0');
    if (value > 1e20) { // > 100 ETH in wei
      return false;
    }
    
    return true;
  };

  // Determine transaction type
  const getTransactionType = (tx: TransactionData, userAddress: string): 'incoming' | 'outgoing' | 'contract' => {
    const userAddr = userAddress.toLowerCase();
    const fromAddr = tx.from?.toLowerCase() || '';
    const toAddr = tx.to?.toLowerCase() || '';
    
    if (fromAddr === userAddr && toAddr === userAddr) {
      return 'contract'; // Self transaction
    } else if (fromAddr === userAddr) {
      return 'outgoing';
    } else if (toAddr === userAddr) {
      return 'incoming';
    } else {
      return 'contract';
    }
  };

  // Get transaction method with enhanced function detection
  const getTransactionMethod = (tx: TransactionData): string => {
    // Common function signatures
    const functionSignatures: { [key: string]: string } = {
      // ERC-20 functions
      '0xa9059cbb': 'Transfer',
      '0x23b872dd': 'TransferFrom',
      '0x095ea7b3': 'Approve',
      '0x40c10f19': 'Mint',
      '0x42966c68': 'Burn',
      '0x8f283970': 'TransferOwnership',
      '0xf2fde38b': 'TransferOwnership',
      '0x715018a6': 'RenounceOwnership',
      '0x8456cb59': 'Pause',
      '0x3f4ba83a': 'Unpause',
      '0xdd62ed3e': 'Approve',
      '0x70a08231': 'BalanceOf',
      '0x18160ddd': 'TotalSupply',
      '0x95d89b41': 'Symbol',
      '0x06fdde03': 'Name',
      '0x313ce567': 'Decimals',
      '0x8da5cb5b': 'Owner',
      '0x5c975abb': 'Paused',
      '0x01ffc9a7': 'SupportsInterface',
      '0x4e71e0c8': 'RenounceOwnership',
      '0x1627540c': 'Transfer',
      '0x379607f5': 'Mint',
      '0x79cc6790': 'BurnFrom',
      '0x9dc29fac': 'Burn',
      '0xa457c2d7': 'DecreaseAllowance',
      '0xb88d4fde': 'SafeTransferFrom',
      '0xbe4b1772': 'Transfer',
      '0xc47f0027': 'Mint',
      '0xd505accf': 'Permit',
      '0xd9d61655': 'Mint',
      '0xe985e9c5': 'IsApprovedForAll',
      '0xf242432a': 'SafeTransferFrom',
      '0xf5298aca': 'Mint',
      '0xf7b188a5': 'Pause',
      '0xfe575a87': 'Burn',
      
      // DeFi specific functions
      '0x38ed1739': 'SwapExactTokensForTokens',
      '0x7ff36ab5': 'SwapExactETHForTokens',
      '0x18cbafe5': 'SwapExactTokensForETH',
      '0x4a25d94a': 'SwapTokensForExactTokens',
      '0xfb3bdb41': 'SwapTokensForExactETH',
      '0x8803dbee': 'SwapExactTokensForTokensSupportingFeeOnTransferTokens',
      '0xb6f9de95': 'SwapExactETHForTokensSupportingFeeOnTransferTokens',
      '0x5c11d795': 'SwapExactTokensForETHSupportingFeeOnTransferTokens',
      '0xadd0e902': 'AddLiquidity',
      '0xe8e33700': 'AddLiquidityETH',
      '0xbaa2abde': 'RemoveLiquidity',
      '0x02751cec': 'RemoveLiquidityETH',
      '0x2195995c': 'RemoveLiquidityWithPermit',
      '0xded9382a': 'RemoveLiquidityETHWithPermit',
      '0x5c658165': 'SwapExactTokensForTokens',
      
      // Yield farming functions
      '0x6e553f65': 'Deposit',
      '0xb6b55f25': 'Deposit',
      '0x2e1a7d4d': 'Withdraw',
      '0x3d18b912': 'Withdraw',
      '0x441a3e70': 'Withdraw',
      '0x853828b6': 'Withdraw',
      '0x9cbe5efd': 'Withdraw',
      '0xa694fc3a': 'Stake',
      '0x1f1f9b4a': 'Stake',
      '0x2f940c70': 'Stake',
      '0x3a4b66f1': 'Stake',
      '0x4de842c5': 'Stake',
      '0x5c19a95c': 'Stake',
      '0x7f8661a1': 'Stake',
      '0x8b876347': 'Stake',
      '0xc6e6f592': 'Stake',
      '0xd0e30db0': 'Stake',
      '0xd1058e59': 'Stake',
      '0xd18df53c': 'Stake',
      '0xd33219b4': 'Stake',
      '0xdb2e21bc': 'Stake',
      '0xe2bbb158': 'Stake',
      '0xe30c3978': 'Stake',
      '0xe7a050aa': 'Stake',
      '0xea598cb0': 'Stake',
      '0xed21248c': 'Stake',
      '0xfc0c546a': 'Stake',
      
      // NFT functions
      '0x6352211e': 'OwnerOf',
      '0x42842e0e': 'SafeTransferFrom',
      '0xa22cb465': 'SetApprovalForAll'
    };

    // Check if we have a method ID and look it up
    if (tx.methodId && tx.methodId !== '0x') {
      const functionName = functionSignatures[tx.methodId.toLowerCase()];
      if (functionName) {
        return functionName;
      }
    }

    // Check if we have input data to extract method ID
    if (tx.input && tx.input !== '0x' && tx.input.length >= 10) {
      const methodId = tx.input.slice(0, 10);
      const functionName = functionSignatures[methodId.toLowerCase()];
      if (functionName) {
        return functionName;
      }
    }

    // Check for specific transaction types
    if (tx.to === '0x' || tx.to === '') return 'Contract Creation';
    if (tx.input === '0x' || !tx.input || tx.input.length <= 2) return 'Transfer';
    
    return 'Contract Call';
  };

  // Process raw transaction data
  const processTransaction = (tx: TransactionData, userAddress: string): ProcessedTransaction => {
    const value = parseFloat(tx.value || '0');
    const valueInEth = value / 1e18;
    const valueUSD = valueInEth * ethPrice;
    
    const gasUsed = parseInt(tx.gasUsed || '0');
    const gasPrice = parseInt(tx.gasPrice || '0');
    const gasCostWei = gasUsed * gasPrice;
    const gasCostETH = gasCostWei / 1e18;
    const gasCostUSD = gasCostETH * ethPrice;
    
    const type = getTransactionType(tx, userAddress);
    const totalCostUSD = type === 'outgoing' ? valueUSD + gasCostUSD : valueUSD;
    
    // Determine if this is a token transfer or contract interaction
    const isTokenTransfer = !!tx.tokenSymbol && !!tx.contractAddress;
    const isContractInteraction = !!tx.input && tx.input !== '0x' && tx.input.length > 10;
    
    // Calculate token amount for token transfers
    let tokenAmount = 0;
    let tokenAmountFormatted = '';
    if (isTokenTransfer && tx.tokenDecimal) {
      const decimals = parseInt(tx.tokenDecimal);
      tokenAmount = value / Math.pow(10, decimals);
      tokenAmountFormatted = tokenAmount.toFixed(6);
    }
    
    return {
      hash: tx.hash,
      blockNumber: parseInt(tx.blockNumber || '0'),
      from: tx.from,
      to: tx.to,
      value: valueInEth,
      valueFormatted: valueInEth.toFixed(6),
      valueUSD: valueUSD,
      gasUsed: gasUsed,
      gasPrice: gasPrice,
      gasCostETH: gasCostETH,
      gasCostUSD: gasCostUSD,
      totalCostUSD: totalCostUSD,
      timestamp: parseInt(tx.timeStamp) * 1000,
      status: tx.isError === '0' ? 'success' : 'failed',
      type: type,
      asset: tx.tokenSymbol || 'ETH',
      method: getTransactionMethod(tx),
      isLegitimate: isLegitimateTransaction(tx, userAddress),
      // Enhanced fields for token transfers and contract interactions
      isTokenTransfer: isTokenTransfer,
      isContractInteraction: isContractInteraction,
      tokenSymbol: tx.tokenSymbol,
      tokenName: tx.tokenName,
      tokenDecimals: tx.tokenDecimal ? parseInt(tx.tokenDecimal) : undefined,
      contractAddress: tx.contractAddress,
      functionName: tx.functionName,
      inputData: tx.input,
      tokenAmount: tokenAmount,
      tokenAmountFormatted: tokenAmountFormatted
    };
  };

  // Fetch transactions
  const fetchTransactions = async () => {
    if (!address) return;
    
    setLoading(true);
    
    try {
      // Fetch ETH transactions, token transfers, and contract interactions
      const [ethResponse, tokenResponse, contractResponse] = await Promise.all([
        fetch(getEtherscanV2ApiUrl({
          module: 'account',
          action: 'txlist',
          address: address,
          startblock: '0',
          endblock: '99999999',
          page: '1',
          offset: '100',
          sort: 'desc',
          apikey: API_CONFIG.ETHERSCAN_API_KEY
        })),
        fetch(getEtherscanV2ApiUrl({
          module: 'account',
          action: 'tokentx',
          address: address,
          startblock: '0',
          endblock: '99999999',
          page: '1',
          offset: '100',
          sort: 'desc',
          apikey: API_CONFIG.ETHERSCAN_API_KEY
        })),
        fetch(getEtherscanV2ApiUrl({
          module: 'account',
          action: 'txlistinternal',
          address: address,
          startblock: '0',
          endblock: '99999999',
          page: '1',
          offset: '100',
          sort: 'desc',
          apikey: API_CONFIG.ETHERSCAN_API_KEY
        }))
      ]);

      if (!ethResponse.ok || !tokenResponse.ok || !contractResponse.ok) {
        throw new Error('API request failed');
      }

      const [ethData, tokenData, contractData] = await Promise.all([
        ethResponse.json(),
        tokenResponse.json(),
        contractResponse.json()
      ]);

      // Check each API response individually and handle gracefully
      const ethValid = ethData.status === '1';
      const tokenValid = tokenData.status === '1';
      const contractValid = contractData.status === '1';
      
      if (!ethValid && !tokenValid && !contractValid) {
        throw new Error('All API endpoints returned error status');
      }

      // Combine and process transactions (only from valid APIs)
      const allRawTransactions: TransactionData[] = [];
      
      // Add ETH transactions
      if (ethValid && ethData.result) {
        allRawTransactions.push(...ethData.result);
      }
      
      // Add token transactions (avoid duplicates)
      if (tokenValid && tokenData.result) {
        const existingHashes = new Set(allRawTransactions.map((tx: TransactionData) => tx.hash));
        const uniqueTokenTxs = tokenData.result.filter((tx: any) => !existingHashes.has(tx.hash));
        allRawTransactions.push(...uniqueTokenTxs);
      }
      
      // Add contract interactions (avoid duplicates)
      if (contractValid && contractData.result) {
        const existingHashes = new Set(allRawTransactions.map((tx: TransactionData) => tx.hash));
        const uniqueContractTxs = contractData.result.filter((tx: any) => !existingHashes.has(tx.hash));
        allRawTransactions.push(...uniqueContractTxs);
      }



      // Process and separate legitimate and filtered out transactions
      const legitimateTransactionMap = new Map<string, ProcessedTransaction>();
      const filteredOutTransactionMap = new Map<string, ProcessedTransaction>();
      
      allRawTransactions.forEach(rawTx => {
        const processed = processTransaction(rawTx, address);
        const hash = processed.hash;
        
        if (processed.isLegitimate) {
          // If we already have this hash, merge the data instead of replacing
          if (legitimateTransactionMap.has(hash)) {
            const existing = legitimateTransactionMap.get(hash)!;
            
            // Merge token transfer data if this is a token transaction
            if (processed.tokenSymbol && !existing.tokenSymbol) {
              existing.tokenSymbol = processed.tokenSymbol;
              existing.tokenName = processed.tokenName;
              existing.tokenDecimals = processed.tokenDecimals;
              existing.tokenAmount = processed.tokenAmount;
              existing.tokenAmountFormatted = processed.tokenAmountFormatted;
              existing.isTokenTransfer = processed.isTokenTransfer;
            }
            
            // Keep the transaction with more complete data
            if (processed.inputData && !existing.inputData) {
              existing.inputData = processed.inputData;
            }
            if (processed.functionName && !existing.functionName) {
              existing.functionName = processed.functionName;
            }
            if (processed.contractAddress && !existing.contractAddress) {
              existing.contractAddress = processed.contractAddress;
            }
            
            // Update method if we have better data
            if (processed.method && processed.method !== 'Contract Call') {
              existing.method = processed.method;
            }
          } else {
            legitimateTransactionMap.set(hash, processed);
          }
        } else {
          // Store filtered out transactions
          if (!filteredOutTransactionMap.has(hash)) {
            filteredOutTransactionMap.set(hash, processed);
          }
        }
      });
      
      const uniqueTransactions = Array.from(legitimateTransactionMap.values());
      const uniqueFilteredOutTransactions = Array.from(filteredOutTransactionMap.values());

      // Sort by timestamp (newest first)
      uniqueTransactions.sort((a, b) => b.timestamp - a.timestamp);



      setTransactions(uniqueTransactions);
      setFilteredOutTransactions(uniqueFilteredOutTransactions);

      // If no transactions found, show a helpful message
      if (uniqueTransactions.length === 0 && allRawTransactions.length > 0) {
        onNotification('info', 'No valid transactions found after filtering suspicious ones');
      } else if (uniqueTransactions.length === 0 && allRawTransactions.length === 0) {
        onNotification('info', 'No transactions found for this address on Base network');
      }

      // Update stats
      setStats({
        total: uniqueTransactions.length,
        filtered: uniqueFilteredOutTransactions.length,
        incoming: uniqueTransactions.filter(tx => tx.type === 'incoming').length,
        outgoing: uniqueTransactions.filter(tx => tx.type === 'outgoing').length,
        contracts: uniqueTransactions.filter(tx => tx.type === 'contract').length
      });

      const message = stats.filtered > 0 
        ? `Loaded ${uniqueTransactions.length} valid transactions and ${stats.filtered} filtered out suspicious ones`
        : `Loaded ${uniqueTransactions.length} transactions`;
      
      // Add API status to message if some APIs failed
      const apiStatus = [];
      if (!ethValid) apiStatus.push('ETH API failed');
      if (!tokenValid) apiStatus.push('Token API failed');
      if (!contractValid) apiStatus.push('Contract API failed');
      
      const finalMessage = apiStatus.length > 0 
        ? `${message} (${apiStatus.join(', ')})`
        : message;
      
      onNotification('success', finalMessage);

    } catch (error) {
      onNotification('error', 'Failed to fetch transactions. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  // Fetch transactions when address changes
  useEffect(() => {
    if (address) {
      fetchTransactions();
    }
  }, [address]);

  // Filter transactions
  const filteredTransactions = (filter === 'filtered-out' ? filteredOutTransactions : transactions)
    .filter(tx => {
      // Filter by type
      if (filter === 'token') {
        if (!tx.isTokenTransfer) return false;
      } else if (filter === 'contract-interaction') {
        if (!tx.isContractInteraction) return false;
      } else if (filter === 'transfer') {
        if (getFunctionCategory(tx.method) !== 'Transfer') return false;
      } else if (filter === 'defi') {
        if (getFunctionCategory(tx.method) !== 'DeFi') return false;
      } else if (filter === 'yield') {
        if (getFunctionCategory(tx.method) !== 'Yield Farming') return false;
      } else if (filter === 'approval') {
        if (getFunctionCategory(tx.method) !== 'Approval') return false;
      } else if (filter !== 'all' && filter !== 'filtered-out' && tx.type !== filter) {
        return false;
      }
      
      // Enhanced search filtering
      if (searchTerm) {
        const term = searchTerm.toLowerCase();
        
        switch (searchType) {
          case 'hash':
            return tx.hash.toLowerCase().includes(term);
          case 'address':
            return tx.from.toLowerCase().includes(term) || tx.to.toLowerCase().includes(term);
          case 'method':
            return tx.method.toLowerCase().includes(term) || 
                   (tx.functionName && tx.functionName.toLowerCase().includes(term)) ||
                   getFunctionCategory(tx.method).toLowerCase().includes(term);
          case 'amount':
            const amount = parseFloat(term);
            if (!isNaN(amount)) {
              return tx.value >= amount || tx.valueUSD >= amount;
            }
            return tx.valueFormatted.includes(term) || tx.valueUSD.toFixed(2).includes(term);
          case 'token':
            return (tx.tokenSymbol && tx.tokenSymbol.toLowerCase().includes(term)) ||
                   (tx.tokenName && tx.tokenName.toLowerCase().includes(term)) ||
                   (tx.asset && tx.asset.toLowerCase().includes(term));
          default: // 'all'
            return (
              tx.hash.toLowerCase().includes(term) ||
              tx.from.toLowerCase().includes(term) ||
              tx.to.toLowerCase().includes(term) ||
              tx.asset.toLowerCase().includes(term) ||
              tx.method.toLowerCase().includes(term) ||
              (tx.tokenSymbol && tx.tokenSymbol.toLowerCase().includes(term)) ||
              (tx.tokenName && tx.tokenName.toLowerCase().includes(term)) ||
              (tx.contractAddress && tx.contractAddress.toLowerCase().includes(term)) ||
              (tx.functionName && tx.functionName.toLowerCase().includes(term)) ||
              getFunctionCategory(tx.method).toLowerCase().includes(term)
            );
        }
      }
      
      return true;
    })
    .sort((a, b) => {
      let comparison = 0;
      
      switch (sortBy) {
        case 'date':
          comparison = a.timestamp - b.timestamp;
          break;
        case 'amount':
          comparison = a.value - b.value;
          break;
        case 'gas':
          comparison = a.gasCostETH - b.gasCostETH;
          break;
        case 'method':
          comparison = a.method.localeCompare(b.method);
          break;
        case 'type':
          comparison = a.type.localeCompare(b.type);
          break;
        case 'status':
          comparison = a.status.localeCompare(b.status);
          break;
        default:
          comparison = a.timestamp - b.timestamp;
      }
      
      return sortOrder === 'asc' ? comparison : -comparison;
    });

  // Format date
  const formatDate = (timestamp: number): string => {
    return new Date(timestamp).toLocaleString('de-DE', {
      timeZone: 'Europe/Berlin',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit'
    });
  };

  // Get type icon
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



  // Get status icon
  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'success':
        return <CheckCircle className="w-4 h-4 text-green-500" />;
      case 'failed':
        return <AlertCircle className="w-4 h-4 text-red-500" />;
      default:
        return <Clock className="w-4 h-4 text-gray-500" />;
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
            <h2 className="text-xl font-semibold text-gray-900 mb-2">Loading Transactions</h2>
            <p className="text-gray-600">Fetching your transaction history from Base network...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Transaction History</h1>
          <p className="text-gray-600">Your complete transaction history on Base network</p>
        </div>

                {/* Gas Price Card - Full Width */}
        <div className="bg-white rounded-lg shadow p-6 hover:shadow-md transition-shadow group mb-6">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <div className="w-12 h-12 bg-yellow-500 rounded-lg flex items-center justify-center">
                  <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                  </svg>
                </div>
              </div>
              <div className="ml-4">
                <h3 className="text-lg font-semibold text-gray-900">Current Gas Price</h3>
                <p className="text-sm text-gray-500">Base Network</p>
              </div>
            </div>
            <button
              onClick={async () => {
                if (isRefreshingGas) return;
                
                setIsRefreshingGas(true);
                
                try {
                  console.log('🔄 Refresh - Using current ETH price:', ethPrice);
                  console.log('🔄 Refresh - Attempting to fetch gas prices from Alchemy for Base network...');
                  
                  const gasResponse = await fetch(`${API_CONFIG.ALCHEMY_API_URL}/${API_CONFIG.ALCHEMY_API_KEY}`, {
                    method: 'POST',
                    headers: {
                      'Content-Type': 'application/json',
                    },
                    body: JSON.stringify({
                      jsonrpc: '2.0',
                      id: 1,
                      method: 'eth_gasPrice',
                      params: []
                    })
                  });
                  
                  console.log('🔄 Refresh - Gas API Response Status:', gasResponse.status, gasResponse.statusText);
                  
                  if (gasResponse.ok) {
                    const gasData = await gasResponse.json();
                    console.log('🔄 Refresh - Raw Gas API Response:', gasData);
                    
                    if (gasData.result) {
                      console.log('🔄 Refresh - Alchemy Gas API Success - Raw Result:', gasData.result);
                      
                      // Alchemy returns gas price in hex format, convert to decimal
                      const gasPriceHex = gasData.result;
                      const gasPriceWei = parseInt(gasPriceHex, 16);
                      const gasPriceGwei = gasPriceWei / 1e9; // Convert from Wei to Gwei
                      
                      console.log('🔄 Refresh - Alchemy Gas Price Conversion:', {
                        hex: gasPriceHex,
                        wei: gasPriceWei,
                        gwei: gasPriceGwei
                      });
                      
                      // Use the same gas price for all tiers (Alchemy provides current gas price)
                      const slowGasPrice = gasPriceGwei * 0.8; // 20% lower for slow
                      const standardGasPrice = gasPriceGwei; // Current gas price for standard
                      const fastGasPrice = gasPriceGwei * 1.2; // 20% higher for fast
                      
                      console.log('🔄 Refresh - Parsed Gas Prices (Gwei):', {
                        slow: slowGasPrice,
                        standard: standardGasPrice,
                        fast: fastGasPrice
                      });
                      
                      // Calculate USD costs for each gas price (assuming 21,000 gas for standard transaction)
                      // Convert Gwei to USD: (gwei * 1e-9) * ethPrice * gasLimit
                      const slowGasUSD = (slowGasPrice * 1e-9 * ethPrice * 21000);
                      const standardGasUSD = (standardGasPrice * 1e-9 * ethPrice * 21000);
                      const fastGasUSD = (fastGasPrice * 1e-9 * ethPrice * 21000);
                      
                      console.log('🔄 Refresh - Calculated USD Costs:', {
                        slow: slowGasUSD,
                        standard: standardGasUSD,
                        fast: fastGasUSD,
                        ethPrice: ethPrice,
                        gasLimit: 21000
                      });
                      
                      setGasPrice({
                        gwei: standardGasPrice,
                        usd: standardGasUSD
                      });
                      setLastUpdated(new Date());
                      
                      console.log('🔄 Refresh - Gas Price State Updated:', {
                        slow: { gwei: slowGasPrice, usd: slowGasUSD },
                        standard: { gwei: standardGasPrice, usd: standardGasUSD },
                        fast: { gwei: fastGasPrice, usd: fastGasUSD }
                      });
                    } else {
                      console.warn('🔄 Refresh - Alchemy Gas API Error - Invalid response. Gas prices not available.');
                      console.error('🔄 Refresh - Alchemy Gas API Error - Invalid Response:', gasData);
                      
                      // Set gas prices to null to show "Not Available"
                      setGasPrice({
                        gwei: null,
                        usd: null
                      });
                      setLastUpdated(new Date());
                      
                      console.log('❌ Refresh - Gas prices not available due to API error');
                    }
                  } else {
                    console.error('🔄 Refresh - Gas API Request Failed:', gasResponse.status, gasResponse.statusText);
                    
                    // Set gas prices to null to show "Not Available"
                    setGasPrice({
                      gwei: null,
                      usd: null
                    });
                    setLastUpdated(new Date());
                  }
                } catch (error) {
                  console.warn('Failed to refresh gas price:', error);
                } finally {
                  setIsRefreshingGas(false);
                }
              }}
              disabled={isRefreshingGas}
              className="opacity-0 group-hover:opacity-100 transition-opacity p-2 text-gray-400 hover:text-gray-600 disabled:opacity-50 rounded-lg hover:bg-gray-100"
              title="Refresh gas price"
            >
              {isRefreshingGas ? (
                <svg className="w-5 h-5 animate-spin" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                </svg>
              ) : (
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                </svg>
              )}
            </button>
          </div>
          
          {/* Combined Network Dashboard Card */}
          <div className="bg-white rounded-xl shadow-lg border border-gray-200 overflow-hidden">
            {/* Header */}
            <div className="bg-gradient-to-r from-blue-600 to-purple-600 px-6 py-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center">
                  <div className="w-3 h-3 bg-green-400 rounded-full mr-3 animate-pulse"></div>
                  <h3 className="text-lg font-bold text-white">Base Network Dashboard</h3>
                </div>
                <div className="text-white text-sm opacity-90">
                  Live Data
                </div>
              </div>
            </div>
            
            {/* Content Grid */}
            <div className="p-6">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                
                {/* ETH Price Section */}
                <div className="space-y-3">
                  <div className="flex items-center mb-2">
                    <div className="w-2 h-2 bg-blue-500 rounded-full mr-2"></div>
                    <span className="text-sm font-semibold text-gray-700">ETH Price</span>
                  </div>
                  <div className="bg-blue-50 rounded-lg p-3">
                    <div className="text-2xl font-bold text-blue-600">${ethPrice.toFixed(2)}</div>
                    <div className="text-xs text-gray-500 mt-1">CoinGecko API</div>
                  </div>
                </div>
                
                {/* Gas Price Section */}
                <div className="space-y-3">
                  <div className="flex items-center mb-2">
                    <div className="w-2 h-2 bg-orange-500 rounded-full mr-2 animate-pulse"></div>
                    <span className="text-sm font-semibold text-gray-700">Gas Price</span>
                  </div>
                  <div className="bg-gradient-to-br from-orange-50 to-yellow-50 rounded-lg p-3 border border-orange-200">
                    <div className="text-2xl font-bold text-gray-900">
                      {gasPrice.gwei !== null ? `${gasPrice.gwei.toFixed(3)} Gwei` : 'Not Available'}
                    </div>
                    <div className="text-sm text-gray-600 mt-1">
                      {gasPrice.usd !== null ? `$${gasPrice.usd.toFixed(2)} for 21k gas` : 'Not Available'}
                    </div>
                    <div className="text-xs text-gray-500 mt-1">Alchemy API</div>
                  </div>
                </div>
                
                {/* Network Info Section */}
                <div className="space-y-3">
                  <div className="flex items-center mb-2">
                    <div className="w-2 h-2 bg-green-500 rounded-full mr-2"></div>
                    <span className="text-sm font-semibold text-gray-700">Network</span>
                  </div>
                  <div className="bg-green-50 rounded-lg p-3">
                    <div className="text-lg font-bold text-green-600">Base</div>
                    <div className="text-sm text-gray-600">Chain ID: 8453</div>
                    <div className="text-xs text-gray-500 mt-1">PoS • ~2s blocks</div>
                  </div>
                </div>
                
                {/* Transaction Stats Section */}
                <div className="space-y-3">
                  <div className="flex items-center mb-2">
                    <div className="w-2 h-2 bg-purple-500 rounded-full mr-2"></div>
                    <span className="text-sm font-semibold text-gray-700">Transactions</span>
                  </div>
                  <div className="bg-purple-50 rounded-lg p-3">
                    <div className="grid grid-cols-2 gap-2 text-xs">
                      <div className="text-center">
                        <div className="font-bold text-blue-600">{stats.total}</div>
                        <div className="text-gray-500">Total</div>
                      </div>
                      <div className="text-center">
                        <div className="font-bold text-green-600">{stats.incoming}</div>
                        <div className="text-gray-500">In</div>
                      </div>
                      <div className="text-center">
                        <div className="font-bold text-red-600">{stats.outgoing}</div>
                        <div className="text-gray-500">Out</div>
                      </div>
                                             <div className="text-center">
                         <div className="font-bold text-purple-600">{stats.contracts}</div>
                         <div className="text-gray-500">Contracts</div>
                       </div>
                    </div>
                  </div>
                </div>
              </div>
              
              {/* Footer */}
              <div className="mt-6 pt-4 border-t border-gray-200">
                <div className="flex items-center justify-between text-xs text-gray-500">
                  <span>Last updated: {lastUpdated.toLocaleTimeString()}</span>
                  <span>Data sources: CoinGecko • Alchemy • Etherscan V2</span>
                </div>
              </div>
            </div>
          </div>
          
          <div className="mt-4 pt-4 border-t border-gray-200">
            <p className="text-xs text-gray-400">
              Last updated: {lastUpdated.toLocaleTimeString()} | ETH Price: CoinGecko API | Gas Prices: Alchemy Base Network API
            </p>
          </div>
        </div>



        {/* Filters */}
        <div className="bg-white rounded-lg shadow mb-8 p-6">
          <div className="flex flex-col sm:flex-row gap-4">
            {/* Warning for filtered out transactions */}
            {filter === 'filtered-out' && (
              <div className="mb-4 p-4 bg-red-50 border border-red-200 rounded-lg">
                <div className="flex items-center">
                  <div className="flex-shrink-0">
                    <svg className="h-5 w-5 text-red-400" viewBox="0 0 20 20" fill="currentColor">
                      <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                    </svg>
                  </div>
                  <div className="ml-3">
                    <h3 className="text-sm font-medium text-red-800">
                      Suspicious Transactions
                    </h3>
                    <div className="mt-2 text-sm text-red-700">
                      <p>
                        These transactions were filtered out due to suspicious characteristics such as:
                      </p>
                      <ul className="list-disc list-inside mt-1 ml-4">
                        <li>Unrealistically large values</li>
                        <li>Suspicious token symbols</li>
                        <li>Scam-related comments or addresses</li>
                      </ul>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Filter Buttons */}
            <div className="flex flex-wrap gap-2">
              {(() => {
                const counts = getTransactionCounts();
                return [
                  { key: 'all', label: 'All', count: counts.all },
                  { key: 'incoming', label: 'Incoming', count: counts.incoming },
                  { key: 'outgoing', label: 'Outgoing', count: counts.outgoing },
                  { key: 'contract', label: 'Contract', count: counts.contract },
                  { key: 'token', label: 'Token Transfers', count: counts.token, color: 'purple' },
                  { key: 'contract-interaction', label: 'Contract Interactions', count: counts.contractInteraction, color: 'indigo' },
                  { key: 'transfer', label: 'Transfers', count: counts.transfer, color: 'green' },
                  { key: 'defi', label: 'DeFi', count: counts.defi, color: 'orange' },
                  { key: 'yield', label: 'Yield Farming', count: counts.yield, color: 'yellow' },
                  { key: 'approval', label: 'Approvals', count: counts.approval, color: 'red' },
                  { key: 'filtered-out', label: 'Filtered Out', count: filteredOutTransactions.length, color: 'gray' },
                ].map((filterOption) => (
                  <button
                    key={filterOption.key}
                    onClick={() => setFilter(filterOption.key as any)}
                    className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                      filter === filterOption.key
                        ? `bg-${filterOption.color || 'blue'}-500 text-white`
                        : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                    }`}
                  >
                    {filterOption.label} ({filterOption.count})
                  </button>
                ));
              })()}
            </div>


          </div>
        </div>

        {/* Transactions Table */}
        <div className="bg-white rounded-lg shadow">
          <div className="px-6 py-4 border-b border-gray-200">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-lg font-medium text-gray-900">
                {filter === 'filtered-out' ? 'Filtered Out Transactions' : 'Transactions'} ({filteredTransactions.length})
              </h2>
              
              {/* Search Controls */}
              <div className="flex gap-2 items-center">
                <select
                  value={searchType}
                  onChange={(e) => setSearchType(e.target.value as any)}
                  className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white text-sm"
                >
                  <option value="all">Search All</option>
                  <option value="hash">Transaction Hash</option>
                  <option value="address">Address</option>
                  <option value="method">Method/Category</option>
                  <option value="amount">Amount (ETH/USD)</option>
                  <option value="token">Token</option>
                </select>
                
                <div className="relative">
                  <input
                    ref={searchInputRef}
                    type="text"
                    placeholder={`Search by ${searchType === 'all' ? 'anything' : searchType}... (Ctrl+F)`}
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-10 pr-10 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent focus:bg-blue-50 w-64 text-sm transition-colors"
                  />
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <Search className="h-4 w-4 text-gray-400" />
                  </div>
                  {searchTerm && (
                    <button
                      onClick={() => setSearchTerm('')}
                      className="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-400 hover:text-gray-600"
                    >
                      <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                      </svg>
                    </button>
                  )}
                </div>
              </div>
            </div>
            
            {/* Status Display */}
            {(searchTerm || filter !== 'all' || sortBy !== 'date' || sortOrder !== 'desc') && (
              <div className="text-sm text-gray-600">
                {searchTerm && (
                  <span className="mr-4">
                    Search: "{searchTerm}" ({searchType})
                  </span>
                )}
                {filter !== 'all' && (
                  <span className="mr-4">
                    Filter: {filter.replace('-', ' ')}
                  </span>
                )}
                {(sortBy !== 'date' || sortOrder !== 'desc') && (
                  <span>
                    Sort: {sortBy} ({sortOrder})
                  </span>
                )}
              </div>
            )}
          </div>
          
          {filteredTransactions.length === 0 ? (
            <div className="text-center py-12">
              <History className="w-12 h-12 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">No transactions found</h3>
              <p className="text-gray-600">
                {transactions.length === 0 
                  ? "No transactions found for this address on Base network"
                  : "Try adjusting your filters or search terms"
                }
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100 transition-colors group" 
                        onClick={() => {
                          if (sortBy === 'method') {
                            setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
                          } else {
                            setSortBy('method');
                            setSortOrder('asc');
                          }
                        }}
                        title="Click to sort by Transaction">
                      <div className="flex items-center gap-1">
                        Transaction
                        <span className={`text-gray-400 group-hover:text-gray-600 transition-colors ${sortBy === 'method' ? 'text-blue-600' : ''}`}>
                          {sortBy === 'method' ? (sortOrder === 'asc' ? '↑' : '↓') : '↕'}
                        </span>
                      </div>
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100 transition-colors group" 
                        onClick={() => {
                          if (sortBy === 'type') {
                            setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
                          } else {
                            setSortBy('type');
                            setSortOrder('asc');
                          }
                        }}
                        title="Click to sort by Type">
                      <div className="flex items-center gap-1">
                        Type
                        <span className={`text-gray-400 group-hover:text-gray-600 transition-colors ${sortBy === 'type' ? 'text-blue-600' : ''}`}>
                          {sortBy === 'type' ? (sortOrder === 'asc' ? '↑' : '↓') : '↕'}
                        </span>
                      </div>
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Asset/Token
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100 transition-colors group" 
                        onClick={() => {
                          if (sortBy === 'amount') {
                            setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
                          } else {
                            setSortBy('amount');
                            setSortOrder('desc');
                          }
                        }}
                        title="Click to sort by Amount">
                      <div className="flex items-center gap-1">
                        Amount
                        <span className={`text-gray-400 group-hover:text-gray-600 transition-colors ${sortBy === 'amount' ? 'text-blue-600' : ''}`}>
                          {sortBy === 'amount' ? (sortOrder === 'asc' ? '↑' : '↓') : '↕'}
                        </span>
                      </div>
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100 transition-colors group" 
                        onClick={() => {
                          if (sortBy === 'gas') {
                            setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
                          } else {
                            setSortBy('gas');
                            setSortOrder('desc');
                          }
                        }}
                        title="Click to sort by Gas Cost">
                      <div className="flex items-center gap-1">
                        Gas
                        <span className={`text-gray-400 group-hover:text-gray-600 transition-colors ${sortBy === 'gas' ? 'text-blue-600' : ''}`}>
                          {sortBy === 'gas' ? (sortOrder === 'asc' ? '↑' : '↓') : '↕'}
                        </span>
                      </div>
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100 transition-colors group" 
                        onClick={() => {
                          if (sortBy === 'date') {
                            setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
                          } else {
                            setSortBy('date');
                            setSortOrder('desc');
                          }
                        }}
                        title="Click to sort by Date">
                      <div className="flex items-center gap-1">
                        Date
                        <span className={`text-gray-400 group-hover:text-gray-600 transition-colors ${sortBy === 'date' ? 'text-blue-600' : ''}`}>
                          {sortBy === 'date' ? (sortOrder === 'asc' ? '↑' : '↓') : '↕'}
                        </span>
                      </div>
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100 transition-colors group" 
                        onClick={() => {
                          if (sortBy === 'status') {
                            setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
                          } else {
                            setSortBy('status');
                            setSortOrder('asc');
                          }
                        }}
                        title="Click to sort by Status">
                      <div className="flex items-center gap-1">
                        Status
                        <span className={`text-gray-400 group-hover:text-gray-600 transition-colors ${sortBy === 'status' ? 'text-blue-600' : ''}`}>
                          {sortBy === 'status' ? (sortOrder === 'asc' ? '↑' : '↓') : '↕'}
                        </span>
                      </div>
                    </th>
                    <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {filteredTransactions.map((tx) => (
                    <tr key={tx.hash} className={`hover:bg-gray-50 ${filter === 'filtered-out' ? 'bg-red-50 border-l-4 border-red-400' : ''}`}>
                      <td className="px-6 py-4">
                        <div>
                          <div className="text-sm font-medium text-gray-900">
                            {tx.method}
                          </div>
                          <div className="text-sm text-gray-500 font-mono">
                            {tx.hash.slice(0, 10)}...{tx.hash.slice(-8)}
                          </div>
                          {tx.isTokenTransfer && (
                            <div className="text-xs text-purple-600 font-medium">
                              Token Transfer
                            </div>
                          )}
                          {tx.isContractInteraction && (
                            <div className="text-xs text-indigo-600 font-medium">
                              Contract Interaction
                            </div>
                          )}
                          {tx.isContractInteraction && tx.inputData && (
                            <div className="text-xs text-gray-400 font-mono">
                              Method: {getMethodSignature(tx)}
                            </div>
                          )}
                          {tx.isContractInteraction && (
                            <div className="text-xs text-blue-600 font-medium">
                              {getFunctionCategory(tx.method)}
                            </div>
                          )}
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center">
                          {getTypeIcon(tx.type)}
                          <span className="ml-2 text-sm font-medium text-gray-900 capitalize">
                            {tx.type}
                          </span>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div>
                          <div className="text-sm font-medium text-gray-900">
                            {tx.isTokenTransfer ? tx.tokenSymbol : tx.asset}
                          </div>
                          {tx.isTokenTransfer && tx.tokenName && (
                            <div className="text-xs text-gray-500">
                              {tx.tokenName}
                            </div>
                          )}
                          {tx.contractAddress && (
                            <div className="text-xs text-gray-400 font-mono">
                              {tx.contractAddress.slice(0, 8)}...{tx.contractAddress.slice(-6)}
                            </div>
                          )}
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div>
                          <div className={`text-sm font-medium ${
                            tx.type === 'incoming' ? 'text-green-600' : 
                            tx.type === 'outgoing' ? 'text-red-600' : 'text-gray-900'
                          }`}>
                            {tx.type === 'incoming' ? '+' : tx.type === 'outgoing' ? '-' : ''}
                            {tx.isTokenTransfer && tx.tokenAmountFormatted 
                              ? `${tx.tokenAmountFormatted} ${tx.tokenSymbol}`
                              : `${tx.valueFormatted} ${tx.asset}`
                            }
                          </div>
                          <div className="text-sm text-gray-500">
                            ${tx.valueUSD.toFixed(2)}
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div>
                          <div className="text-sm text-gray-900">
                            {tx.gasCostETH.toFixed(6)} ETH
                          </div>
                          <div className="text-sm text-gray-500">
                            ${tx.gasCostUSD.toFixed(2)}
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="text-sm text-gray-900">
                          {formatDate(tx.timestamp)}
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center">
                          {getStatusIcon(tx.status)}
                          <span className={`ml-2 inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                            tx.status === 'success' 
                              ? 'bg-green-100 text-green-800'
                              : 'bg-red-100 text-red-800'
                          }`}>
                            {tx.status}
                          </span>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <button
                          onClick={() => {
                            window.open(`https://basescan.org/tx/${tx.hash}`, '_blank');
                            onNotification('info', 'Opening transaction on BaseScan');
                          }}
                          className="text-gray-400 hover:text-gray-600 transition-colors"
                        >
                          <ExternalLink className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>


      </div>
    </div>
  );
};
