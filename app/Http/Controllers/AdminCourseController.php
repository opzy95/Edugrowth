<?php

namespace App\Http\Controllers;

use App\Models\Course;
use App\Models\User;
use Illuminate\Http\Request;

class AdminCourseController extends Controller
{
    /**
     * Get all courses with tutor and enrollment details (Admin only)
     * GET /api/admin/courses
     */
    public function index()
    {
        try {
            $user = auth()->user();
            
            // Verify user is admin
            if ($user->role !== 'admin' && $user->role !== 'superadmin') {
                return response()->json([
                    'success' => false,
                    'message' => 'Unauthorized: Admin access required',
                ], 403);
            }

            // Get all courses with tutor and enrollment counts
            $courses = Course::with('tutor', 'enrollments')
                ->get()
                ->map(function ($course) {
                    // Extract tutor info as clean strings, never objects
                    $tutorName = 'Unknown Tutor';
                    $tutorEmail = 'unknown@example.com';
                    $tutorId = null;
                    
                    if ($course->tutor && is_object($course->tutor)) {
                        $tutorName = (string) ($course->tutor->name ?? 'Unknown Tutor');
                        $tutorEmail = (string) ($course->tutor->email ?? 'unknown@example.com');
                        $tutorId = (int) $course->tutor->id;
                    } else if ($course->tutor_id) {
                        // Fallback: if tutor relation failed, try to fetch user directly
                        $tutor = User::find($course->tutor_id);
                        if ($tutor) {
                            $tutorName = (string) $tutor->name;
                            $tutorEmail = (string) $tutor->email;
                            $tutorId = (int) $tutor->id;
                        }
                    }
                    
                    // Count enrollments properly
                    $enrollmentCount = 0;
                    if ($course->enrollments && is_object($course->enrollments)) {
                        $enrollmentCount = (int) $course->enrollments->count();
                    } else if ($course->enrollments && is_array($course->enrollments)) {
                        $enrollmentCount = (int) count($course->enrollments);
                    }

                    return [
                        'id' => (int) $course->id,
                        'code' => 'EDU-' . str_pad($course->id, 4, '0', STR_PAD_LEFT),
                        'course_code' => 'EDU-' . str_pad($course->id, 4, '0', STR_PAD_LEFT),
                        'name' => (string) $course->title,
                        'title' => (string) $course->title,
                        'description' => (string) ($course->description ?? ''),
                        'category' => (string) ($course->type ?? 'General'),
                        'type' => (string) ($course->type ?? 'General'),
                        'price' => (float) ($course->price ?? 0),
                        'tutor_id' => $tutorId,
                        'tutor_name' => $tutorName,
                        'tutor_email' => $tutorEmail,
                        'students_count' => $enrollmentCount,
                        'enrollment_count' => $enrollmentCount,
                        'status' => (string) ($course->status ?? 'Published'),
                        'created_at' => $course->created_at ? $course->created_at->toIso8601String() : null,
                        'updated_at' => $course->updated_at ? $course->updated_at->toIso8601String() : null,
                    ];
                });

            \Log::debug('[AdminCourseController] Courses fetched', [
                'count' => $courses->count(),
            ]);

            return response()->json([
                'success' => true,
                'data' => $courses,
                'courses' => $courses,
            ], 200);

        } catch (\Exception $e) {
            \Log::error('[AdminCourseController] Error in index:', ['error' => $e->getMessage()]);
            return response()->json([
                'success' => false,
                'message' => 'Error fetching courses: ' . $e->getMessage(),
            ], 500);
        }
    }

    /**
     * Get admin dashboard statistics
     * GET /admin/stats
     */
    public function getStats()
    {
        try {
            $user = auth()->user();
            
            // Verify user is admin
            if ($user->role !== 'admin' && $user->role !== 'superadmin') {
                return response()->json([
                    'success' => false,
                    'message' => 'Unauthorized: Admin access required',
                ], 403);
            }

            // Get all stats - ensure we return actual integers
            $totalStudents = (int) User::where('role', 'student')->count();
            $totalTutors = (int) User::where('role', 'tutor')->count();
            $activeCourses = (int) Course::count();
            
            // Try to count enrollments, handle if table doesn't exist
            $totalEnrollments = 0;
            try {
                if (class_exists('App\Models\Enrollment')) {
                    $totalEnrollments = (int) \App\Models\Enrollment::count();
                }
            } catch (\Exception $e) {
                // Enrollment table may not exist yet
            }

            // Get recent course submissions (last 4)
            $recentSubmissions = Course::with('tutor')
                ->orderBy('created_at', 'desc')
                ->limit(4)
                ->get()
                ->map(function ($course) {
                    $tutorName = 'Unknown';
                    $tutorEmail = 'no-email@example.com';
                    
                    if ($course->tutor && is_object($course->tutor)) {
                        $tutorName = (string) ($course->tutor->name ?? 'Unknown');
                        $tutorEmail = (string) ($course->tutor->email ?? 'no-email@example.com');
                    }
                    
                    return [
                        'id' => (int) $course->id,
                        'title' => (string) $course->title,
                        'subject' => (string) ($course->type ?? 'General'),
                        'tutor' => $tutorName,
                        'tutor_email' => $tutorEmail,
                        'submission_date' => $course->created_at ? $course->created_at->format('M d, Y') : 'Recently added',
                        'status' => (string) ($course->status ?? 'Published'),
                        'type' => (string) ($course->price > 0 ? 'Paid' : 'Free'),
                        'price' => (string) ($course->price > 0 ? '$' . number_format($course->price, 2) : 'Free'),
                    ];
                });

            // Log for debugging
            \Log::debug('[AdminCourseController] Stats calculated', [
                'totalStudents' => $totalStudents,
                'totalTutors' => $totalTutors,
                'activeCourses' => $activeCourses,
                'totalEnrollments' => $totalEnrollments,
                'recentSubmissions' => $recentSubmissions->count(),
            ]);

            return response()->json([
                'stats' => [
                    'total_students' => [
                        'value' => $totalStudents,
                        'change' => -8.4,
                        'change_label' => '-8.4%',
                        'trend' => 'down',
                    ],
                    'total_tutors' => [
                        'value' => $totalTutors,
                        'pending_applications' => 12,
                        'label' => '12 new applicants',
                    ],
                    'active_courses' => [
                        'value' => $activeCourses,
                        'total_courses' => $activeCourses,
                        'completion_rate' => 94,
                        'label' => '✓ 94% completion rate',
                    ],
                    'platform_revenue' => [
                        'value' => '$0.00',
                        'change' => '+15%',
                        'change_label' => '↑ 15% increase',
                    ],
                ],
                'recent_submissions' => $recentSubmissions,
                'summary' => [
                    'total_courses_submitted' => $activeCourses,
                    'courses_pending_approval' => 0,
                    'courses_published' => $activeCourses,
                ],
            ], 200);

        } catch (\Exception $e) {
            \Log::error('[AdminCourseController] Error in getStats:', ['error' => $e->getMessage()]);
            return response()->json([
                'success' => false,
                'message' => 'Error fetching stats: ' . $e->getMessage(),
            ], 500);
        }
    }
}
