export interface Transaction {
  hash: string;
  blockNumber: bigint;
  from: string;
  to: string;
  value: bigint;
  gasUsed: bigint;
  gasPrice: bigint;
  status: 'success' | 'failed' | 'pending';
  timestamp: number;
  type: 'incoming' | 'outgoing' | 'contract';
  method?: string;
  comment?: string;
  originalValue?: any; // Store original decimal value
  asset?: string; // Token/asset name
}

export interface StoredTransactionData {
  address: string;
  transactions: Transaction[];
  timestamp: number;
  version: string;
}
