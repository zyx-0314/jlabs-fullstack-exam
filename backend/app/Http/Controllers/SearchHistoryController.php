<?php

namespace App\Http\Controllers;

use App\Models\SearchHistory;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;
use Illuminate\Validation\ValidationException;

class SearchHistoryController extends Controller
{
    /**
     * Store a new IP search in the history
     *
     * @param Request $request
     * @return JsonResponse
     */
    public function store(Request $request): JsonResponse
    {
        try {
            $validated = $request->validate([
                'ip_address' => 'required|ip',
                'country' => 'nullable|string|max:255',
                'region' => 'nullable|string|max:255',
                'city' => 'nullable|string|max:255',
                'lat' => 'nullable|numeric|between:-90,90',
                'lon' => 'nullable|numeric|between:-180,180',
                'isp' => 'nullable|string|max:255',
                'timezone' => 'nullable|string|max:255',
            ]);

            $validated['user_id'] = Auth::id();

            $searchHistory = SearchHistory::create($validated);

            return response()->json([
                'message' => 'Search history created successfully',
                'data' => $searchHistory->load('user:id,first_name,last_name,email')
            ], 201);
        } catch (ValidationException $e) {
            return response()->json([
                'message' => 'Validation failed',
                'errors' => $e->errors()
            ], 422);
        } catch (\Exception $e) {
            return response()->json([
                'message' => 'Failed to create search history',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Perform IP geolocation lookup and store the result
     *
     * @param Request $request
     * @return JsonResponse
     */
    public function searchIP(Request $request): JsonResponse
    {
        try {
            $validated = $request->validate([
                'ip_address' => 'required|ip',
            ]);

            $ipAddress = $validated['ip_address'];

            // Use a free IP geolocation service (ipapi.co)
            // Use HTTPS, add a small retry and timeout. Catch exceptions so we can log and return
            // more actionable information when the external service is unreachable or returns errors.
            $geoData = null;
            $isError = false;
            $errorMessage = null;

            try {
                // Retry twice with a slight backoff to handle transient network or rate-limit hiccups
                $response = Http::retry(2, 200)->timeout(10)->get("https://ipapi.co/{$ipAddress}/json/");

                if (!$response->successful()) {
                    $isError = true;
                    $status = $response->status();
                    $bodyPreview = substr($response->body(), 0, 200);
                    $errorMessage = "External geolocation service unavailable (status: {$status})";

                    // Log details for debugging (don't expose full body in production logs if sensitive)
                    Log::error('Geolocation lookup failed', [
                        'ip' => $ipAddress,
                        'status' => $status,
                        'body_preview' => $bodyPreview,
                    ]);

                    // Still create a basic record for failed lookup
                    $geoData = ['ip' => $ipAddress];
                } else {
                    $geoData = $response->json();

                    // Check if the response indicates an error
                    if (isset($geoData['error']) && $geoData['error']) {
                        $isError = true;
                        $errorMessage = $geoData['reason'] ?? 'Invalid IP address or geolocation service error';
                        Log::warning('Geolocation service returned an error payload', ['ip' => $ipAddress, 'payload' => $geoData]);
                    }
                }
            } catch (\Exception $e) {
                // Network, DNS, or connection errors end up here
                $isError = true;
                $errorMessage = 'External geolocation service unavailable: ' . $e->getMessage();
                Log::error('Exception while calling geolocation service', [
                    'ip' => $ipAddress,
                    'exception' => $e->getMessage(),
                    'exception_trace' => $e->getTraceAsString(),
                ]);

                // Ensure we still create a minimal record for the failed lookup
                $geoData = ['ip' => $ipAddress];
            }

            // Prepare data for storage (always store, even for errors)
            $searchData = [
                'user_id' => Auth::id(),
                'ip_address' => $ipAddress,
                'country' => (!$isError && isset($geoData['country_name'])) ? $geoData['country_name'] : null,
                'region' => (!$isError && isset($geoData['region'])) ? $geoData['region'] : null,
                'city' => (!$isError && isset($geoData['city'])) ? $geoData['city'] : null,
                'lat' => (!$isError && isset($geoData['latitude'])) ? (float) $geoData['latitude'] : null,
                'lon' => (!$isError && isset($geoData['longitude'])) ? (float) $geoData['longitude'] : null,
                'isp' => (!$isError && isset($geoData['org'])) ? $geoData['org'] : null,
                'timezone' => (!$isError && isset($geoData['timezone'])) ? $geoData['timezone'] : null,
            ];

            // Store in database (always store, even for errors)
            $searchHistory = SearchHistory::create($searchData);

            // Return the complete response with error information if applicable
            $responseData = [
                'search_history' => $searchHistory->load('user:id,first_name,last_name,email'),
                'geolocation' => [
                    'ip' => $ipAddress,
                    'country' => $geoData['country_name'] ?? null,
                    'country_code' => $geoData['country_code'] ?? null,
                    'region' => $geoData['region'] ?? null,
                    'region_code' => $geoData['region_code'] ?? null,
                    'city' => $geoData['city'] ?? null,
                    'postal' => $geoData['postal'] ?? null,
                    'lat' => $geoData['latitude'] ?? null,
                    'lon' => $geoData['longitude'] ?? null,
                    'timezone' => $geoData['timezone'] ?? null,
                    'isp' => $geoData['org'] ?? null,
                    'asn' => $geoData['asn'] ?? null,
                ],
                'has_error' => $isError,
                'error_message' => $errorMessage
            ];

            if ($isError) {
                return response()->json([
                    'message' => 'IP search completed with errors',
                    'data' => $responseData
                ], 200); // Return 200 since we still stored the record
            }

            // Return the complete geolocation data along with stored record
            return response()->json([
                'message' => 'IP geolocation completed successfully',
                'data' => $responseData
            ], 201);
        } catch (ValidationException $e) {
            return response()->json([
                'message' => 'Validation failed',
                'errors' => $e->errors()
            ], 422);
        } catch (\Exception $e) {
            return response()->json([
                'message' => 'Failed to perform IP geolocation',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Get all search histories for the authenticated user
     *
     * @param Request $request
     * @return JsonResponse
     */
    public function index(Request $request): JsonResponse
    {
        try {
            $perPage = $request->get('per_page', 15);
            $perPage = min($perPage, 100); // Limit max per page

            $searchHistories = SearchHistory::where('user_id', Auth::id())
                ->with('user:id,first_name,last_name,email')
                ->orderBy('created_at', 'desc')
                ->paginate($perPage);

            return response()->json([
                'message' => 'Search histories retrieved successfully',
                'data' => $searchHistories->items(),
                'meta' => [
                    'current_page' => $searchHistories->currentPage(),
                    'per_page' => $searchHistories->perPage(),
                    'total' => $searchHistories->total(),
                    'last_page' => $searchHistories->lastPage(),
                    'from' => $searchHistories->firstItem(),
                    'to' => $searchHistories->lastItem(),
                ]
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'message' => 'Failed to retrieve search histories',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Get a specific search history by ID
     *
     * @param int $id
     * @return JsonResponse
     */
    public function show(int $id): JsonResponse
    {
        try {
            $searchHistory = SearchHistory::where('user_id', Auth::id())
                ->where('id', $id)
                ->with('user:id,first_name,last_name,email')
                ->first();

            if (!$searchHistory) {
                return response()->json([
                    'message' => 'Search history not found'
                ], 404);
            }

            return response()->json([
                'message' => 'Search history retrieved successfully',
                'data' => $searchHistory
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'message' => 'Failed to retrieve search history',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Delete a specific search history by ID
     *
     * @param int $id
     * @return JsonResponse
     */
    public function destroy(int $id): JsonResponse
    {
        try {
            $searchHistory = SearchHistory::where('user_id', Auth::id())
                ->where('id', $id)
                ->first();

            if (!$searchHistory) {
                return response()->json([
                    'message' => 'Search history not found'
                ], 404);
            }

            $searchHistory->delete();

            return response()->json([
                'message' => 'Search history deleted successfully'
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'message' => 'Failed to delete search history',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Delete multiple search histories by IDs
     *
     * @param Request $request
     * @return JsonResponse
     */
    public function bulkDestroy(Request $request): JsonResponse
    {
        try {
            $validated = $request->validate([
                'ids' => 'required|array|min:1|max:100',
                'ids.*' => 'required|integer|min:1'
            ]);

            $userId = Auth::id();
            $ids = $validated['ids'];

            // Get the search histories that belong to the user and exist
            $searchHistories = SearchHistory::where('user_id', $userId)
                ->whereIn('id', $ids)
                ->get();

            if ($searchHistories->isEmpty()) {
                return response()->json([
                    'message' => 'No search histories found to delete'
                ], 404);
            }

            $foundIds = $searchHistories->pluck('id')->toArray();
            $notFoundIds = array_diff($ids, $foundIds);

            // Delete the found search histories
            $deletedCount = SearchHistory::where('user_id', $userId)
                ->whereIn('id', $foundIds)
                ->delete();

            $response = [
                'message' => 'Bulk delete completed',
                'data' => [
                    'requested_count' => count($ids),
                    'deleted_count' => $deletedCount,
                    'deleted_ids' => $foundIds
                ]
            ];

            // Include information about IDs that were not found
            if (!empty($notFoundIds)) {
                $response['data']['not_found_ids'] = $notFoundIds;
                $response['data']['not_found_count'] = count($notFoundIds);
            }

            return response()->json($response);
        } catch (ValidationException $e) {
            return response()->json([
                'message' => 'Validation failed',
                'errors' => $e->errors()
            ], 422);
        } catch (\Exception $e) {
            return response()->json([
                'message' => 'Failed to delete search histories',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Delete all search histories for the authenticated user
     *
     * @return JsonResponse
     */
    public function destroyAll(): JsonResponse
    {
        try {
            $userId = Auth::id();

            $totalCount = SearchHistory::where('user_id', $userId)->count();

            if ($totalCount === 0) {
                return response()->json([
                    'message' => 'No search histories found to delete'
                ], 404);
            }

            $deletedCount = SearchHistory::where('user_id', $userId)->delete();

            return response()->json([
                'message' => 'All search histories deleted successfully',
                'data' => [
                    'deleted_count' => $deletedCount
                ]
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'message' => 'Failed to delete all search histories',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Get search statistics for the authenticated user
     *
     * @return JsonResponse
     */
    public function stats(): JsonResponse
    {
        try {
            $userId = Auth::id();

            $totalSearches = SearchHistory::where('user_id', $userId)->count();
            $uniqueIPs = SearchHistory::where('user_id', $userId)
                ->distinct('ip_address')
                ->count('ip_address');

            $topCountries = SearchHistory::where('user_id', $userId)
                ->whereNotNull('country')
                ->groupBy('country')
                ->selectRaw('country, COUNT(*) as count')
                ->orderBy('count', 'desc')
                ->limit(5)
                ->get();

            $recentSearches = SearchHistory::where('user_id', $userId)
                ->orderBy('created_at', 'desc')
                ->limit(5)
                ->get(['ip_address', 'country', 'city', 'created_at']);

            return response()->json([
                'message' => 'Search statistics retrieved successfully',
                'data' => [
                    'total_searches' => $totalSearches,
                    'unique_ips' => $uniqueIPs,
                    'top_countries' => $topCountries,
                    'recent_searches' => $recentSearches
                ]
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'message' => 'Failed to retrieve search statistics',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Return the client's IP and (optional) geolocation info.
     *
     * @param Request $request
     * @return JsonResponse
     */
    public function clientIp(Request $request): JsonResponse
    {
        try {
            $ip = $request->ip();

            $geoData = null;
            $isError = false;
            $errorMessage = null;

            try {
                $response = Http::timeout(6)->get("https://ipapi.co/{$ip}/json/");

                if ($response->successful()) {
                    $geoData = $response->json();
                } else {
                    $isError = true;
                    $errorMessage = 'External geolocation service unavailable (status: ' . $response->status() . ')';
                    Log::warning('clientIp geolocation failed', ['ip' => $ip, 'status' => $response->status()]);
                }
            } catch (\Exception $e) {
                $isError = true;
                $errorMessage = 'External geolocation service error: ' . $e->getMessage();
                Log::error('Exception while resolving client IP geolocation', ['ip' => $ip, 'exception' => $e->getMessage()]);
            }

            return response()->json([
                'message' => 'Client IP retrieved',
                'data' => [
                    'ip' => $ip,
                    'geolocation' => [
                        'ip' => $geoData['ip'] ?? null,
                        'city' => $geoData['city'] ?? null,
                        'region' => $geoData['region'] ?? null,
                        'country' => $geoData['country_name'] ?? null,
                        'country_code' => $geoData['country_code'] ?? null,
                        'lat' => $geoData['latitude'] ?? null,
                        'lon' => $geoData['longitude'] ?? null,
                        'isp' => $geoData['org'] ?? null,
                        'timezone' => $geoData['timezone'] ?? null,
                    ],
                    'has_error' => $isError,
                    'error_message' => $errorMessage,
                ]
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'message' => 'Failed to retrieve client IP',
                'error' => $e->getMessage()
            ], 500);
        }
    }
}
