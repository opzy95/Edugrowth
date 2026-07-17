<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\StudentDashboardController;
use App\Http\Controllers\CourseController;

/**
 * Student Dashboard API Routes
 * All routes are protected by auth:sanctum middleware
 * Routes are automatically prefixed with /api by Laravel
 */

Route::middleware(['auth:sanctum', 'role:student'])->group(function () {
    
    // Dashboard stats endpoint - returns all dashboard data
    // GET /api/student/dashboard-stats
    Route::get('/student/dashboard-stats', [StudentDashboardController::class, 'getDashboardStats']);
    
    // Enrolled courses endpoint - returns all enrolled courses
    // GET /api/student/courses
    Route::get('/student/courses', [StudentDashboardController::class, 'getAllEnrolledCourses']);
    
    // Student discussions endpoint - returns recent discussions
    // GET /api/student/discussions
    Route::get('/student/discussions', [StudentDashboardController::class, 'getDashboardStats']);
    
    // Available courses for students to browse and enroll
    // GET /api/student/available-courses
    Route::get('/student/available-courses', [CourseController::class, 'getAvailableCourses']);
    
    // Enroll student in a course
    // POST /api/student/enroll/{course_id}
    Route::post('/student/enroll/{courseId}', [StudentDashboardController::class, 'enroll']);
    
    // Get lessons for a course (student view)
    // GET /api/student/courses/{course_id}/lessons
    Route::get('/student/courses/{courseId}/lessons', [StudentDashboardController::class, 'getCourseLessons']);
    
    // Lesson tracking endpoints
    // POST /api/student/lessons/{lesson_id}/start
    Route::post('/student/lessons/{lesson_id}/start', [StudentDashboardController::class, 'startLesson']);
    
    // POST /api/student/lessons/{lesson_id}/mark-read
    Route::post('/student/lessons/{lesson_id}/mark-read', [StudentDashboardController::class, 'markLessonRead']);
    
    // GET /api/student/lessons/{lesson_id}/quiz - return quiz for a lesson
    Route::get('/student/lessons/{lesson_id}/quiz', [\App\Http\Controllers\QuizController::class, 'getForStudent']);

    // POST /api/student/lessons/{lesson_id}/complete-quiz
    Route::post('/student/lessons/{lesson_id}/complete-quiz', [StudentDashboardController::class, 'completeQuiz']);
    
    // Profile endpoints
    // GET /api/student/profile
    Route::get('/student/profile', [StudentDashboardController::class, 'getProfile']);
    
    // PUT /api/student/profile
    Route::put('/student/profile', [StudentDashboardController::class, 'updateProfile']);
    
    // POST /api/student/avatar - Upload profile avatar
    Route::post('/student/avatar', [StudentDashboardController::class, 'uploadAvatar']);
    
    // GET /api/student/goals
    Route::get('/student/goals', [StudentDashboardController::class, 'getGoals']);
    
    // POST /api/student/goals
    Route::post('/student/goals', [StudentDashboardController::class, 'addGoal']);
    
    // DELETE /api/student/goals/{goal_id}
    Route::delete('/student/goals/{goalId}', [StudentDashboardController::class, 'deleteGoal']);
    
    // PUT /api/student/settings
    Route::put('/student/settings', [StudentDashboardController::class, 'updateSettings']);
    
    // GET /api/student/growth
    Route::get('/student/growth', [StudentDashboardController::class, 'getGrowth']);
    
});
