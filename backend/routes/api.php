<?php

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\AuthController;
use App\Http\Controllers\SearchHistoryController;

// Authentication routes (public)
Route::post('/login', [AuthController::class, 'login']);

// Protected routes (require authentication)
Route::middleware('auth:sanctum')->group(function () {
    Route::get('/user', function (Request $request) {
        return $request->user();
    });

    Route::get('/me', [AuthController::class, 'me']);
    Route::get('/me/ip', [SearchHistoryController::class, 'clientIp']);
    Route::post('/logout', [AuthController::class, 'logout']);

    // Search History routes
    Route::prefix('search-history')->group(function () {
        Route::get('/', [SearchHistoryController::class, 'index']);
        Route::post('/', [SearchHistoryController::class, 'store']);
        Route::post('/search-ip', [SearchHistoryController::class, 'searchIP']);
        Route::get('/stats', [SearchHistoryController::class, 'stats']);
        Route::delete('/bulk', [SearchHistoryController::class, 'bulkDestroy']);
        Route::delete('/all', [SearchHistoryController::class, 'destroyAll']);
        Route::get('/{id}', [SearchHistoryController::class, 'show']);
        Route::delete('/{id}', [SearchHistoryController::class, 'destroy']);
    });
});
