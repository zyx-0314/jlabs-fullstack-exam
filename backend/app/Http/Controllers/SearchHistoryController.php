<?php

namespace App\Http\Controllers;

use App\Models\SearchHistory;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\Auth;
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
}
