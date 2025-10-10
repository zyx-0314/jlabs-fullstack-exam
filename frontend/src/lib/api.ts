import axios from "axios";
import {
    SearchHistoryListResponse,
    SearchHistoryStats,
    searchHistoryListResponseSchema,
    searchHistoryStatsSchema
} from "./schemas";
import { searchCache } from "./cache";

export const api = axios.create({
    baseURL: process.env.NEXT_PUBLIC_API_URL,
    headers: {
        "Content-Type": "application/json",
        "Accept": "application/json",
    },
    timeout: 10000,
});

api.interceptors.request.use(
    (config) => {
        if (typeof window !== 'undefined') {
            const authStorage = localStorage.getItem('auth-storage');
            if (authStorage) {
                try {
                    const parsed = JSON.parse(authStorage);
                    const token = parsed.state?.token;
                    if (token && config.headers) {
                        config.headers.Authorization = `Bearer ${token}`;
                    }
                } catch (error) {
                    console.error('Error parsing auth storage:', error);
                }
            }
        }
        return config;
    },
    (error) => {
        return Promise.reject(error);
    }
);

api.interceptors.response.use(
    (response) => {
        return response;
    },
    (error) => {
        if (error.response?.status === 401) {
            console.log('401 Unauthorized - clearing auth state');

            if (typeof window !== 'undefined') {
                localStorage.removeItem('auth-storage');

                if (!window.location.pathname.includes('/login')) {
                    window.location.href = "/login";
                }
            }
        }
        return Promise.reject(error);
    }
);
export const searchHistoryApi = {
    getSearchHistory: async (params?: { per_page?: number; page?: number }) => {
        // Check cache first (only when requesting default list)
        const cached = searchCache.getHistory();
        if (cached && !params) {
            return cached;
        }

        try {
            const response = await api.get('/search-history', { params });
            const data = searchHistoryListResponseSchema.parse(response.data);

            // Cache the result only for default list
            if (!params || (params.per_page && params.per_page >= 50)) {
                searchCache.setHistory(data);
            }

            return data;
        } catch (error) {
            console.error('Search history API error:', error);
            throw error;
        }
    },

    getSearchHistoryStats: async (): Promise<SearchHistoryStats> => {
        // Check cache first
        const cached = searchCache.getStats() as SearchHistoryStats | null;
        if (cached) {
            return cached;
        }

        try {
            const response = await api.get('/search-history/stats');
            const data = searchHistoryStatsSchema.parse(response.data);

            // Cache the result
            searchCache.setStats(data);

            return data;
        } catch (error) {
            console.error('Search stats API error:', error);
            throw error;
        }
    },

    searchIP: async (ipAddress: string) => {
        // Check cache first for IP search results
        const cached = searchCache.getIPSearch(ipAddress);
        if (cached) {
            console.log('Returning cached IP search result for:', ipAddress);
            // Redirect to dashboard to show cached result
            return cached;
        }

        try {
            const response = await api.post('/search-history/search-ip', {
                ip_address: ipAddress
            });

            // Type assertion for the response data structure
            interface IPSearchResponse {
                data: {
                    geolocation: {
                        ip: string;
                        country: string;
                        region: string;
                        city: string;
                        lat: number;
                        lon: number;
                        isp: string;
                        timezone: string;
                    };
                    has_error: boolean;
                    error_message?: string;
                };
            }

            const typedResponse = response.data as IPSearchResponse;

            // Cache only the geolocation data if search was successful
            if (!typedResponse.data.has_error && typedResponse.data.geolocation) {
                const cacheData = {
                    ip: typedResponse.data.geolocation.ip,
                    country: typedResponse.data.geolocation.country,
                    region: typedResponse.data.geolocation.region,
                    city: typedResponse.data.geolocation.city,
                    latitude: typedResponse.data.geolocation.lat,
                    longitude: typedResponse.data.geolocation.lon,
                    isp: typedResponse.data.geolocation.isp,
                    timezone: typedResponse.data.geolocation.timezone,
                };
                searchCache.setIPSearch(ipAddress, cacheData);
            }

            // Invalidate history cache since we added a new entry
            searchCache.invalidateHistory();

            return typedResponse;
        } catch (error) {
            console.error('IP search API error:', error);
            throw error;
        }
    },

    delete: async (id: number) => {
        try {
            const response = await api.delete(`/search-history/${id}`);

            // Invalidate all search-related cache after deletion
            searchCache.invalidateAll();

            return response.data;
        } catch (error) {
            console.error('Delete API error:', error);
            throw error;
        }
    },
};

export const authApi = {
    checkAuth: async () => {
        const response = await api.get('/me');
        return response.data;
    },
};

export default api;