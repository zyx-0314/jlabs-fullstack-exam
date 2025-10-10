"use client";

import { useEffect, useState } from "react";
import { useRouter } from 'next/navigation'
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { History, MapPin, Globe, Trash2, ArrowLeft, ChevronLeft, ChevronRight } from "lucide-react";
import Link from "next/link";
import { useAuthStore } from "@/lib/store";
import AppHeader from "@/components/AppHeader";
import { formatDistanceToNow } from "date-fns";
import { toast } from 'sonner';

interface SearchHistoryItem {
    id: number;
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
}

export default function SearchHistoryPage() {
    const router = useRouter()
    const { user, isAuthenticated, initializeAuth } = useAuthStore();
    const [authValidating, setAuthValidating] = useState(true);
    const [selectedItems, setSelectedItems] = useState<number[]>([]);
    const [isDeleting, setIsDeleting] = useState(false);

    // Pagination state
    const [searchHistory, setSearchHistory] = useState<SearchHistoryItem[]>([]);
    const [currentPage, setCurrentPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const [totalItems, setTotalItems] = useState(0);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const itemsPerPage = 10;

    const fetchSearchHistory = async (page: number = 1) => {
        if (!isAuthenticated || !user) return;

        try {
            setIsLoading(true);
            setError(null);

            const { searchHistoryApi } = await import('@/lib/api');
            const response = await searchHistoryApi.getSearchHistory({
                per_page: itemsPerPage,
                page,
            });

            // Response matches SearchHistoryListResponse schema
            const respData = (response as any);

            setSearchHistory(respData.data || []);
            setCurrentPage(respData.meta?.current_page ?? page);
            setTotalPages(respData.meta?.last_page ?? 1);
            setTotalItems(respData.meta?.total ?? (respData.data?.length ?? 0));
        } catch (err) {
            console.error('Error fetching search history:', err);
            setError(err instanceof Error ? err.message : 'Failed to fetch search history');
        } finally {
            setIsLoading(false);
        }
    };

    const refetch = () => fetchSearchHistory(currentPage);

    useEffect(() => {
        const checkAuthentication = async () => {
            setAuthValidating(true);
            initializeAuth();

            if (user) {
                setAuthValidating(false);
                fetchSearchHistory(1);
                return;
            }

            router.push("/login");
            setAuthValidating(false);
        };

        checkAuthentication();
    }, [initializeAuth, router, user]);

    useEffect(() => {
        const checkAuthentication = async () => {
            setAuthValidating(true);
            initializeAuth();

            if (user) {
                setAuthValidating(false);
                fetchSearchHistory(1);
                return;
            }

            router.push("/login");
            setAuthValidating(false);
        };

        checkAuthentication();
    }, [initializeAuth, router, user]);

    const handleSelectAll = () => {
        if (selectedItems.length === searchHistory?.length) {
            setSelectedItems([]);
        } else {
            setSelectedItems(searchHistory?.map((item: SearchHistoryItem) => item.id) || []);
        }
    };

    const handleSelectItem = (id: number) => {
        setSelectedItems(prev =>
            prev.includes(id)
                ? prev.filter(itemId => itemId !== id)
                : [...prev, id]
        );
    };

    const handleBulkDelete = async () => {
        if (selectedItems.length === 0) return;

        setIsDeleting(true);
        try {
            const { searchHistoryApi } = await import('@/lib/api');

            // Delete selected items one by one
            for (const id of selectedItems) {
                await searchHistoryApi.delete(id);
            }

            // Clear selection and refresh
            setSelectedItems([]);
            refetch();

            toast.success(`Successfully deleted ${selectedItems.length} search ${selectedItems.length === 1 ? 'entry' : 'entries'}`);
        } catch (error) {
            console.error('Bulk delete error:', error);
            toast.error('Failed to delete some items. Please try again.');
        } finally {
            setIsDeleting(false);
        }
    };

    const reopen = (entry: any) => {
        // prefer the stored ip_address field, fall back to other common names
        const ip = entry?.ip_address ?? entry?.ip ?? entry?.query ?? '';
        if (!ip) return;
        // navigate to dashboard and pass ip as query param so dashboard will re-run the lookup
        router.push(`/dashboard?ip=${encodeURIComponent(ip)}`);
    }

    if (authValidating) {
        return (
            <div className="flex justify-center items-center bg-slate-50 dark:bg-slate-900 min-h-screen">
                <div className="text-center">
                    <div className="mx-auto border-indigo-600 border-b-2 rounded-full w-8 h-8 animate-spin"></div>
                    <p className="mt-2 text-slate-600 dark:text-slate-400">Validating authentication...</p>
                </div>
            </div>
        );
    }

    if (!isAuthenticated) {
        return (
            <div className="flex justify-center items-center bg-slate-50 dark:bg-slate-900 min-h-screen">
                <div className="text-center">
                    <p className="text-slate-600 dark:text-slate-400">Checking authentication...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="bg-slate-50 dark:bg-slate-900 min-h-screen">
            {/* Navigation */}
            <AppHeader />

            <div className="mx-auto px-4 sm:px-6 lg:px-8 py-6 max-w-7xl">
                {/* Header */}
                <div className="mb-6">
                    <div className="flex justify-between items-center mb-3">
                        <div className="flex items-center space-x-3">
                            <Link href="/dashboard">
                                <Button variant="ghost" size="sm">
                                    <ArrowLeft className="mr-2 w-4 h-4" />
                                    Back
                                </Button>
                            </Link>
                            <h1 className="font-bold text-slate-900 dark:text-white text-2xl">
                                Search History
                            </h1>
                        </div>
                        <p className="text-slate-600 dark:text-slate-400 text-sm">
                            {totalItems} total searches
                        </p>
                    </div>
                </div>

                {/* Bulk Actions */}
                {searchHistory?.length > 0 && (
                    <div className="flex justify-between items-center bg-white dark:bg-slate-800 mb-4 p-3 border rounded-lg">
                        <div className="flex items-center space-x-4">
                            <div className="flex items-center space-x-2">
                                <Checkbox
                                    id="select-all"
                                    checked={selectedItems.length === searchHistory.length}
                                    onCheckedChange={handleSelectAll}
                                />
                                <label htmlFor="select-all" className="font-medium text-slate-700 dark:text-slate-300 text-sm">
                                    Select All ({searchHistory.length})
                                </label>
                            </div>
                            {selectedItems.length > 0 && (
                                <span className="text-blue-600 dark:text-blue-400 text-sm">
                                    {selectedItems.length} selected
                                </span>
                            )}
                        </div>
                        {selectedItems.length > 0 && (
                            <Button
                                variant="destructive"
                                size="sm"
                                onClick={handleBulkDelete}
                                disabled={isDeleting}
                                className="bg-red-600 hover:bg-red-700"
                            >
                                <Trash2 className="mr-1 w-4 h-4" />
                                {isDeleting ? "Deleting..." : `Delete ${selectedItems.length}`}
                            </Button>
                        )}
                    </div>
                )}

                {/* Search History List */}
                <div className="space-y-2">
                    {isLoading ? (
                        <div className="bg-white dark:bg-slate-800 p-6 border rounded-lg text-center">
                            <div className="mx-auto border-indigo-600 border-b-2 rounded-full w-6 h-6 animate-spin"></div>
                            <p className="mt-2 text-slate-600 dark:text-slate-400 text-sm">Loading...</p>
                        </div>
                    ) : error ? (
                        <div className="bg-white dark:bg-slate-800 p-6 border border-red-200 dark:border-red-800 rounded-lg text-center">
                            <p className="text-red-600 dark:text-red-400 text-sm">Failed to load search history</p>
                            <Button onClick={refetch} variant="outline" size="sm" className="mt-2">
                                Try Again
                            </Button>
                        </div>
                    ) : !searchHistory?.length ? (
                        <div className="bg-white dark:bg-slate-800 p-8 border rounded-lg text-center">
                            <History className="mx-auto mb-3 w-10 h-10 text-slate-400" />
                            <h3 className="mb-2 font-semibold text-slate-900 dark:text-white">No Search History</h3>
                            <p className="mb-4 text-slate-600 dark:text-slate-400 text-sm">
                                You haven&apos;t performed any IP searches yet.
                            </p>
                            <Link href="/dashboard">
                                <Button size="sm" className="bg-indigo-600 hover:bg-indigo-700">
                                    Start Searching
                                </Button>
                            </Link>
                        </div>
                    ) : (
                        searchHistory.map((item: SearchHistoryItem) => (
                            <div key={item.id} className={`border rounded-lg p-3 transition-all ${selectedItems.includes(item.id) ? 'ring-2 ring-blue-500 bg-blue-50 dark:bg-blue-900/20' : 'bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700'}`}>
                                <div className="flex items-center space-x-3">
                                    {/* Checkbox */}
                                    <Checkbox
                                        id={`item-${item.id}`}
                                        checked={selectedItems.includes(item.id)}
                                        onCheckedChange={() => handleSelectItem(item.id)}
                                    />

                                    {/* Content - Single Row */}
                                    <div className="flex-1 min-w-0">
                                        <div className="flex justify-between items-center">
                                            {/* Left side - IP and Status */}
                                            <div className="flex items-center space-x-3">
                                                <span className="font-mono font-semibold text-slate-900 dark:text-white">
                                                    {item.ip_address}
                                                </span>
                                                {!item.country && !item.city && (
                                                    <span className="inline-flex items-center bg-amber-100 dark:bg-amber-900/30 px-2 py-0.5 rounded text-amber-800 dark:text-amber-200 text-xs">
                                                        Error
                                                    </span>
                                                )}
                                            </div>

                                            {/* Center - Location */}
                                            <div className="flex-1 px-4 text-center">
                                                <span className="text-slate-600 dark:text-slate-400 text-sm">
                                                    {[item.city, item.region, item.country].filter(Boolean).join(', ') || 'Unknown Location'}
                                                </span>
                                            </div>

                                            {/* Right side - Time and Actions */}
                                            <div className="flex items-center space-x-3">
                                                <span className="text-slate-500 dark:text-slate-400 text-xs">
                                                    {formatDistanceToNow(new Date(item.created_at), { addSuffix: true })}
                                                </span>

                                                {/* Compact Action Buttons */}
                                                {item.lat && item.lon && (
                                                    <div className="flex space-x-1">
                                                        <a
                                                            href={`https://www.google.com/maps?q=${item.lat},${item.lon}`}
                                                            target="_blank"
                                                            rel="noopener noreferrer"
                                                            className="inline-flex items-center bg-blue-100 hover:bg-blue-200 dark:bg-blue-900/30 dark:hover:bg-blue-900/50 px-2 py-1 rounded text-blue-600 hover:text-blue-800 dark:text-blue-400 text-xs transition-colors"
                                                            title="View on Google Maps"
                                                        >
                                                            <Globe className="w-3 h-3" />
                                                        </a>
                                                        <a
                                                            href={`https://www.openstreetmap.org/?mlat=${item.lat}&mlon=${item.lon}#map=10/${item.lat}/${item.lon}`}
                                                            target="_blank"
                                                            rel="noopener noreferrer"
                                                            className="inline-flex items-center bg-green-100 hover:bg-green-200 dark:bg-green-900/30 dark:hover:bg-green-900/50 px-2 py-1 rounded text-green-600 hover:text-green-800 dark:text-green-400 text-xs transition-colors"
                                                            title="View on OpenStreetMap"
                                                        >
                                                            <MapPin className="w-3 h-3" />
                                                        </a>
                                                    </div>
                                                )}

                                                {/* Reopen on dashboard (re-run lookup and redirect) */}
                                                <Button
                                                    variant="ghost"
                                                    size="sm"
                                                    onClick={() => reopen(item)}
                                                    className="inline-flex items-center px-2 py-1 text-xs"
                                                    title="Reopen on Dashboard"
                                                >
                                                    Reopen
                                                </Button>
                                            </div>
                                        </div>

                                        {/* Additional info row (condensed) */}
                                        {(item.isp || (item.lat && item.lon)) && (
                                            <div className="flex justify-between items-center mt-1 pt-1 border-slate-200 dark:border-slate-600 border-t">
                                                {item.isp && (
                                                    <span className="text-slate-500 dark:text-slate-400 text-xs">
                                                        ISP: {item.isp}
                                                    </span>
                                                )}
                                                {item.lat && item.lon && (
                                                    <span className="font-mono text-slate-500 dark:text-slate-400 text-xs">
                                                        {item.lat.toFixed(2)}, {item.lon.toFixed(2)}
                                                    </span>
                                                )}
                                            </div>
                                        )}
                                    </div>
                                </div>
                            </div>
                        ))
                    )}

                    {/* Pagination */}
                    {totalPages > 1 && searchHistory.length > 0 && (
                        <div className="flex justify-between items-center bg-white dark:bg-slate-800 mt-4 p-3 border rounded-lg">
                            <div className="text-slate-600 dark:text-slate-400 text-sm">
                                Showing {((currentPage - 1) * itemsPerPage) + 1}-{Math.min(currentPage * itemsPerPage, totalItems)} of {totalItems}
                            </div>
                            <div className="flex items-center space-x-1">
                                <Button
                                    variant="outline"
                                    size="sm"
                                    onClick={() => {
                                        const newPage = Math.max(1, currentPage - 1);
                                        setCurrentPage(newPage);
                                        fetchSearchHistory(newPage);
                                    }}
                                    disabled={currentPage === 1}
                                >
                                    <ChevronLeft className="w-4 h-4" />
                                </Button>

                                <div className="flex items-center space-x-1">
                                    {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                                        let pageNum;
                                        if (totalPages <= 5) {
                                            pageNum = i + 1;
                                        } else if (currentPage <= 3) {
                                            pageNum = i + 1;
                                        } else if (currentPage >= totalPages - 2) {
                                            pageNum = totalPages - 4 + i;
                                        } else {
                                            pageNum = currentPage - 2 + i;
                                        }

                                        return (
                                            <Button
                                                key={pageNum}
                                                variant={currentPage === pageNum ? "default" : "outline"}
                                                size="sm"
                                                onClick={() => {
                                                    setCurrentPage(pageNum);
                                                    fetchSearchHistory(pageNum);
                                                }}
                                                className="p-0 w-8 h-8 text-xs"
                                            >
                                                {pageNum}
                                            </Button>
                                        );
                                    })}
                                </div>

                                <Button
                                    variant="outline"
                                    size="sm"
                                    onClick={() => {
                                        const newPage = Math.min(totalPages, currentPage + 1);
                                        setCurrentPage(newPage);
                                        fetchSearchHistory(newPage);
                                    }}
                                    disabled={currentPage === totalPages}
                                >
                                    <ChevronRight className="w-4 h-4" />
                                </Button>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}