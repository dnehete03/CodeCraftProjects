import AsyncStorage from '@react-native-async-storage/async-storage';
import apiClient from '../api/client';
import NetworkService from '../network/network.service';

const QUEUE_STORAGE_KEY = '@codecraft_offline_queue';

export type OfflineOpType = 'CART_ADD' | 'CART_REMOVE' | 'WISHLIST_ADD' | 'WISHLIST_REMOVE';

export interface OfflineOperation {
  opId: string;
  type: OfflineOpType;
  payload: any;
  timestamp: number;
  retryCount: number;
}

class SyncService {
  private static instance: SyncService;
  private isSyncing: boolean = false;
  private syncListeners: Set<(isSyncing: boolean) => void> = new Set();

  private constructor() {
    // Automatically trigger queue sync when network transitions to online
    NetworkService.subscribe((isOnline) => {
      if (isOnline) {
        this.processQueue();
      }
    });
  }

  public static getInstance(): SyncService {
    if (!SyncService.instance) {
      SyncService.instance = new SyncService();
    }
    return SyncService.instance;
  }

  /**
   * Enqueue a safe offline mutation
   */
  public async enqueue(type: OfflineOpType, payload: any): Promise<OfflineOperation> {
    const op: OfflineOperation = {
      opId: `op_${Date.now()}_${Math.random().toString(36).substring(2, 8)}`,
      type,
      payload,
      timestamp: Date.now(),
      retryCount: 0,
    };

    try {
      const queue = await this.getQueue();
      // Avoid duplicate enqueue of identical operation
      const exists = queue.some(
        (item) =>
          item.type === type &&
          JSON.stringify(item.payload) === JSON.stringify(payload)
      );

      if (!exists) {
        queue.push(op);
        await AsyncStorage.setItem(QUEUE_STORAGE_KEY, JSON.stringify(queue));
        console.log(`[SyncService] Enqueued offline operation [${type}]:`, op.opId);
      }
    } catch (e: any) {
      console.warn('[SyncService] Failed to enqueue operation:', e.message);
    }

    return op;
  }

  /**
   * Get all queued operations
   */
  public async getQueue(): Promise<OfflineOperation[]> {
    try {
      const json = await AsyncStorage.getItem(QUEUE_STORAGE_KEY);
      return json ? JSON.parse(json) : [];
    } catch {
      return [];
    }
  }

  /**
   * Clear the entire queue (e.g. on user logout)
   */
  public async clearQueue(): Promise<void> {
    try {
      await AsyncStorage.removeItem(QUEUE_STORAGE_KEY);
    } catch (e: any) {
      console.warn('[SyncService] Failed to clear queue:', e.message);
    }
  }

  /**
   * Process all queued operations sequentially
   */
  public async processQueue(): Promise<void> {
    if (this.isSyncing || !NetworkService.getStatus()) {
      return;
    }

    this.isSyncing = true;
    this.notifyListeners(true);

    try {
      const queue = await this.getQueue();
      if (queue.length === 0) {
        this.isSyncing = false;
        this.notifyListeners(false);
        return;
      }

      console.log(`[SyncService] Processing ${queue.length} offline operations...`);
      const remaining: OfflineOperation[] = [];

      for (const op of queue) {
        // If network dropped mid-sync, keep remaining operations
        if (!NetworkService.getStatus()) {
          remaining.push(op);
          continue;
        }

        try {
          await this.executeOperation(op);
          console.log(`[SyncService] Operation executed successfully: [${op.type}] ${op.opId}`);
        } catch (err: any) {
          const status = err.response?.status;
          console.warn(`[SyncService] Operation failed: [${op.type}] ${op.opId}:`, err.message);

          if (status === 429) {
            // Rate-limited -> Pause and keep remaining
            remaining.push(op);
            break;
          } else if (op.retryCount < 3 && (!status || status >= 500)) {
            // Temporary server or network failure -> Increment retry
            remaining.push({ ...op, retryCount: op.retryCount + 1 });
          } else {
            // Client error (400, 404, 409) or exceeded 3 retries -> Safely discard to avoid queue blockage
            console.warn(`[SyncService] Discarding unrecoverable operation: [${op.type}] ${op.opId}`);
          }
        }
      }

      await AsyncStorage.setItem(QUEUE_STORAGE_KEY, JSON.stringify(remaining));
    } catch (e: any) {
      console.warn('[SyncService] Process queue error:', e.message);
    } finally {
      this.isSyncing = false;
      this.notifyListeners(false);
    }
  }

  /**
   * Execute single queued operation against backend API
   */
  private async executeOperation(op: OfflineOperation): Promise<void> {
    switch (op.type) {
      case 'CART_ADD':
        await apiClient.post('/student/cart', {
          projectId: op.payload.projectId,
          quantity: op.payload.quantity || 1,
        });
        break;

      case 'CART_REMOVE':
        await apiClient.delete(`/student/cart/${op.payload.itemId}`);
        break;

      case 'WISHLIST_ADD':
        await apiClient.post('/student/wishlist', {
          projectId: op.payload.projectId,
        });
        break;

      case 'WISHLIST_REMOVE':
        await apiClient.delete(`/student/wishlist/${op.payload.projectId}`);
        break;

      default:
        console.warn(`[SyncService] Unknown operation type: ${op.type}`);
    }
  }

  public subscribe(listener: (isSyncing: boolean) => void): () => void {
    this.syncListeners.add(listener);
    return () => this.syncListeners.delete(listener);
  }

  private notifyListeners(isSyncing: boolean) {
    for (const listener of this.syncListeners) {
      try {
        listener(isSyncing);
      } catch {
        // Ignore
      }
    }
  }
}

export default SyncService.getInstance();
