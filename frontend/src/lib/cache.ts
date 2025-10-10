interface CacheEntry<T> {
    data: T;
    timestamp: number;
    expiresAt: number;
}

interface CacheOptions {
    ttl?: number; // Time to live in milliseconds
    key?: string;
}

class CacheManager {
    private cache = new Map<string, CacheEntry<unknown>>();
    private defaultTTL = 5 * 60 * 1000; // 5 minutes

    set<T>(key: string, data: T, options: CacheOptions = {}): void {
        const ttl = options.ttl || this.defaultTTL;
        const now = Date.now();

        this.cache.set(key, {
            data,
            timestamp: now,
            expiresAt: now + ttl
        });
    }

    get<T>(key: string): T | null {
        const entry = this.cache.get(key);

        if (!entry) {
            return null;
        }

        if (Date.now() > entry.expiresAt) {
            this.cache.delete(key);
            return null;
        }

        return entry.data as T;
    }

    has(key: string): boolean {
        const entry = this.cache.get(key);

        if (!entry) {
            return false;
        }

        if (Date.now() > entry.expiresAt) {
            this.cache.delete(key);
            return false;
        }

        return true;
    }

    invalidate(key: string): void {
        this.cache.delete(key);
    }

    invalidatePattern(pattern: string): void {
        const keys = Array.from(this.cache.keys());
        keys.forEach(key => {
            if (key.includes(pattern)) {
                this.cache.delete(key);
            }
        });
    }

    clear(): void {
        this.cache.clear();
    }

    getSize(): number {
        return this.cache.size;
    }

    // Clean expired entries
    cleanup(): void {
        const now = Date.now();
        for (const [key, entry] of this.cache.entries()) {
            if (now > entry.expiresAt) {
                this.cache.delete(key);
            }
        }
    }
}

// Create a singleton instance
export const cacheManager = new CacheManager();

// Cache keys for different data types
export const CACHE_KEYS = {
    SEARCH_HISTORY: 'search_history',
    SEARCH_STATS: 'search_stats',
    IP_SEARCH: (ip: string) => `ip_search_${ip}`,
    USER_PROFILE: 'user_profile',
} as const;

// Types for cached data (matching the API schemas)
interface SearchHistoryData {
    message: string;
    data: Array<{
        id: number;
        user_id: number;
        ip_address: string;
        country: string | null;
        region: string | null;
        city: string | null;
        lat: number | null;
        lon: number | null;
        isp: string | null;
        timezone: string | null;
        created_at: string;
        updated_at: string;
        user?: {
            id: number;
            first_name: string;
            last_name: string;
            email: string;
        };
    }>;
    meta: {
        current_page: number;
        per_page: number;
        total: number;
        last_page: number;
        from: number | null;
        to: number | null;
    };
}

interface SearchStatsData {
    message: string;
    data: {
        total_searches: number;
        unique_ips: number;
        top_countries: Array<{
            country: string;
            count: number;
        }>;
        recent_searches: Array<{
            ip_address: string;
            country: string | null;
            city: string | null;
            created_at: string;
        }>;
    };
}

interface IPSearchData {
    ip: string;
    country: string;
    region: string;
    city: string;
    latitude: number;
    longitude: number;
    isp: string;
    timezone: string;
}

// Utility functions for specific cache operations
export const searchCache = {
    getHistory: () => cacheManager.get<SearchHistoryData>(CACHE_KEYS.SEARCH_HISTORY),
    setHistory: (data: SearchHistoryData) => cacheManager.set(CACHE_KEYS.SEARCH_HISTORY, data),

    getStats: () => cacheManager.get<SearchStatsData>(CACHE_KEYS.SEARCH_STATS),
    setStats: (data: SearchStatsData) => cacheManager.set(CACHE_KEYS.SEARCH_STATS, data),

    getIPSearch: (ip: string) => cacheManager.get<IPSearchData>(CACHE_KEYS.IP_SEARCH(ip)),
    setIPSearch: (ip: string, data: IPSearchData) => cacheManager.set(CACHE_KEYS.IP_SEARCH(ip), data, { ttl: 30 * 60 * 1000 }), // 30 minutes for IP searches

    invalidateAll: () => {
        cacheManager.invalidatePattern('search_');
        cacheManager.invalidatePattern('ip_search_');
    },

    invalidateHistory: () => {
        cacheManager.invalidate(CACHE_KEYS.SEARCH_HISTORY);
        cacheManager.invalidate(CACHE_KEYS.SEARCH_STATS);
    }
};

// Auto cleanup every 5 minutes
setInterval(() => {
    cacheManager.cleanup();
}, 5 * 60 * 1000);

export default cacheManager;