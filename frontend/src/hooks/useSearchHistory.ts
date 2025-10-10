import { useState, useEffect } from 'react';
import { searchHistoryApi } from '@/lib/api';
import { SearchHistory, SearchHistoryStats } from '@/lib/schemas';
import { useAuthStore } from '@/lib/store';
import { searchCache } from '@/lib/cache';

export const useSearchHistory = () => {
    const { isAuthenticated, user } = useAuthStore();
    const [searchHistory, setSearchHistory] = useState<SearchHistory[]>([]);
    const [stats, setStats] = useState<SearchHistoryStats['data'] | null>(null);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const fetchSearchHistory = async () => {
        if (!isAuthenticated || !user) {
            console.log('User not authenticated, skipping search history fetch');
            return;
        }

        try {
            setIsLoading(true);
            setError(null);

            console.log('Fetching search history for authenticated user:', user.email);

            const [historyResponse, statsResponse] = await Promise.all([
                searchHistoryApi.getSearchHistory({ per_page: 10 }),
                searchHistoryApi.getSearchHistoryStats(),
            ]);

            console.log('Search history fetched successfully:', historyResponse);

            setSearchHistory(historyResponse.data);
            setStats(statsResponse.data);
        } catch (err: unknown) {
            console.error('Error fetching search history:', err);

            // Type guard for axios error
            const isAxiosError = (error: unknown): error is { response: { status: number; data?: { message?: string } } } => {
                return error !== null && typeof error === 'object' && 'response' in error;
            };

            if (isAxiosError(err) && err.response?.status === 401) {
                console.log('401 error detected, will be handled by API interceptor');
                return;
            }

            const errorMessage = isAxiosError(err) ?
                err.response?.data?.message || 'Failed to fetch search history' :
                'Failed to fetch search history';
            setError(errorMessage);
        } finally {
            setIsLoading(false);
        }
    }; useEffect(() => {
        if (isAuthenticated && user && !error) {
            fetchSearchHistory();
        } else {
            setSearchHistory([]);
            setStats(null);
            if (!isAuthenticated) {
                setError(null);
            }
            setIsLoading(false);
        }
    }, [isAuthenticated, user, error]);

    const refetch = () => {
        // Clear cache when manually refetching
        searchCache.invalidateHistory();
        fetchSearchHistory();
    };

    const invalidateCache = () => {
        searchCache.invalidateAll();
        fetchSearchHistory();
    };

    return {
        searchHistory,
        stats,
        isLoading,
        error,
        refetch,
        invalidateCache,
    };
};