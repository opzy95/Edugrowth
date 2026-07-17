<?php

namespace App\Http\Controllers;

use App\Models\User;
use App\Models\Enrollment;
use App\Models\Course;
use App\Models\Lesson;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;

class StudentDashboardController extends Controller
{
    /**
     * Get student dashboard data
     * Returns enrolled subjects, recent lessons, quiz scores, and discussions
     */
    public function getDashboardStats(Request $request)
    {
        try {
            $student = Auth::user();
            
            // Get student's enrolled courses with related lessons
            $enrollments = Enrollment::where('user_id', $student->id)
                ->with(['course' => function ($query) {
                    $query->with(['lessons' => function ($q) {
                        $q->orderBy('created_at', 'desc')->limit(3);
                    }]);
                }])
                ->get();

            // Build subjects array from enrollments
            $subjects = $enrollments->map(function ($enrollment) {
                $course = $enrollment->course;
                return [
                    'id' => $course->id,
                    'name' => $course->title,
                    'description' => $course->description ?? 'No description available',
                    'tutor' => $course->tutor ? $course->tutor->name : 'Unknown Tutor',
                    'progress' => rand(15, 95), // TODO: Calculate from actual lesson completion
                    'icon' => $this->getCourseIcon($course->title),
                    'color' => $this->getCourseColor($course->id),
                    'active' => true,
                    'completed' => false,
                ];
            })->toArray();

            // Get recent lessons from all enrolled courses
            $recentLessons = [];
            foreach ($enrollments as $enrollment) {
                $lessons = $enrollment->course->lessons()->orderBy('created_at', 'desc')->limit(3)->get();
                foreach ($lessons as $lesson) {
                    $recentLessons[] = [
                        'id' => $lesson->id,
                        'title' => $lesson->title,
                        'meta' => $lesson->course->title . ' • ' . $lesson->created_at->format('M d, Y'),
                        'status' => rand(0, 1) ? 'IN PROGRESS' : 'COMPLETED',
                        'statusClass' => rand(0, 1) ? 'progress' : 'complete',
                        'icon' => rand(0, 1) ? '▷' : '✓',
                    ];
                }
            }

            // Get quiz scores (from lesson quizzes if available)
            $recentQuizzes = $this->getRecentQuizScores($student->id);

            // Get recent discussions from community
            $recentDiscussions = $this->getRecentDiscussions($student->id);

            // Get welcome message and badges
            $lessonsCompletedThisWeek = $this->getLessonsCompletedThisWeek($student->id);
            $averageQuizScore = $this->getAverageQuizScore($student->id);

            return response()->json([
                'success' => true,
                'data' => [
                    'user' => [
                        'name' => $student->name,
                        'email' => $student->email,
                        'role' => $student->role,
                    ],
                    'subjects' => array_slice($subjects, 0, 3), // Show first 3 subjects
                    'enrolled_courses' => $subjects, // Return all enrolled courses for discussion loading
                    'stats' => [
                        'lessonsCompletedThisWeek' => $lessonsCompletedThisWeek,
                        'averageQuizScore' => $averageQuizScore,
                        'totalEnrolled' => count($subjects),
                    ],
                    'recentQuizzes' => array_slice($recentQuizzes, 0, 3),
                    'recentLessons' => array_slice($recentLessons, 0, 3),
                    'recentDiscussions' => $recentDiscussions,
                ],
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Failed to load dashboard data',
                'error' => $e->getMessage(),
            ], 500);
        }
    }

    /**
     * Get all enrolled courses for student
     */
    public function getEnrolledCourses(Request $request)
    {
        try {
            $student = Auth::user();
            
            $courses = Enrollment::where('user_id', $student->id)
                ->with(['course' => function ($query) {
                    $query->with('lessons');
                }])
                ->get()
                ->map(function ($enrollment) {
                    $course = $enrollment->course;
                    return [
                        'id' => $course->id,
                        'title' => $course->title,
                        'description' => $course->description,
                        'tutor_id' => $course->tutor_id,
                        'tutor_name' => $course->tutor ? $course->tutor->name : 'Unknown',
                        'lesson_count' => $course->lessons->count(),
                        'enrolled_at' => $enrollment->created_at,
                        'progress' => rand(15, 95),
                    ];
                });

            return response()->json([
                'success' => true,
                'data' => $courses,
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Failed to load enrolled courses',
                'error' => $e->getMessage(),
            ], 500);
        }
    }

    /**
     * Get recent quiz scores for student
     */
    private function getRecentQuizScores($studentId)
    {
        // TODO: Implement quiz score tracking in database
        // For now, return mock data
        return [
            [
                'subject' => 'Mathematics',
                'score' => '92/100',
                'date' => 'Oct 24',
                'tone' => 'excellent',
            ],
            [
                'subject' => 'Science',
                'score' => '88/100',
                'date' => 'Oct 22',
                'tone' => 'excellent',
            ],
            [
                'subject' => 'History',
                'score' => '75/100',
                'date' => 'Oct 20',
                'tone' => 'average',
            ],
        ];
    }

    /**
     * Get recent discussions from community
     */
    private function getRecentDiscussions($studentId)
    {
        // TODO: Implement discussions table and feature
        // For now, return mock data
        return [
            [
                'author' => 'Dr. Sarah Miller',
                'subject' => 'Mathematics',
                'time' => '2h ago',
                'replies' => 14,
                'avatar' => 'https://i.pravatar.cc/80?img=47',
                'text' => 'Can anyone explain the physical interpretation of the second derivative in kinematic equations?',
            ],
            [
                'author' => 'Jamie Chen',
                'subject' => 'Science',
                'time' => '5h ago',
                'replies' => 8,
                'avatar' => 'https://i.pravatar.cc/80?img=32',
                'text' => 'Found an amazing simulator for molecular bonding! Check it out guys...',
            ],
        ];
    }

    /**
     * Get lessons completed this week
     */
    private function getLessonsCompletedThisWeek($studentId)
    {
        // TODO: Implement lesson completion tracking
        // For now, return mock value
        return 3;
    }

    /**
     * Get average quiz score for student
     */
    private function getAverageQuizScore($studentId)
    {
        // TODO: Calculate from actual quiz scores in database
        // For now, return mock value
        return 85;
    }

    /**
     * Get course icon based on title
     */
    private function getCourseIcon($title)
    {
        $icons = [
            'mathematics' => 'Σ',
            'science' => '♜',
            'english' => '▤',
            'physics' => 'F',
            'chemistry' => '⚗',
            'biology' => '🧬',
            'history' => '🏛',
        ];

        foreach ($icons as $key => $icon) {
            if (stripos($title, $key) !== false) {
                return $icon;
            }
        }

        return '📚';
    }

    /**
     * Get course color based on ID
     */
    private function getCourseColor($courseId)
    {
        $colors = ['student-blue', 'student-green', 'student-gold'];
        return $colors[$courseId % count($colors)];
    }

    /**
     * Get all enrolled courses for the student
     * Returns all courses the student is enrolled in
     */
    public function getAllEnrolledCourses(Request $request)
    {
        try {
            $student = Auth::user();
            
            $courses = Enrollment::where('user_id', $student->id)
                ->with(['course' => function ($query) {
                    $query->with('lessons');
                }])
                ->get()
                ->map(function ($enrollment) {
                    $course = $enrollment->course;
                    return [
                        'id' => $course->id,
                        'title' => $course->title,
                        'description' => $course->description,
                        'tutor_id' => $course->tutor_id,
                        'tutor_name' => $course->tutor ? $course->tutor->name : 'Unknown',
                        'tutor' => $course->tutor ? $course->tutor->name : 'Unknown',
                        'lesson_count' => $course->lessons->count(),
                        'enrolled_at' => $enrollment->created_at,
                        'progress' => rand(15, 95),
                    ];
                });

            return response()->json([
                'success' => true,
                'data' => $courses,
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Failed to load enrolled courses',
                'error' => $e->getMessage(),
            ], 500);
        }
    }

    /**
     * Enroll student in a course
     */
    public function enroll(Request $request, $courseId)
    {
        try {
            $student = Auth::user();

            // Check if course exists
            $course = Course::find($courseId);
            if (!$course) {
                return response()->json([
                    'success' => false,
                    'message' => 'Course not found',
                ], 404);
            }

            // Check if already enrolled
            $existingEnrollment = Enrollment::where('user_id', $student->id)
                ->where('course_id', $courseId)
                ->first();

            if ($existingEnrollment) {
                return response()->json([
                    'success' => false,
                    'message' => 'Already enrolled in this course',
                ], 400);
            }

            // Create enrollment
            $enrollment = Enrollment::create([
                'user_id' => $student->id,
                'course_id' => $courseId,
            ]);

            return response()->json([
                'success' => true,
                'message' => 'Enrolled successfully',
                'data' => [
                    'enrollment_id' => $enrollment->id,
                    'course_id' => $course->id,
                    'course_title' => $course->title,
                    'enrolled_at' => $enrollment->created_at,
                ],
            ], 201);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Failed to enroll in course',
                'error' => $e->getMessage(),
            ], 500);
        }
    }

    /**
     * Get all lessons for a course (student view)
     * Returns lessons with grade information and progress tracking
     * Status: not_started, ongoing (started but quiz not done), finished (lesson + quiz completed)
     */
    public function getCourseLessons(Request $request, $courseId)
    {
        try {
            $student = Auth::user();

            // Check if student is enrolled in the course
            $enrollment = Enrollment::where('user_id', $student->id)
                ->where('course_id', $courseId)
                ->first();

            if (!$enrollment) {
                return response()->json([
                    'success' => false,
                    'message' => 'You are not enrolled in this course',
                ], 403);
            }

            // Get all lessons for the course with their progress and quiz data, ordered by order/creation date
            $lessons = Lesson::where('course_id', $courseId)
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
                    $progressStatus = 'not_started';
                    $isOngoing = false;
                    $isFinished = false;

                    if ($progress) {
                        $progressStatus = $progress->status;
                        if ($progress->status === 'ongoing') {
                            $isOngoing = true;
                        } elseif ($progress->status === 'finished') {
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

    /**
     * Get student profile
     */
    public function getProfile(Request $request)
    {
        try {
            $student = Auth::user();

            return response()->json([
                'success' => true,
                'data' => [
                    'id' => $student->id,
                    'name' => $student->name,
                    'full_name' => $student->name,
                    'first_name' => $student->first_name ?? '',
                    'last_name' => $student->last_name ?? '',
                    'email' => $student->email,
                    'phone' => $student->phone ?? '',
                    'location' => $student->location ?? '',
                    'school_name' => $student->school_name ?? '',
                    'avatar_url' => $student->avatar_url ?? 'https://i.pravatar.cc/120?img=11',
                    'grade' => $student->grade ?? 'Grade 11',
                    'honor_roll' => false,
                    'created_at' => $student->created_at,
                ],
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Failed to load profile',
                'error' => $e->getMessage(),
            ], 500);
        }
    }

    /**
     * Update student profile
     */
    public function updateProfile(Request $request)
    {
        try {
            $student = Auth::user();

            $validated = $request->validate([
                'first_name' => 'nullable|string|max:255',
                'last_name' => 'nullable|string|max:255',
                'phone' => 'nullable|string',
                'location' => 'nullable|string|max:255',
                'school_name' => 'nullable|string',
            ]);

            $student->update($validated);

            return response()->json([
                'success' => true,
                'message' => 'Profile updated successfully',
                'data' => [
                    'id' => $student->id,
                    'name' => $student->name,
                    'first_name' => $student->first_name ?? '',
                    'last_name' => $student->last_name ?? '',
                    'email' => $student->email,
                    'phone' => $student->phone,
                    'location' => $student->location,
                    'school_name' => $student->school_name,
                    'avatar_url' => $student->avatar_url ?? 'https://i.pravatar.cc/120?img=11',
                ],
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Failed to update profile',
                'error' => $e->getMessage(),
            ], 500);
        }
    }

    /**
     * Upload student avatar
     */
    public function uploadAvatar(Request $request)
    {
        try {
            $request->validate([
                'avatar' => 'required|image|mimes:jpeg,png,jpg,gif|max:2048',
            ]);

            $student = Auth::user();

            // Delete old avatar if exists
            if ($student->avatar_url) {
                // Extract path from URL and delete
                $pathToDelete = str_replace(asset('storage/'), '', $student->avatar_url);
                if (\Illuminate\Support\Facades\Storage::disk('public')->exists($pathToDelete)) {
                    \Illuminate\Support\Facades\Storage::disk('public')->delete($pathToDelete);
                }
            }

            // Store new avatar
            $path = $request->file('avatar')->store('avatars/students/' . $student->id, 'public');
            $avatarUrl = asset('storage/' . $path);

            // Update user record - save both avatar (path) and avatar_url (full URL)
            $student->update([
                'avatar' => $path,
                'avatar_url' => $avatarUrl,
            ]);

            return response()->json([
                'success' => true,
                'message' => 'Avatar uploaded successfully',
                'avatar_url' => $avatarUrl,
                'data' => [
                    'avatar_path' => $path,
                    'avatar_url' => $avatarUrl,
                ],
            ]);
        } catch (\Illuminate\Validation\ValidationException $e) {
            return response()->json([
                'success' => false,
                'message' => 'Invalid file',
                'error' => $e->errors(),
            ], 422);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Failed to upload avatar',
                'error' => $e->getMessage(),
            ], 500);
        }
    }

    /**
     * Get student goals
     */
    public function getGoals(Request $request)
    {
        try {
            $student = Auth::user();

            // Placeholder response - implement based on your goals model
            return response()->json([
                'success' => true,
                'data' => [],
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Failed to load goals',
                'error' => $e->getMessage(),
            ], 500);
        }
    }

    /**
     * Add student goal
     */
    public function addGoal(Request $request)
    {
        try {
            $student = Auth::user();

            $validated = $request->validate([
                'title' => 'required|string',
                'description' => 'nullable|string',
                'category' => 'nullable|string',
            ]);

            // Placeholder - implement based on your goals model
            return response()->json([
                'success' => true,
                'message' => 'Goal added successfully',
                'data' => [],
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Failed to add goal',
                'error' => $e->getMessage(),
            ], 500);
        }
    }

    /**
     * Delete student goal
     */
    public function deleteGoal(Request $request, $goalId)
    {
        try {
            $student = Auth::user();

            // Placeholder - implement based on your goals model
            return response()->json([
                'success' => true,
                'message' => 'Goal deleted successfully',
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Failed to delete goal',
                'error' => $e->getMessage(),
            ], 500);
        }
    }

    /**
     * Update student settings
     */
    public function updateSettings(Request $request)
    {
        try {
            $student = Auth::user();

            // Placeholder - implement based on your settings storage
            return response()->json([
                'success' => true,
                'message' => 'Settings updated successfully',
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Failed to update settings',
                'error' => $e->getMessage(),
            ], 500);
        }
    }

    /**
     * Get student growth data
     */
    public function getGrowth(Request $request)
    {
        try {
            $student = Auth::user();

            return response()->json([
                'success' => true,
                'data' => [
                    'level' => 14,
                    'current_xp' => 2450,
                    'required_xp' => 3000,
                    'percentage' => 82,
                ],
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Failed to load growth data',
                'error' => $e->getMessage(),
            ], 500);
        }
    }
}

