<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\ChangePasswordController;
use App\Http\Controllers\ForgotPasswordController;

/**
 * Main API Routes File
 * This file loads all API route modules
 * All routes are protected by auth:sanctum middleware
 */

// Change password endpoint - protected by auth
Route::middleware(['auth:sanctum'])->post('/change-password', [ChangePasswordController::class, 'change']);

// Forgot password endpoints - public, no auth required
Route::prefix('forgot-password')->group(function () {
    Route::post('/send-code', [ForgotPasswordController::class, 'sendResetCode']);
    Route::post('/verify-code', [ForgotPasswordController::class, 'verifyCode']);
    Route::post('/reset-password', [ForgotPasswordController::class, 'resetPassword']);
});

// Load student dashboard routes
require_once __DIR__ . '/api_student.php';

// Load lesson routes
require_once __DIR__ . '/api_lessons.php';

// Load course routes
require_once __DIR__ . '/api_courses.php';

// Load quiz routes
require_once __DIR__ . '/api_quiz.php';

// Load admin routes
require_once __DIR__ . '/api_admin.php';

// Load tutor routes
require_once __DIR__ . '/api_tutor.php';

// Load live classes routes
require_once __DIR__ . '/api_live_classes.php';
