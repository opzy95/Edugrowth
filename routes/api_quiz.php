<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\QuizController;

/**
 * Quiz Routes - API endpoints for quiz CRUD operations
 * Tutor-only routes for managing quizzes and grading
 * All routes are prefixed with /tutor and protected by auth middleware
 */

Route::middleware(['auth:sanctum', 'role:tutor', 'approved'])->prefix('tutor')->group(function () {

    // Create a new quiz for a lesson
    Route::post('/lessons/{lesson_id}/quizzes', [QuizController::class, 'store']);

    // Get quiz for a lesson
    Route::get('/lessons/{lesson_id}/quiz', [QuizController::class, 'getByLesson']);

    // Update a quiz for a lesson
    Route::put('/lessons/{lesson_id}/quizzes', [QuizController::class, 'update']);

    // Grade a quiz answer
    Route::post('/quiz-answers/{answer_id}/grade', [QuizController::class, 'gradeAnswer']);
});
