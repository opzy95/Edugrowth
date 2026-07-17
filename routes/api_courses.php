<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\CourseController;

/**
 * Course Routes - API endpoints for course CRUD operations
 * Tutor-only routes with role and approval middleware
 * All routes are prefixed with /tutor in the route group
 */

Route::middleware(['auth:sanctum', 'role:tutor', 'approved'])->prefix('tutor')->group(function () {

    // Get all courses for the tutor - MUST come before the {id} route
    Route::get('/courses', [CourseController::class, 'index']);
    Route::get('/my-courses', [CourseController::class, 'index']);

    // Create a new course
    Route::post('/courses', [CourseController::class, 'store']);

    // Get a single course - MUST come after the collection routes
    Route::get('/courses/{id}', [CourseController::class, 'show']);

    // Update a course
    Route::put('/courses/{id}', [CourseController::class, 'update']);
    Route::patch('/courses/{id}', [CourseController::class, 'update']);

    // Delete a course
    Route::delete('/courses/{id}', [CourseController::class, 'destroy']);
});
