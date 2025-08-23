import { ethers } from 'ethers';

// Base Network Contract Addresses
export const CONTRACTS = {
  // Aerodrome Router (Base mainnet)
  AERODROME_ROUTER: '0x420DD381b31aEf6683db6B902084cB0FFECe40Da',
  
  // EURC-USDC Pool (need to find actual address)
  EURC_USDC_POOL: '0x...', // TODO: Find actual pool address
  
  // Token addresses (Base mainnet)
  EURC_TOKEN: '0x...', // TODO: Find EURC token address on Base
  USDC_TOKEN: '0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913', // USDC on Base
  
  // WETH for gas estimation
  WETH: '0x4200000000000000000000000000000000000006',
} as const;

// ERC20 Token ABI (minimal)
export const ERC20_ABI = [
  'function name() view returns (string)',
  'function symbol() view returns (string)',
  'function decimals() view returns (uint8)',
  'function totalSupply() view returns (uint256)',
  'function balanceOf(address) view returns (uint256)',
  'function allowance(address,address) view returns (uint256)',
  'function approve(address,uint256) returns (bool)',
  'function transfer(address,uint256) returns (bool)',
  'function transferFrom(address,address,uint256) returns (bool)',
  'event Transfer(address indexed from, address indexed to, uint256 value)',
  'event Approval(address indexed owner, address indexed spender, uint256 value)',
] as const;

// Aerodrome Router ABI (minimal for LP operations)
export const AERODROME_ROUTER_ABI = [
  // Add liquidity
  'function addLiquidity(address tokenA, address tokenB, uint256 amountADesired, uint256 amountBDesired, uint256 amountAMin, uint256 amountBMin, address to, uint256 deadline) external returns (uint256 amountA, uint256 amountB, uint256 liquidity)',
  
  // Remove liquidity
  'function removeLiquidity(address tokenA, address tokenB, uint256 liquidity, uint256 amountAMin, uint256 amountBMin, address to, uint256 deadline) external returns (uint256 amountA, uint256 amountB)',
  
  // Get amounts out
  'function getAmountsOut(uint256 amountIn, address[] memory path) external view returns (uint256[] memory amounts)',
  
  // Get amounts in
  'function getAmountsIn(uint256 amountOut, address[] memory path) external view returns (uint256[] memory amounts)',
  
  // Quote
  'function quote(uint256 amountA, uint256 reserveA, uint256 reserveB) external pure returns (uint256 amountB)',
  
  // Get reserves
  'function getReserves() external view returns (uint256 reserveA, uint256 reserveB, uint256 blockTimestampLast)',
] as const;

// LP Token ABI (minimal)
export const LP_TOKEN_ABI = [
  'function name() view returns (string)',
  'function symbol() view returns (string)',
  'function decimals() view returns (uint8)',
  'function totalSupply() view returns (uint256)',
  'function balanceOf(address) view returns (uint256)',
  'function token0() view returns (address)',
  'function token1() view returns (address)',
  'function getReserves() external view returns (uint112 reserve0, uint112 reserve1, uint32 blockTimestampLast)',
  'function price0CumulativeLast() external view returns (uint)',
  'function price1CumulativeLast() external view returns (uint)',
] as const;

// Factory ABI (to find pools)
export const FACTORY_ABI = [
  'function getPair(address tokenA, address tokenB) external view returns (address pair)',
  'function allPairs(uint) external view returns (address pair)',
  'function allPairsLength() external view returns (uint)',
] as const;

// Helper function to get contract instance
export const getContract = (address: string, abi: any, provider: any) => {
  return new ethers.Contract(address, abi, provider);
};

// Helper function to get signer contract
export const getContractWithSigner = (address: string, abi: any, signer: any) => {
  return new ethers.Contract(address, abi, signer);
};

// Gas estimation helpers
export const estimateGas = async (contract: any, method: string, ...args: any[]) => {
  try {
    const gasEstimate = await contract[method].estimateGas(...args);
    return gasEstimate;
  } catch (error) {
    console.error(`Gas estimation failed for ${method}:`, error);
    return null;
  }
};

// Slippage calculation
export const calculateSlippage = (amount: string, slippagePercent: number): string => {
  const amountBN = ethers.parseUnits(amount, 18);
  const slippageBN = amountBN * BigInt(slippagePercent) / BigInt(10000); // slippage in basis points
  return (amountBN - slippageBN).toString();
};

// Deadline calculation (20 minutes from now)
export const getDeadline = (): number => {
  return Math.floor(Date.now() / 1000) + 1200; // 20 minutes
};

// Format token amounts
export const formatTokenAmount = (amount: string, decimals: number = 18): string => {
  try {
    return ethers.formatUnits(amount, decimals);
  } catch (error) {
    console.error('Failed to format token amount:', error);
    return '0';
  }
};

// Parse token amounts
export const parseTokenAmount = (amount: string, decimals: number = 18): string => {
  try {
    return ethers.parseUnits(amount, decimals).toString();
  } catch (error) {
    console.error('Failed to parse token amount:', error);
    return '0';
  }
};
