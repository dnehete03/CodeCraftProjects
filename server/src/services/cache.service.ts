import Redis from 'ioredis';

class CacheService {
  private redis: Redis | null = null;
  private memoryCache: Map<string, { value: any; expiry: number }> = new Map();
  private isRedisConnected = false;

  constructor() {
    const redisUrl = process.env.REDIS_URL || process.env.REDIS_HOST;
    if (redisUrl) {
      try {
        this.redis = new Redis(redisUrl, {
          lazyConnect: true,
          maxRetriesPerRequest: 1,
          retryStrategy: () => null, // Don't crash on connection fail
        });

        this.redis.on('connect', () => {
          this.isRedisConnected = true;
          console.log('[CacheService] Redis connected successfully.');
        });

        this.redis.on('error', (err) => {
          this.isRedisConnected = false;
          // Silently handle redis connection errors and use in-memory fallback
        });

        this.redis.connect().catch(() => {
          this.isRedisConnected = false;
        });
      } catch (e) {
        this.isRedisConnected = false;
      }
    }
  }

  /**
   * Get cached value by key
   */
  async get<T>(key: string): Promise<T | null> {
    if (this.isRedisConnected && this.redis) {
      try {
        const data = await this.redis.get(key);
        if (data) return JSON.parse(data);
      } catch (err) {
        // Fall back to memory cache
      }
    }

    // In-memory fallback
    const item = this.memoryCache.get(key);
    if (!item) return null;
    if (Date.now() > item.expiry) {
      this.memoryCache.delete(key);
      return null;
    }
    return item.value as T;
  }

  /**
   * Set cache with TTL in seconds
   */
  async set(key: string, value: any, ttlSeconds: number = 600): Promise<void> {
    const stringified = JSON.stringify(value);

    if (this.isRedisConnected && this.redis) {
      try {
        await this.redis.set(key, stringified, 'EX', ttlSeconds);
        return;
      } catch (err) {
        // Fall back to memory cache
      }
    }

    // In-memory fallback
    this.memoryCache.set(key, {
      value,
      expiry: Date.now() + ttlSeconds * 1000,
    });
  }

  /**
   * Delete key from cache
   */
  async del(key: string): Promise<void> {
    if (this.isRedisConnected && this.redis) {
      try {
        await this.redis.del(key);
      } catch (err) {}
    }
    this.memoryCache.delete(key);
  }

  /**
   * Clear cache pattern
   */
  async clearPattern(pattern: string): Promise<void> {
    if (this.isRedisConnected && this.redis) {
      try {
        const keys = await this.redis.keys(pattern);
        if (keys.length > 0) {
          await this.redis.del(...keys);
        }
      } catch (err) {}
    }

    const regex = new RegExp('^' + pattern.replace('*', '.*') + '$');
    for (const key of this.memoryCache.keys()) {
      if (regex.test(key)) {
        this.memoryCache.delete(key);
      }
    }
  }
}

export const cacheService = new CacheService();
