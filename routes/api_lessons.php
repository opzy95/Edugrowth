<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\LessonController;

/**
 * Lesson Routes - API endpoints for lesson CRUD operations
 * Tutor-only routes with role and approval middleware
 * All routes are prefixed with /tutor in the route group
 */

Route::middleware(['auth:sanctum', 'role:tutor', 'approved'])->prefix('tutor')->group(function () {

    // Get tutor dashboard statistics
    Route::get('/stats', [LessonController::class, 'getStats']);

    // Get ALL lessons for the tutor (across all courses)
    Route::get('/lessons', [LessonController::class, 'index']);

    // Store a new lesson (create) - POST /tutor/courses/{course_id}/lessons
    Route::post('/courses/{course_id}/lessons', [LessonController::class, 'store']);

    // Get all lessons for a specific course
    Route::get('/courses/{course_id}/lessons', [LessonController::class, 'indexByCourse']);

    // Get a single lesson
    Route::get('/lessons/{lesson_id}', [LessonController::class, 'show']);

    // Update a lesson
    Route::put('/lessons/{lesson_id}', [LessonController::class, 'update']);
    Route::patch('/lessons/{lesson_id}', [LessonController::class, 'update']);

    // Delete a lesson
    Route::delete('/lessons/{lesson_id}', [LessonController::class, 'destroy']);
});
