<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\TutorController;
use App\Http\Controllers\TutorDocumentController;

/**
 * Tutor API Routes
 * All routes are protected by auth:sanctum middleware
 * Routes handle tutor profile management, notifications, qualifications, and documents
 */

Route::middleware(['auth:sanctum'])->prefix('tutor')->group(function () {
    
    // Tutor dashboard endpoint - returns tutor info with is_approved status
    Route::get('/dashboard', [TutorController::class, 'dashboard']);
    Route::put('/dashboard', [TutorController::class, 'updateDashboard']);
    
    // Tutor profile endpoints
    Route::get('/profile', [TutorController::class, 'getProfile']);
    Route::put('/profile', [TutorController::class, 'updateProfile']);
    
    // Tutor avatar endpoint
    Route::post('/avatar', [TutorController::class, 'uploadAvatar']);
    
    // Tutor core subjects endpoints
    Route::get('/subjects', [TutorController::class, 'getCoreSubjects']);
    Route::put('/subjects', [TutorController::class, 'updateCoreSubjects']);
    
    // Tutor qualifications endpoints
    Route::get('/qualifications', [TutorController::class, 'getQualifications']);
    Route::post('/qualifications', [TutorController::class, 'addQualification']);
    Route::put('/qualifications', [TutorController::class, 'updateQualifications']);
    Route::delete('/qualifications/{qualificationId}', [TutorController::class, 'deleteQualification']);
    
    // Tutor notification preferences endpoints
    Route::get('/notifications', [TutorController::class, 'getNotifications']);
    Route::put('/notifications', [TutorController::class, 'updateNotifications']);
    
    // Tutor statistics endpoints
    Route::get('/statistics', [TutorController::class, 'getStatistics']);

    // Tutor document endpoints
    Route::post('/documents', [TutorDocumentController::class, 'upload']);
    Route::post('/documents/submit', [TutorDocumentController::class, 'submitDocuments']);
    Route::get('/documents', [TutorDocumentController::class, 'list']);
    Route::delete('/documents/{id}', [TutorDocumentController::class, 'delete']);
    Route::get('/documents/{id}/download', [TutorDocumentController::class, 'download']);
    Route::get('/documents/{id}/status', [TutorDocumentController::class, 'getStatus']);
});
