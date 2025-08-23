import { Position, Transaction, Settings } from '../types';

const STORAGE_KEYS = {
  POSITIONS: 'yield_manager_positions',
  TRANSACTIONS: 'yield_manager_transactions',
  SETTINGS: 'yield_manager_settings',
  LAST_SYNC: 'yield_manager_last_sync',
} as const;

// Optional: Simple encryption for sensitive data
const encrypt = (data: string): string => {
  // Simple Base64 encoding for basic obfuscation
  return btoa(data);
};

const decrypt = (data: string): string => {
  try {
    return atob(data); // Base64 decoding
  } catch {
    return data; // Return original if decryption fails
  }
};

// Enhanced storage with optional encryption
const secureSetItem = (key: string, value: any, encryptData: boolean = false): void => {
  try {
    const jsonValue = JSON.stringify(value);
    const finalValue = encryptData ? encrypt(jsonValue) : jsonValue;
    localStorage.setItem(key, finalValue);
  } catch (error) {
    console.error('Failed to save data:', error);
  }
};

const secureGetItem = (key: string, decryptData: boolean = false): any => {
  try {
    const data = localStorage.getItem(key);
    if (!data) return null;
    
    const decryptedData = decryptData ? decrypt(data) : data;
    return JSON.parse(decryptedData);
  } catch (error) {
    console.error('Failed to load data:', error);
    return null;
  }
};

// Positions
export const savePositions = (positions: Position[], encrypt: boolean = false): void => {
  secureSetItem(STORAGE_KEYS.POSITIONS, positions, encrypt);
};

export const loadPositions = (decrypt: boolean = false): Position[] => {
  const data = secureGetItem(STORAGE_KEYS.POSITIONS, decrypt);
  return data || [];
};

export const addPosition = (position: Position, encrypt: boolean = false): void => {
  const positions = loadPositions(encrypt);
  const existingIndex = positions.findIndex(p => p.id === position.id);
  
  if (existingIndex >= 0) {
    positions[existingIndex] = position;
  } else {
    positions.push(position);
  }
  
  savePositions(positions, encrypt);
};

export const updatePosition = (id: string, updates: Partial<Position>, encrypt: boolean = false): void => {
  const positions = loadPositions(encrypt);
  const index = positions.findIndex(p => p.id === id);
  
  if (index >= 0) {
    positions[index] = { ...positions[index], ...updates, updatedAt: Date.now() };
    savePositions(positions, encrypt);
  }
};

export const removePosition = (id: string, encrypt: boolean = false): void => {
  const positions = loadPositions(encrypt);
  const filtered = positions.filter(p => p.id !== id);
  savePositions(filtered, encrypt);
};

// Transactions
export const saveTransactions = (transactions: Transaction[], encrypt: boolean = false): void => {
  secureSetItem(STORAGE_KEYS.TRANSACTIONS, transactions, encrypt);
};

export const loadTransactions = (decrypt: boolean = false): Transaction[] => {
  const data = secureGetItem(STORAGE_KEYS.TRANSACTIONS, decrypt);
  return data || [];
};

export const addTransaction = (transaction: Transaction, encrypt: boolean = false): void => {
  const transactions = loadTransactions(encrypt);
  transactions.unshift(transaction); // Add to beginning
  saveTransactions(transactions, encrypt);
};

export const updateTransaction = (hash: string, updates: Partial<Transaction>, encrypt: boolean = false): void => {
  const transactions = loadTransactions(encrypt);
  const index = transactions.findIndex(t => t.hash === hash);
  
  if (index >= 0) {
    transactions[index] = { ...transactions[index], ...updates };
    saveTransactions(transactions, encrypt);
  }
};

export const getTransactionByHash = (hash: string, decrypt: boolean = false): Transaction | null => {
  const transactions = loadTransactions(decrypt);
  return transactions.find(t => t.hash === hash) || null;
};

// Settings
export const saveSettings = (settings: Settings, encrypt: boolean = false): void => {
  secureSetItem(STORAGE_KEYS.SETTINGS, settings, encrypt);
};

export const loadSettings = (decrypt: boolean = false): Settings => {
  const data = secureGetItem(STORAGE_KEYS.SETTINGS, decrypt);
  return data || {
    slippageTolerance: 0.5, // 0.5%
    gasLimit: 500000,
    autoApprove: false,
  };
};

// Sync tracking
export const saveLastSync = (timestamp: number): void => {
  try {
    localStorage.setItem(STORAGE_KEYS.LAST_SYNC, timestamp.toString());
  } catch (error) {
    console.error('Failed to save last sync:', error);
  }
};

export const getLastSync = (): number => {
  try {
    const data = localStorage.getItem(STORAGE_KEYS.LAST_SYNC);
    return data ? parseInt(data, 10) : 0;
  } catch (error) {
    console.error('Failed to load last sync:', error);
    return 0;
  }
};

// Clear all data
export const clearAllData = (): void => {
  try {
    Object.values(STORAGE_KEYS).forEach(key => {
      localStorage.removeItem(key);
    });
  } catch (error) {
    console.error('Failed to clear data:', error);
  }
};

// Export data
export const exportData = (encrypt: boolean = false): string => {
  try {
    const data = {
      positions: loadPositions(encrypt),
      transactions: loadTransactions(encrypt),
      settings: loadSettings(encrypt),
      lastSync: getLastSync(),
      exportDate: new Date().toISOString(),
    };
    return JSON.stringify(data, null, 2);
  } catch (error) {
    console.error('Failed to export data:', error);
    return '';
  }
};

// Import data
export const importData = (jsonData: string, encrypt: boolean = false): boolean => {
  try {
    const data = JSON.parse(jsonData);
    
    if (data.positions) savePositions(data.positions, encrypt);
    if (data.transactions) saveTransactions(data.transactions, encrypt);
    if (data.settings) saveSettings(data.settings, encrypt);
    if (data.lastSync) saveLastSync(data.lastSync);
    
    return true;
  } catch (error) {
    console.error('Failed to import data:', error);
    return false;
  }
};

// Security utilities
export const enableEncryption = (): void => {
  // Re-save all data with encryption
  const positions = loadPositions(false);
  const transactions = loadTransactions(false);
  const settings = loadSettings(false);
  
  savePositions(positions, true);
  saveTransactions(transactions, true);
  saveSettings(settings, true);
};

export const disableEncryption = (): void => {
  // Re-save all data without encryption
  const positions = loadPositions(true);
  const transactions = loadTransactions(true);
  const settings = loadSettings(true);
  
  savePositions(positions, false);
  saveTransactions(transactions, false);
  saveSettings(settings, false);
};
