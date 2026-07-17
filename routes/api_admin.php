<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\AdminCourseController;
use App\Http\Controllers\AdminDocumentController;

/**
 * Admin Routes - API endpoints for admin operations
 * Admin-only routes with role middleware
 * All routes are prefixed with /admin in the route group
 */

Route::middleware(['auth:sanctum', 'role:admin'])->prefix('admin')->group(function () {

    // Course management endpoints
    Route::get('/courses', [AdminCourseController::class, 'index']);
    Route::get('/stats', [AdminCourseController::class, 'getStats']);

    // Document verification endpoints
    Route::prefix('documents')->group(function () {
        Route::get('/pending', [AdminDocumentController::class, 'listPending']);
        Route::get('/', [AdminDocumentController::class, 'listAll']);
        Route::get('/stats', [AdminDocumentController::class, 'getStats']);
        Route::get('/filter', [AdminDocumentController::class, 'filter']);
        Route::get('/{id}', [AdminDocumentController::class, 'getDocument']);
        Route::get('/{id}/download', [AdminDocumentController::class, 'download']);
        Route::post('/{id}/approve', [AdminDocumentController::class, 'approve']);
        Route::post('/{id}/reject', [AdminDocumentController::class, 'reject']);
    });
});
