import { Transaction } from '../types/transaction';

// Transaction storage service
export class TransactionStorageService {
  private static readonly STORAGE_KEY = 'yield_manager_transactions';
  private static readonly CACHE_DURATION = 5 * 60 * 1000; // 5 minutes

  // Save transactions to localStorage
  static saveTransactions(address: string, transactions: Transaction[]): void {
    try {
      // Convert BigInt values to strings for JSON serialization
      const serializableTransactions = transactions.map(tx => ({
        ...tx,
        blockNumber: tx.blockNumber.toString(),
        value: tx.value.toString(),
        gasUsed: tx.gasUsed.toString(),
        gasPrice: tx.gasPrice.toString()
      }));

      const data = {
        address,
        transactions: serializableTransactions,
        timestamp: Date.now(),
        version: '1.0'
      };
      localStorage.setItem(this.STORAGE_KEY, JSON.stringify(data));
      console.log(`Saved ${transactions.length} transactions for ${address}`);
    } catch (error) {
      console.error('Error saving transactions to localStorage:', error);
    }
  }

  // Load transactions from localStorage
  static loadTransactions(address: string): Transaction[] | null {
    try {
      const stored = localStorage.getItem(this.STORAGE_KEY);
      if (!stored) return null;

      const data = JSON.parse(stored);
      
      // Check if data is for the same address and not expired
      if (data.address === address && 
          Date.now() - data.timestamp < this.CACHE_DURATION) {
        
        // Convert string values back to BigInt
        const transactions = data.transactions.map((tx: any) => ({
          ...tx,
          blockNumber: BigInt(tx.blockNumber || '0'),
          value: BigInt(tx.value || '0'),
          gasUsed: BigInt(tx.gasUsed || '0'),
          gasPrice: BigInt(tx.gasPrice || '0')
        }));
        
        console.log(`Loaded ${transactions.length} cached transactions for ${address}`);
        return transactions;
      }
      
      return null;
    } catch (error) {
      console.error('Error loading transactions from localStorage:', error);
      return null;
    }
  }

  // Clear stored transactions
  static clearTransactions(): void {
    try {
      localStorage.removeItem(this.STORAGE_KEY);
      console.log('Cleared stored transactions');
    } catch (error) {
      console.error('Error clearing transactions:', error);
    }
  }

  // Check if we have fresh cached data
  static hasFreshData(address: string): boolean {
    try {
      const stored = localStorage.getItem(this.STORAGE_KEY);
      if (!stored) return false;

      const data = JSON.parse(stored);
      return data.address === address && 
             Date.now() - data.timestamp < this.CACHE_DURATION;
    } catch (error) {
      return false;
    }
  }

  // Get storage info
  static getStorageInfo(): { size: number; lastUpdated: string | null } {
    try {
      const stored = localStorage.getItem(this.STORAGE_KEY);
      if (!stored) return { size: 0, lastUpdated: null };

      const data = JSON.parse(stored);
      return {
        size: stored.length,
        lastUpdated: new Date(data.timestamp).toLocaleString()
      };
    } catch (error) {
      return { size: 0, lastUpdated: null };
    }
  }
}

// IndexedDB storage for larger datasets (future enhancement)
export class IndexedDBStorageService {
  private static readonly DB_NAME = 'YieldManagerDB';
  private static readonly DB_VERSION = 1;
  private static readonly STORE_NAME = 'transactions';

  // Initialize IndexedDB
  static async initDB(): Promise<IDBDatabase> {
    return new Promise((resolve, reject) => {
      const request = indexedDB.open(this.DB_NAME, this.DB_VERSION);

      request.onerror = () => reject(request.error);
      request.onsuccess = () => resolve(request.result);

      request.onupgradeneeded = (event) => {
        const db = (event.target as IDBOpenDBRequest).result;
        if (!db.objectStoreNames.contains(this.STORE_NAME)) {
          const store = db.createObjectStore(this.STORE_NAME, { keyPath: 'address' });
          store.createIndex('timestamp', 'timestamp', { unique: false });
        }
      };
    });
  }

  // Save transactions to IndexedDB
  static async saveTransactionsToIndexedDB(address: string, transactions: Transaction[]): Promise<void> {
    try {
      const db = await this.initDB();
      const transaction = db.transaction([this.STORE_NAME], 'readwrite');
      const store = transaction.objectStore(this.STORE_NAME);

      const data = {
        address,
        transactions,
        timestamp: Date.now(),
        version: '1.0'
      };

      await new Promise((resolve, reject) => {
        const request = store.put(data);
        request.onsuccess = () => resolve(undefined);
        request.onerror = () => reject(request.error);
      });

      console.log(`Saved ${transactions.length} transactions to IndexedDB for ${address}`);
    } catch (error) {
      console.error('Error saving to IndexedDB:', error);
    }
  }

  // Load transactions from IndexedDB
  static async loadTransactionsFromIndexedDB(address: string): Promise<Transaction[] | null> {
    try {
      const db = await this.initDB();
      const transaction = db.transaction([this.STORE_NAME], 'readonly');
      const store = transaction.objectStore(this.STORE_NAME);

      return new Promise((resolve, reject) => {
        const request = store.get(address);
        request.onsuccess = () => {
          const data = request.result;
          if (data && Date.now() - data.timestamp < TransactionStorageService.CACHE_DURATION) {
            console.log(`Loaded ${data.transactions.length} transactions from IndexedDB for ${address}`);
            resolve(data.transactions);
          } else {
            resolve(null);
          }
        };
        request.onerror = () => reject(request.error);
      });
    } catch (error) {
      console.error('Error loading from IndexedDB:', error);
      return null;
    }
  }
}
