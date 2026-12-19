import Config from '../../config/env';

export type NetworkStatusListener = (isOnline: boolean) => void;

class NetworkService {
  private static instance: NetworkService;
  private isOnline: boolean = true;
  private isChecking: boolean = false;
  private listeners: Set<NetworkStatusListener> = new Set();
  private checkInterval: NodeJS.Timeout | null = null;
  private consecutiveFailures: number = 0;

  private constructor() {
    this.startHeartbeat();
  }

  public static getInstance(): NetworkService {
    if (!NetworkService.instance) {
      NetworkService.instance = new NetworkService();
    }
    return NetworkService.instance;
  }

  /**
   * Check connection against backend health endpoint
   */
  public async checkConnection(): Promise<boolean> {
    if (this.isChecking) return this.isOnline;
    this.isChecking = true;

    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 4000);

      // Perform lightweight ping to /health
      const healthUrl = `${Config.API_URL.replace(/\/api\/v1\/?$/, '')}/api/v1/health`;
      const response = await fetch(healthUrl, {
        method: 'GET',
        headers: { 'Cache-Control': 'no-cache' },
        signal: controller.signal,
      }).catch(() => null);

      clearTimeout(timeoutId);

      const reachable = !!response && (response.ok || response.status === 304 || response.status === 401);

      if (reachable) {
        this.consecutiveFailures = 0;
        this.updateStatus(true);
      } else {
        this.consecutiveFailures++;
        // Consider offline if 1 or more consecutive ping failures
        if (this.consecutiveFailures >= 1) {
          this.updateStatus(false);
        }
      }
    } catch {
      this.consecutiveFailures++;
      this.updateStatus(false);
    } finally {
      this.isChecking = false;
    }

    return this.isOnline;
  }

  /**
   * Signal a network error detected from API interceptors
   */
  public reportNetworkError() {
    this.consecutiveFailures++;
    this.updateStatus(false);
  }

  /**
   * Signal a successful API response
   */
  public reportNetworkSuccess() {
    this.consecutiveFailures = 0;
    this.updateStatus(true);
  }

  private updateStatus(newStatus: boolean) {
    if (this.isOnline !== newStatus) {
      this.isOnline = newStatus;
      console.log(`[NetworkService] Network connectivity changed -> ${newStatus ? 'ONLINE' : 'OFFLINE'}`);
      this.notifyListeners();
    }
  }

  public getStatus(): boolean {
    return this.isOnline;
  }

  public subscribe(listener: NetworkStatusListener): () => void {
    this.listeners.add(listener);
    // Emit initial status
    listener(this.isOnline);
    return () => {
      this.listeners.delete(listener);
    };
  }

  private notifyListeners() {
    for (const listener of this.listeners) {
      try {
        listener(this.isOnline);
      } catch (err) {
        console.warn('[NetworkService] Listener notification error:', err);
      }
    }
  }

  private startHeartbeat() {
    // Check every 10 seconds in foreground
    this.checkInterval = setInterval(() => {
      this.checkConnection();
    }, 10000);
  }

  public destroy() {
    if (this.checkInterval) {
      clearInterval(this.checkInterval);
      this.checkInterval = null;
    }
    this.listeners.clear();
  }
}

export default NetworkService.getInstance();
