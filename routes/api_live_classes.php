<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\LiveClassController;

/**
 * Live Classes Routes - API endpoints for live class management
 * Routes handle creation, management, and attendance tracking for live classes
 * All routes are protected by auth:sanctum middleware
 */

Route::middleware(['auth:sanctum'])->group(function () {
    
    // Tutor routes for managing live classes
    Route::prefix('tutor')->middleware(['role:tutor'])->group(function () {
        // Get all live classes for the tutor
        Route::get('/live-classes', [LiveClassController::class, 'getTutorLiveClasses']);
        
        // Create a new live class
        Route::post('/live-classes', [LiveClassController::class, 'createLiveClass']);
        
        // Start a live class
        Route::put('/live-classes/{id}/start', [LiveClassController::class, 'startLiveClass']);
        
        // End a live class
        Route::put('/live-classes/{id}/end', [LiveClassController::class, 'endLiveClass']);
        
        // Delete a live class (only if scheduled)
        Route::delete('/live-classes/{id}', [LiveClassController::class, 'deleteLiveClass']);
        
        // Get attendance for a live class
        Route::get('/live-classes/{id}/attendance', [LiveClassController::class, 'getLiveClassAttendance']);
    });
    
    // Student routes for joining live classes
    Route::prefix('student')->middleware(['role:student'])->group(function () {
        // Get all live classes for enrolled courses
        Route::get('/live-classes', [LiveClassController::class, 'getStudentLiveClasses']);
        
        // Get live classes by status
        Route::get('/live-classes/status/{status}', [LiveClassController::class, 'getStudentLiveClassesByStatus']);
        
        // Join a live class
        Route::post('/live-classes/{id}/join', [LiveClassController::class, 'joinLiveClass']);
        
        // Leave a live class
        Route::post('/live-classes/{id}/leave', [LiveClassController::class, 'leaveLiveClass']);
    });
    
    // Public routes for getting live class details
    Route::get('/live-classes/{id}', [LiveClassController::class, 'getLiveClass']);
});
