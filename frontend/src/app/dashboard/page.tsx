"use client";

import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Search, MapPin, History, Globe, Clock, Trash2 } from "lucide-react";
import Link from "next/link";
import { useAuthStore } from "@/lib/store";
import { useSearchHistory } from "@/hooks/useSearchHistory";
import AppHeader from "@/components/AppHeader";
import { formatDistanceToNow } from "date-fns";
import { searchCache } from "@/lib/cache";

// Types for cached IP search data
interface CachedIPSearchData {
    ip: string;
    country: string;
    region: string;
    city: string;
    latitude: number;
    longitude: number;
    isp: string;
    timezone: string;
}

// Interface for search result
interface SearchResult {
    data: {
        geolocation: {
            ip: string;
            city: string | null;
            region: string | null;
            country: string | null;
            lat: number | null;
            lon: number | null;
            isp: string | null;
            org?: string | null;
            timezone: string | null;
            postal?: string | null;
        };
        has_error: boolean;
        error_message?: string;
    };
}

export default function DashboardPage() {
    const router = useRouter();
    const searchParams = useSearchParams();
    const { user, isAuthenticated, initializeAuth } = useAuthStore();
    const { searchHistory, stats, isLoading: historyLoading, error: historyError, refetch } = useSearchHistory();
    const [ipAddress, setIpAddress] = useState("");
    const [isLoading, setIsLoading] = useState(false);
    const [authValidating, setAuthValidating] = useState(true);
    const [searchResult, setSearchResult] = useState<SearchResult | null>(null);
    const [searchError, setSearchError] = useState<string | null>(null);

    useEffect(() => {
        const checkAuthentication = async () => {
            setAuthValidating(true);
            initializeAuth();

            if (user) {
                setAuthValidating(false);
                return;
            }

            router.push("/login");
            setAuthValidating(false);
        };

        checkAuthentication();
    }, [initializeAuth, router, user]);

    // updated to accept an optional event and/or explicit ipArg
    const handleIPSearch = async (e?: React.FormEvent | null, ipArg?: string) => {
        if (e && typeof (e as React.FormEvent).preventDefault === 'function') {
            (e as React.FormEvent).preventDefault();
        }

        const targetIp = (ipArg ?? ipAddress).trim();

        if (!targetIp) {
            alert('Please enter an IP address');
            return;
        }

        setIsLoading(true);

        try {
            const { searchHistoryApi } = await import('@/lib/api');
            const result = await searchHistoryApi.searchIP(targetIp);

            // Type assertion since we know the structure from the API
            const typedResult = result as SearchResult;
            setSearchResult(typedResult);

            // Check if there was an error but still store the result
            if (typedResult.data.has_error) {
                setSearchError(typedResult.data.error_message || 'Unknown error occurred during IP lookup');
            } else {
                setSearchError(null);
            }

            // Clear the input only when this was a manual search (no ipArg)
            if (!ipArg) {
                setIpAddress('');
            }

            // Refresh search history to show the new entry
            refetch();

        } catch (error: unknown) {
            console.error('IP Search Error:', error);

            const isAxiosError = (err: unknown): err is { response?: { data?: { message?: string } }; message?: string } => {
                return err !== null && typeof err === 'object' && ('response' in err || 'message' in err);
            };

            let errorMessage = 'Failed to search IP address';

            if (isAxiosError(error)) {
                errorMessage = error.response?.data?.message || error.message || errorMessage;
            }

            setSearchError(`Request failed: ${errorMessage}`);
            setSearchResult(null);
        } finally {
            setIsLoading(false);
        }
    };

    const handleRevisitIP = async (ipAddr: string) => {
        // Check if we have cached data for this IP
        const cachedResult = searchCache.getIPSearch(ipAddr) as CachedIPSearchData | null;

        if (cachedResult) {
            console.log('Found cached result for IP:', ipAddr);

            // Transform cached data to match SearchResult interface
            const searchResult: SearchResult = {
                data: {
                    geolocation: {
                        ip: cachedResult.ip,
                        city: cachedResult.city,
                        region: cachedResult.region,
                        country: cachedResult.country,
                        lat: cachedResult.latitude,
                        lon: cachedResult.longitude,
                        isp: cachedResult.isp,
                        timezone: cachedResult.timezone,
                    },
                    has_error: false,
                }
            };

            // Show the cached data immediately
            setSearchResult(searchResult);
            setSearchError(null);

            // Add it to history again (revisit)
            try {
                const { searchHistoryApi } = await import('@/lib/api');
                await searchHistoryApi.searchIP(ipAddr);

                // Refresh search history to show the new entry
                refetch();

                console.log('IP revisited and added to history:', ipAddr);
            } catch (error) {
                console.error('Error revisiting IP:', error);
            }
        } else {
            // No cached data, perform search directly using the updated handler
            await handleIPSearch(null, ipAddr);
        }
    };

    // new effect: if the page receives ?ip=... perform the lookup automatically
    useEffect(() => {
        const ipParam = searchParams?.get('ip');
        if (ipParam) {
            handleRevisitIP(ipParam);
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [searchParams?.get('ip')]);

    const testAuth = async () => {
        try {
            const { authApi } = await import('@/lib/api');
            const result = await authApi.checkAuth();
            alert('Auth test successful: ' + JSON.stringify(result));
        } catch (error) {
            alert('Auth test failed: ' + error);
        }
    };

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

            <div className="mx-auto px-4 sm:px-6 lg:px-8 py-8 max-w-7xl">
                <div className="mb-8">
                    <h1 className="mb-2 font-bold text-slate-900 dark:text-white text-3xl">
                        IP Geolocation Tracker
                    </h1>
                    <p className="text-slate-600 dark:text-slate-400">
                        Enter an IP address to get detailed geolocation information
                    </p>
                </div>

                <div className="gap-8 grid lg:grid-cols-3">
                    {/* IP Search Form */}
                    <div className="lg:col-span-2">
                        <Card>
                            <CardHeader>
                                <CardTitle className="flex items-center">
                                    <Search className="mr-2 w-5 h-5 text-indigo-600" />
                                    IP Address Lookup
                                </CardTitle>
                                <CardDescription>
                                    Enter any valid IP address to retrieve geolocation data
                                </CardDescription>
                            </CardHeader>
                            <CardContent>
                                <form onSubmit={(e) => handleIPSearch(e)} className="space-y-4">
                                    <div>
                                        <Label htmlFor="ip" className="text-slate-700 dark:text-slate-300">
                                            IP Address
                                        </Label>
                                        <div className="flex gap-2 mt-1">
                                            <Input
                                                id="ip"
                                                type="text"
                                                placeholder="e.g., 8.8.8.8 or 192.168.1.1"
                                                value={ipAddress}
                                                onChange={(e) => setIpAddress(e.target.value)}
                                                className="border-slate-300 dark:border-slate-600"
                                                required
                                            />
                                            <Button
                                                type="submit"
                                                disabled={isLoading}
                                                className="bg-indigo-600 hover:bg-indigo-700"
                                            >
                                                {isLoading ? "Searching..." : "Search"}
                                            </Button>
                                            {(searchResult || searchError) && (
                                                <Button
                                                    type="button"
                                                    variant="outline"
                                                    size="default"
                                                    onClick={() => {
                                                        setSearchResult(null);
                                                        setSearchError(null);
                                                        setIpAddress('');
                                                    }}
                                                    className="border-slate-300 dark:border-slate-600 hover:border-red-300 dark:hover:border-red-500 text-slate-600 hover:text-red-600 dark:hover:text-red-400 dark:text-slate-400"
                                                    title="Clear search results"
                                                >
                                                    <Trash2 className="w-4 h-4" />
                                                </Button>
                                            )}
                                        </div>
                                    </div>
                                </form>

                                {/* Demo IP Buttons */}
                                <div className="bg-blue-50 dark:bg-blue-900/20 mt-6 p-4 border border-blue-200 dark:border-blue-800 rounded-lg">
                                    <h4 className="mb-3 font-medium text-blue-800 dark:text-blue-200">
                                        🧪 Demo IP Addresses
                                    </h4>
                                    <p className="mb-4 text-blue-700 dark:text-blue-300 text-sm">
                                        Click any button below to test IP geolocation with popular public IP addresses:
                                    </p>
                                    <div className="gap-2 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
                                        <Button
                                            variant="outline"
                                            size="sm"
                                            onClick={() => setIpAddress("8.8.8.8")}
                                            className="justify-start text-left"
                                            disabled={isLoading}
                                        >
                                            <span className="font-mono text-blue-600 dark:text-blue-400">8.8.8.8</span>
                                            <span className="ml-2 text-slate-600 dark:text-slate-400 text-xs">Google DNS</span>
                                        </Button>
                                        <Button
                                            variant="outline"
                                            size="sm"
                                            onClick={() => setIpAddress("1.1.1.1")}
                                            className="justify-start text-left"
                                            disabled={isLoading}
                                        >
                                            <span className="font-mono text-blue-600 dark:text-blue-400">1.1.1.1</span>
                                            <span className="ml-2 text-slate-600 dark:text-slate-400 text-xs">Cloudflare DNS</span>
                                        </Button>
                                        <Button
                                            variant="outline"
                                            size="sm"
                                            onClick={() => setIpAddress("208.67.222.222")}
                                            className="justify-start text-left"
                                            disabled={isLoading}
                                        >
                                            <span className="font-mono text-blue-600 dark:text-blue-400">208.67.222.222</span>
                                            <span className="ml-2 text-slate-600 dark:text-slate-400 text-xs">OpenDNS</span>
                                        </Button>
                                        <Button
                                            variant="outline"
                                            size="sm"
                                            onClick={() => setIpAddress("134.195.196.26")}
                                            className="justify-start text-left"
                                            disabled={isLoading}
                                        >
                                            <span className="font-mono text-blue-600 dark:text-blue-400">134.195.196.26</span>
                                            <span className="ml-2 text-slate-600 dark:text-slate-400 text-xs">MIT Server</span>
                                        </Button>
                                        <Button
                                            variant="outline"
                                            size="sm"
                                            onClick={() => setIpAddress("142.250.191.14")}
                                            className="justify-start col-span-full sm:col-span-1 lg:col-span-full xl:col-span-1 text-left"
                                            disabled={isLoading}
                                        >
                                            <span className="font-mono text-blue-600 dark:text-blue-400">142.250.191.14</span>
                                            <span className="ml-2 text-slate-600 dark:text-slate-400 text-xs">Google Search</span>
                                        </Button>
                                    </div>
                                    <p className="mt-3 text-blue-600 dark:text-blue-400 text-xs">
                                        {'💡 Tip: Click a demo IP to populate the input field, then click "Search" to test the geolocation feature.'}
                                    </p>
                                </div>
                            </CardContent>
                        </Card>

                        {/* Error Information Section */}
                        {searchError && (
                            <Card className="border-amber-200 dark:border-amber-800">
                                <CardHeader className="bg-amber-50 dark:bg-amber-900/20">
                                    <CardTitle className="flex items-center text-amber-800 dark:text-amber-200">
                                        <Search className="mr-2 w-5 h-5" />
                                        Search Error Information
                                    </CardTitle>
                                    <CardDescription className="text-amber-700 dark:text-amber-300">
                                        The IP search encountered an issue but was still recorded in your history
                                    </CardDescription>
                                </CardHeader>
                                <CardContent className="bg-amber-50 dark:bg-amber-900/20 p-4">
                                    <div className="space-y-3">
                                        <div className="flex items-start space-x-3">
                                            <div className="flex flex-shrink-0 justify-center items-center bg-amber-100 dark:bg-amber-800 rounded-full w-6 h-6">
                                                <span className="text-amber-600 dark:text-amber-300 text-sm">⚠️</span>
                                            </div>
                                            <div className="flex-1">
                                                <h4 className="font-medium text-amber-800 dark:text-amber-200 text-sm">
                                                    Error Details
                                                </h4>
                                                <p className="mt-1 text-amber-700 dark:text-amber-300 text-sm">
                                                    {searchError}
                                                </p>
                                            </div>
                                        </div>

                                        <div className="bg-amber-100 dark:bg-amber-800/50 p-3 rounded-lg">
                                            <p className="text-amber-800 dark:text-amber-200 text-sm">
                                                📝 <strong>Note:</strong> This search attempt has been saved to your history for tracking purposes,
                                                even though the geolocation data could not be retrieved.
                                            </p>
                                        </div>

                                        <div className="flex justify-end">
                                            <Button
                                                variant="outline"
                                                size="sm"
                                                onClick={() => setSearchError(null)}
                                                className="hover:bg-amber-100 dark:hover:bg-amber-800/50 border-amber-300 dark:border-amber-600 text-amber-700 dark:text-amber-300"
                                            >
                                                Dismiss
                                            </Button>
                                        </div>
                                    </div>
                                </CardContent>
                            </Card>
                        )}

                        {/* Search Results Section */}
                        {searchResult && !searchResult.data.has_error && (
                            <Card>
                                <CardHeader>
                                    <CardTitle className="flex items-center">
                                        <Globe className="mr-2 w-5 h-5 text-green-600" />
                                        IP Geolocation Details
                                    </CardTitle>
                                    <CardDescription>
                                        Location information for {searchResult.data.geolocation?.ip}
                                    </CardDescription>
                                </CardHeader>
                                <CardContent className="space-y-6">
                                    {/* Location Details */}
                                    <div className="gap-4 grid grid-cols-1 md:grid-cols-2">
                                        <div className="space-y-3">
                                            <h4 className="flex items-center font-semibold text-slate-900 dark:text-white">
                                                <MapPin className="mr-2 w-4 h-4 text-blue-600" />
                                                Location
                                            </h4>
                                            <div className="space-y-2 text-sm">
                                                <div className="flex justify-between">
                                                    <span className="text-slate-600 dark:text-slate-400">IP Address:</span>
                                                    <span className="font-mono text-slate-900 dark:text-white">{searchResult.data.geolocation?.ip}</span>
                                                </div>
                                                <div className="flex justify-between">
                                                    <span className="text-slate-600 dark:text-slate-400">City:</span>
                                                    <span className="text-slate-900 dark:text-white">{searchResult.data.geolocation?.city || 'Unknown'}</span>
                                                </div>
                                                <div className="flex justify-between">
                                                    <span className="text-slate-600 dark:text-slate-400">Region:</span>
                                                    <span className="text-slate-900 dark:text-white">{searchResult.data.geolocation?.region || 'Unknown'}</span>
                                                </div>
                                                <div className="flex justify-between">
                                                    <span className="text-slate-600 dark:text-slate-400">Country:</span>
                                                    <span className="text-slate-900 dark:text-white">{searchResult.data.geolocation?.country || 'Unknown'}</span>
                                                </div>
                                                <div className="flex justify-between">
                                                    <span className="text-slate-600 dark:text-slate-400">Coordinates:</span>
                                                    <span className="text-slate-900 dark:text-white">
                                                        {searchResult.data.geolocation?.lat && searchResult.data.geolocation?.lon
                                                            ? `${searchResult.data.geolocation.lat}, ${searchResult.data.geolocation.lon}`
                                                            : 'Unknown'
                                                        }
                                                    </span>
                                                </div>
                                            </div>
                                        </div>

                                        <div className="space-y-3">
                                            <h4 className="flex items-center font-semibold text-slate-900 dark:text-white">
                                                <Globe className="mr-2 w-4 h-4 text-green-600" />
                                                Network Info
                                            </h4>
                                            <div className="space-y-2 text-sm">
                                                <div className="flex justify-between">
                                                    <span className="text-slate-600 dark:text-slate-400">ISP:</span>
                                                    <span className="text-slate-900 dark:text-white">{searchResult.data.geolocation?.isp || 'Unknown'}</span>
                                                </div>
                                                <div className="flex justify-between">
                                                    <span className="text-slate-600 dark:text-slate-400">Organization:</span>
                                                    <span className="text-slate-900 dark:text-white">{searchResult.data.geolocation?.org || 'Unknown'}</span>
                                                </div>
                                                <div className="flex justify-between">
                                                    <span className="text-slate-600 dark:text-slate-400">Timezone:</span>
                                                    <span className="text-slate-900 dark:text-white">{searchResult.data.geolocation?.timezone || 'Unknown'}</span>
                                                </div>
                                                <div className="flex justify-between">
                                                    <span className="text-slate-600 dark:text-slate-400">Postal Code:</span>
                                                    <span className="text-slate-900 dark:text-white">{searchResult.data.geolocation?.postal || 'Unknown'}</span>
                                                </div>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Map Section */}
                                    {searchResult.data.geolocation?.lat && searchResult.data.geolocation?.lon && (
                                        <div className="pt-6 border-t">
                                            <h4 className="flex items-center mb-4 font-semibold text-slate-900 dark:text-white">
                                                <MapPin className="mr-2 w-4 h-4 text-red-600" />
                                                Map Location - {searchResult.data.geolocation.city}, {searchResult.data.geolocation.country}
                                            </h4>

                                            {/* Map Container */}
                                            <div className="space-y-4">
                                                {/* Google Maps Embed */}
                                                <div className="bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg aspect-video overflow-hidden">
                                                    <iframe
                                                        width="100%"
                                                        height="100%"
                                                        frameBorder="0"
                                                        scrolling="no"
                                                        marginHeight={0}
                                                        marginWidth={0}
                                                        loading="lazy"
                                                        allowFullScreen
                                                        src={`https://maps.google.com/maps?width=100%&height=100%&hl=en&q=${searchResult.data.geolocation.lat},${searchResult.data.geolocation.lon}+(IP+${searchResult.data.geolocation.ip})&t=&z=10&ie=UTF8&iwloc=B&output=embed`}
                                                        title={`Map showing location of IP ${searchResult.data.geolocation.ip}`}
                                                        onError={(e) => {
                                                            console.log('Map iframe failed to load:', e);
                                                        }}
                                                    ></iframe>
                                                </div>

                                                {/* Coordinates Display */}
                                                <div className="bg-slate-50 dark:bg-slate-800 p-3 rounded-lg">
                                                    <p className="text-slate-600 dark:text-slate-400 text-sm text-center">
                                                        📍 Coordinates: <span className="font-mono text-slate-900 dark:text-white">
                                                            {searchResult.data.geolocation.lat}, {searchResult.data.geolocation.lon}
                                                        </span>
                                                    </p>
                                                </div>

                                                {/* Map Links */}
                                                <div className="flex flex-wrap justify-center gap-4">
                                                    <a
                                                        href={`https://www.google.com/maps?q=${searchResult.data.geolocation.lat},${searchResult.data.geolocation.lon}`}
                                                        target="_blank"
                                                        rel="noopener noreferrer"
                                                        className="inline-flex items-center bg-blue-50 hover:bg-blue-100 dark:bg-blue-900/20 dark:hover:bg-blue-900/30 px-3 py-2 rounded-lg text-blue-600 hover:text-blue-800 dark:hover:text-blue-300 dark:text-blue-400 text-sm transition-colors"
                                                    >
                                                        <Globe className="mr-2 w-4 h-4" />
                                                        Open in Google Maps
                                                    </a>
                                                    <a
                                                        href={`https://www.openstreetmap.org/?mlat=${searchResult.data.geolocation.lat}&mlon=${searchResult.data.geolocation.lon}#map=10/${searchResult.data.geolocation.lat}/${searchResult.data.geolocation.lon}`}
                                                        target="_blank"
                                                        rel="noopener noreferrer"
                                                        className="inline-flex items-center bg-green-50 hover:bg-green-100 dark:bg-green-900/20 dark:hover:bg-green-900/30 px-3 py-2 rounded-lg text-green-600 hover:text-green-800 dark:hover:text-green-300 dark:text-green-400 text-sm transition-colors"
                                                    >
                                                        <MapPin className="mr-2 w-4 h-4" />
                                                        Open in OpenStreetMap
                                                    </a>
                                                </div>
                                            </div>
                                        </div>
                                    )}

                                    {/* Close Button */}
                                    <div className="pt-4 border-t">
                                        <Button
                                            variant="outline"
                                            size="sm"
                                            onClick={() => {
                                                setSearchResult(null);
                                                setSearchError(null);
                                            }}
                                            className="w-full"
                                        >
                                            Close Details
                                        </Button>
                                    </div>
                                </CardContent>
                            </Card>
                        )}
                    </div>

                    {/* Quick Stats */}
                    <div className="space-y-6">
                        <Card>
                            <CardHeader>
                                <CardTitle className="flex justify-between items-center">
                                    <div className="flex items-center">
                                        <MapPin className="mr-2 w-5 h-5 text-emerald-500" />
                                        Quick Stats
                                    </div>
                                    <Button
                                        variant="ghost"
                                        size="sm"
                                        onClick={refetch}
                                        disabled={historyLoading}
                                        className="p-0 w-8 h-8"
                                    >
                                        <Search className={`w-4 h-4 ${historyLoading ? 'animate-spin' : ''}`} />
                                    </Button>
                                </CardTitle>
                            </CardHeader>
                            <CardContent>
                                {historyLoading ? (
                                    <div className="space-y-4">
                                        <div className="flex justify-between">
                                            <span className="text-slate-600 dark:text-slate-400">Loading...</span>
                                        </div>
                                    </div>
                                ) : historyError ? (
                                    <div className="py-4 text-center">
                                        <p className="text-red-500 text-sm">{historyError}</p>
                                        <Button
                                            variant="outline"
                                            size="sm"
                                            onClick={refetch}
                                            className="mt-2"
                                        >
                                            Retry
                                        </Button>
                                    </div>
                                ) : (
                                    <div className="space-y-4">
                                        <div className="flex justify-between">
                                            <span className="text-slate-600 dark:text-slate-400">Total Searches</span>
                                            <span className="font-semibold text-slate-900 dark:text-white">
                                                {stats?.total_searches || 0}
                                            </span>
                                        </div>
                                        <div className="flex justify-between">
                                            <span className="text-slate-600 dark:text-slate-400">Unique IPs</span>
                                            <span className="font-semibold text-slate-900 dark:text-white">
                                                {stats?.unique_ips || 0}
                                            </span>
                                        </div>
                                        <div className="flex justify-between">
                                            <span className="text-slate-600 dark:text-slate-400">Countries Found</span>
                                            <span className="font-semibold text-slate-900 dark:text-white">
                                                {stats?.top_countries?.length || 0}
                                            </span>
                                        </div>
                                        {stats && stats.total_searches > 0 && (
                                            <div className="pt-2 border-slate-200 dark:border-slate-700 border-t">
                                                <p className="text-slate-500 dark:text-slate-400 text-xs">
                                                    Data updated just now
                                                </p>
                                            </div>
                                        )}
                                    </div>
                                )}
                            </CardContent>
                        </Card>

                        <Card>
                            <CardHeader>
                                <CardTitle className="flex justify-between items-center">
                                    <div className="flex items-center">
                                        <History className="mr-2 w-5 h-5 text-slate-600" />
                                        Recent Searches
                                    </div>
                                    <Link href="/search-history">
                                        <Button variant="ghost" size="sm" className="text-slate-600 hover:text-slate-900 dark:hover:text-slate-100 dark:text-slate-400">
                                            View All
                                        </Button>
                                    </Link>
                                </CardTitle>
                            </CardHeader>
                            <CardContent>
                                {historyLoading ? (
                                    <div className="py-8 text-center">
                                        <div className="mx-auto border-slate-600 border-b-2 rounded-full w-8 h-8 animate-spin"></div>
                                        <p className="mt-2 text-slate-500 dark:text-slate-400 text-sm">
                                            Loading search history...
                                        </p>
                                    </div>
                                ) : historyError ? (
                                    <div className="py-8 text-center">
                                        <History className="mx-auto mb-3 w-12 h-12 text-red-300" />
                                        <p className="text-red-500 text-sm">{historyError}</p>
                                        <Button
                                            variant="outline"
                                            size="sm"
                                            onClick={refetch}
                                            className="mt-2"
                                        >
                                            Try Again
                                        </Button>
                                    </div>
                                ) : searchHistory.length === 0 ? (
                                    <div className="py-8 text-center">
                                        <History className="mx-auto mb-3 w-12 h-12 text-slate-300 dark:text-slate-600" />
                                        <p className="text-slate-500 dark:text-slate-400 text-sm">
                                            No search history yet
                                        </p>
                                        <p className="mt-1 text-slate-400 dark:text-slate-500 text-xs">
                                            Start by searching for an IP address
                                        </p>
                                    </div>
                                ) : (
                                    <div className="space-y-3">
                                        {searchHistory.slice(0, 5).map((search) => (
                                            <div
                                                key={search.id}
                                                className="flex justify-between items-center bg-slate-50 hover:bg-blue-50 dark:bg-slate-800 dark:hover:bg-blue-900/20 p-3 border border-slate-200 dark:border-slate-700 hover:border-blue-300 dark:hover:border-blue-600 rounded-lg transition-all cursor-pointer"
                                                onClick={() => handleRevisitIP(search.ip_address)}
                                                title="Click to revisit this IP search"
                                            >
                                                <div className="flex-1 min-w-0">
                                                    <div className="flex items-center gap-2 mb-1">
                                                        <Globe className="w-4 h-4 text-blue-500" />
                                                        <span className="font-mono font-medium text-slate-900 dark:text-white text-sm truncate">
                                                            {search.ip_address}
                                                        </span>
                                                        {!!searchCache.getIPSearch(search.ip_address) && (
                                                            <span className="inline-flex items-center bg-green-100 dark:bg-green-900/30 px-1.5 py-0.5 rounded font-medium text-green-800 dark:text-green-200 text-xs">
                                                                Cached
                                                            </span>
                                                        )}
                                                    </div>
                                                    <div className="flex items-center gap-1 text-slate-600 dark:text-slate-400 text-xs">
                                                        {search.city && search.country ? (
                                                            <>
                                                                <MapPin className="w-3 h-3" />
                                                                <span className="truncate">
                                                                    {search.city}, {search.country}
                                                                </span>
                                                            </>
                                                        ) : search.country ? (
                                                            <>
                                                                <MapPin className="w-3 h-3" />
                                                                <span className="truncate">{search.country}</span>
                                                            </>
                                                        ) : (
                                                            <span className="text-slate-400">No location data</span>
                                                        )}
                                                    </div>
                                                    <div className="flex items-center gap-1 mt-1 text-slate-500 dark:text-slate-500 text-xs">
                                                        <Clock className="w-3 h-3" />
                                                        <span>
                                                            {formatDistanceToNow(new Date(search.created_at), { addSuffix: true })}
                                                        </span>
                                                    </div>
                                                </div>
                                            </div>
                                        ))}
                                        {searchHistory.length > 5 && (
                                            <div className="pt-2 text-center">
                                                <Link href="/search-history">
                                                    <Button variant="outline" size="sm">
                                                        View All ({searchHistory.length})
                                                    </Button>
                                                </Link>
                                            </div>
                                        )}
                                    </div>
                                )}
                            </CardContent>
                        </Card>
                    </div>
                </div>
            </div>
        </div>
    );
}
