// API Configuration
export const API_CONFIG = {
  // Etherscan V2 API Configuration (Updated for V2)
  // Get your free API key from: https://etherscan.io/apis
  ETHERSCAN_API_KEY: import.meta.env.VITE_ETHERSCAN_API_KEY || '',

  // Etherscan V2 API Endpoints (Base network = chainId 8453)
  ETHERSCAN_V2_API_URL: 'https://api.etherscan.io/v2/api',
  BASE_CHAIN_ID: '8453', // Base network chain ID
  
  // Alchemy API Configuration (Fallback)
  // Get your free API key from: https://www.alchemy.com/
  ALCHEMY_API_KEY: import.meta.env.VITE_ALCHEMY_API_KEY || '',
  ALCHEMY_API_URL: 'https://base-mainnet.g.alchemy.com/v2',
};

// Helper function to get Etherscan V2 API URL with parameters
export const getEtherscanV2ApiUrl = (params: Record<string, string>) => {
  const url = new URL(API_CONFIG.ETHERSCAN_V2_API_URL);
  // Add chainId for Base network
  url.searchParams.append('chainid', API_CONFIG.BASE_CHAIN_ID);
  Object.entries(params).forEach(([key, value]) => {
    url.searchParams.append(key, value);
  });
  return url.toString();
};

// Helper function to get Alchemy API URL
export const getAlchemyApiUrl = () => {
  return `${API_CONFIG.ALCHEMY_API_URL}/${API_CONFIG.ALCHEMY_API_KEY}`;
};
