<?php

namespace App\Http\Controllers;

use App\Models\User;
use App\Models\Enrollment;
use App\Models\Course;
use App\Models\Lesson;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;

class StudentController extends Controller
{
    /**
     * Get student dashboard
     */
    public function dashboard(Request $request)
    {
        try {
            $student = Auth::user();
            
            return response()->json([
                'success' => true,
                'data' => [
                    'user' => $student,
                ],
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Failed to load dashboard',
                'error' => $e->getMessage(),
            ], 500);
        }
    }

    /**
     * Get dashboard stats
     */
    public function dashboardStats(Request $request)
    {
        try {
            $student = Auth::user();
            
            $enrollments = Enrollment::where('user_id', $student->id)
                ->with(['course' => function ($query) {
                    $query->with(['lessons' => function ($q) {
                        $q->orderBy('created_at', 'desc')->limit(3);
                    }]);
                }])
                ->get();

            $subjects = $enrollments->map(function ($enrollment) {
                $course = $enrollment->course;
                return [
                    'id' => $course->id,
                    'name' => $course->title,
                    'description' => $course->description ?? 'No description available',
                    'tutor' => $course->tutor ? $course->tutor->name : 'Unknown Tutor',
                    'progress' => rand(15, 95),
                    'active' => true,
                    'completed' => false,
                ];
            })->toArray();

            return response()->json([
                'success' => true,
                'data' => [
                    'user' => [
                        'name' => $student->name,
                        'email' => $student->email,
                        'role' => $student->role,
                    ],
                    'subjects' => array_slice($subjects, 0, 3),
                    'stats' => [
                        'lessonsCompletedThisWeek' => 3,
                        'averageQuizScore' => 85,
                        'totalEnrolled' => count($subjects),
                    ],
                ],
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Failed to load dashboard stats',
                'error' => $e->getMessage(),
            ], 500);
        }
    }

    /**
     * Get available courses for student
     */
    public function availableCourses(Request $request)
    {
        try {
            $student = Auth::user();
            
            // Get all courses except already enrolled ones
            $enrolledCourseIds = Enrollment::where('user_id', $student->id)
                ->pluck('course_id')
                ->toArray();

            $courses = Course::whereNotIn('id', $enrolledCourseIds)
                ->with('tutor')
                ->get()
                ->map(function ($course) {
                    return [
                        'id' => $course->id,
                        'title' => $course->title,
                        'description' => $course->description,
                        'tutor_id' => $course->tutor_id,
                        'tutor' => $course->tutor ? $course->tutor->name : 'Unknown',
                        'lesson_count' => $course->lessons()->count(),
                    ];
                });

            return response()->json([
                'success' => true,
                'data' => $courses,
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Failed to load available courses',
                'error' => $e->getMessage(),
            ], 500);
        }
    }

    /**
     * Get all lessons for a course (student view)
     * Returns lessons with grade information and progress tracking
     * Status: not_started, ongoing (started but quiz not done), finished (lesson + quiz completed)
     */
    public function courseLessons(Request $request, $course_id)
    {
        try {
            $student = Auth::user();

            // Check if student is enrolled in the course
            $enrollment = Enrollment::where('user_id', $student->id)
                ->where('course_id', $course_id)
                ->first();

            if (!$enrollment) {
                return response()->json([
                    'success' => false,
                    'message' => 'You are not enrolled in this course',
                ], 403);
            }

            // Get all lessons for the course with their progress and quiz data, ordered by order/creation date
            $lessons = Lesson::where('course_id', $course_id)
                ->where('status', 'PUBLISHED')
                ->orderBy('order')
                ->orderBy('created_at')
                ->with(['quiz' => function ($q) {
                    $q->with('questions');
                }])
                ->get()
                ->map(function ($lesson) use ($student) {
                    // Get progress for this lesson
                    $progress = \App\Models\LessonProgress::where('student_id', $student->id)
                        ->where('lesson_id', $lesson->id)
                        ->first();

                    // Default to not_started if no progress record exists
                    $status = 'NOT STARTED';
                    $progressStatus = 'not_started';
                    $isOngoing = false;
                    $isFinished = false;

                    if ($progress) {
                        $progressStatus = $progress->status;
                        if ($progress->status === 'ongoing') {
                            $status = 'IN PROGRESS';
                            $isOngoing = true;
                        } elseif ($progress->status === 'finished') {
                            $status = 'COMPLETED';
                            $isFinished = true;
                        }
                    }

                    // Prepare quiz questions array if quiz exists
                    $quizQuestions = [];
                    if ($lesson->quiz) {
                        $quizQuestions = $lesson->quiz->questions ? $lesson->quiz->questions->map(function ($q) {
                            return [
                                'id' => $q->id,
                                'question_text' => $q->question_text,
                                'type' => $q->type,
                                'options' => $q->options ? json_decode($q->options, true) : [],
                                'correct_answer' => $q->correct_answer,
                                'points' => $q->points,
                                'explanation' => $q->explanation,
                            ];
                        })->toArray() : [];
                    }

                    return [
                        'id' => $lesson->id,
                        'title' => $lesson->title,
                        'description' => $lesson->description,
                        'type' => $lesson->type,
                        'grade' => $lesson->grade,
                        'status' => $lesson->status,
                        'created_at' => $lesson->created_at,
                        'progress_status' => $progressStatus,
                        'is_taken' => $isFinished,
                        'is_ongoing' => $isOngoing,
                        'score' => $progress ? $progress->quiz_score : null,
                        'lesson_read' => $progress ? $progress->lesson_read : false,
                        'quiz_completed' => $progress ? $progress->quiz_completed : false,
                        'attempts' => $progress ? $progress->attempts : 0,
                        'has_quiz' => $lesson->quiz ? true : false,
                        'quiz' => $quizQuestions,
                    ];
                });

            return response()->json([
                'success' => true,
                'data' => $lessons,
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Failed to load course lessons',
                'error' => $e->getMessage(),
            ], 500);
        }
    }

    /**
     * Start a quiz
     */
    public function startQuiz(Request $request, $quiz_id)
    {
        return response()->json([
            'success' => true,
            'message' => 'Quiz started',
        ]);
    }

    /**
     * Submit quiz attempt
     */
    public function submitQuiz(Request $request, $attempt_id)
    {
        return response()->json([
            'success' => true,
            'message' => 'Quiz submitted',
        ]);
    }

    /**
     * View quiz attempt
     */
    public function viewAttempt(Request $request, $attempt_id)
    {
        return response()->json([
            'success' => true,
            'data' => [],
        ]);
    }

    /**
     * Mark lesson as started (when student opens the lesson)
     */
    public function startLesson(Request $request, $lesson_id)
    {
        try {
            $student = Auth::user();

            // Get or create progress record
            $progress = \App\Models\LessonProgress::getOrCreate($student->id, $lesson_id);

            // Mark as started
            $progress->markStarted();

            return response()->json([
                'success' => true,
                'message' => 'Lesson started',
                'data' => [
                    'lesson_id' => $lesson_id,
                    'status' => $progress->status,
                ],
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Failed to start lesson',
                'error' => $e->getMessage(),
            ], 500);
        }
    }

    /**
     * Mark lesson content as read
     */
    public function markLessonRead(Request $request, $lesson_id)
    {
        try {
            $student = Auth::user();

            // Get or create progress record
            $progress = \App\Models\LessonProgress::getOrCreate($student->id, $lesson_id);

            // Mark lesson as read
            $progress->markLessonRead();

            return response()->json([
                'success' => true,
                'message' => 'Lesson marked as read',
                'data' => [
                    'lesson_id' => $lesson_id,
                    'status' => $progress->status,
                ],
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Failed to mark lesson as read',
                'error' => $e->getMessage(),
            ], 500);
        }
    }

    /**
     * Mark quiz as completed for a lesson
     */
    public function completeQuiz(Request $request, $lesson_id)
    {
        try {
            $student = Auth::user();

            // Validate score is provided
            $score = $request->input('score');
            if ($score === null) {
                return response()->json([
                    'success' => false,
                    'message' => 'Quiz score is required',
                ], 400);
            }

            // Get or create progress record
            $progress = \App\Models\LessonProgress::getOrCreate($student->id, $lesson_id);

            // Mark quiz as completed
            $progress->markQuizCompleted($score);

            return response()->json([
                'success' => true,
                'message' => 'Quiz completed',
                'data' => [
                    'lesson_id' => $lesson_id,
                    'status' => $progress->status,
                    'score' => $progress->quiz_score,
                ],
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Failed to complete quiz',
                'error' => $e->getMessage(),
            ], 500);
        }
    }
}
