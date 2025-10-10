import axios from "axios";
import {
    SearchHistoryListResponse,
    SearchHistoryStats,
    searchHistoryListResponseSchema,
    searchHistoryStatsSchema
} from "./schemas";

export const api = axios.create({
    baseURL: process.env.NEXT_PUBLIC_API_URL,
    headers: {
        "Content-Type": "application/json",
        "Accept": "application/json",
    },
    timeout: 10000,
});

api.interceptors.request.use(
    (config: any) => {
        if (typeof window !== 'undefined') {
            const authStorage = localStorage.getItem('auth-storage');
            if (authStorage) {
                try {
                    const parsed = JSON.parse(authStorage);
                    const token = parsed.state?.token;
                    if (token) {
                        config.headers.Authorization = `Bearer ${token}`;
                    }
                } catch (error) {
                    console.error('Error parsing auth storage:', error);
                }
            }
        }
        return config;
    },
    (error: any) => {
        return Promise.reject(error);
    }
);

api.interceptors.response.use(
    (response: any) => {
        return response;
    },
    (error: any) => {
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
    getSearchHistory: async (params?: { per_page?: number }): Promise<SearchHistoryListResponse> => {
        const response = await api.get('/search-history', { params });
        return searchHistoryListResponseSchema.parse(response.data);
    },

    getSearchHistoryStats: async (): Promise<SearchHistoryStats> => {
        const response = await api.get('/search-history/stats');
        return searchHistoryStatsSchema.parse(response.data);
    },

    searchIP: async (ipAddress: string) => {
        const response = await api.post('/search-history/search-ip', {
            ip_address: ipAddress
        });
        return response.data;
    },
};

export const authApi = {
    checkAuth: async () => {
        const response = await api.get('/me');
        return response.data;
    },
};

export default api;