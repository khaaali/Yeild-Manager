// Ethereum window type declaration
declare global {
  interface Window {
    ethereum?: any;
  }
}

export interface Position {
  id: string;
  lpTokenBalance: string;
  token0Amount: string;
  token1Amount: string;
  poolShare: string;
  valueUSD: string;
  pnlUSD: string;
  apy: string;
  feesEarned: string;
  createdAt: number;
  updatedAt: number;
}

export interface Transaction {
  id: string;
  hash: string;
  type: 'add' | 'remove';
  token0Amount: string;
  token1Amount: string;
  lpTokensAmount: string;
  gasUsed: string;
  gasPrice: string;
  timestamp: number;
  status: 'pending' | 'confirmed' | 'failed';
  notes?: string;
}

export interface PoolData {
  address: string;
  token0Address: string;
  token1Address: string;
  token0Symbol: string;
  token1Symbol: string;
  reserve0: string;
  reserve1: string;
  totalSupply: string;
  feeRate: string;
  apy: string;
  tvlUSD: string;
  volume24h: string;
  updatedAt: number;
}

export interface TokenBalance {
  symbol: string;
  address: string;
  balance: string;
  balanceUSD: string;
}

export interface AddLiquidityParams {
  token0Amount: string;
  token1Amount: string;
  slippageTolerance: number;
  deadline: number;
}

export interface RemoveLiquidityParams {
  lpTokenAmount: string;
  slippageTolerance: number;
  deadline: number;
}

export interface Settings {
  slippageTolerance: number;
  gasLimit: number;
  autoApprove: boolean;
}
