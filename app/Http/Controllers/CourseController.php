<?php

namespace App\Http\Controllers;

use App\Models\Course;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;

class CourseController extends Controller
{
    /**
     * Get all available courses for students to browse and enroll
     * GET /api/student/available-courses
     * Returns all courses published by tutors
     */
    public function getAvailableCourses()
    {
        try {
            $student = auth()->user();
            
            // Get all courses except those already enrolled by this student
            $enrolledCourseIds = \App\Models\Enrollment::where('user_id', $student->id)
                ->pluck('course_id')
                ->toArray();
            
            $courses = Course::whereNotIn('id', $enrolledCourseIds)
                ->with(['tutor:id,name,email', 'lessons'])
                ->get()
                ->map(function ($course) {
                    return [
                        'id' => $course->id,
                        'title' => $course->title,
                        'description' => $course->description,
                        'type' => $course->type,
                        'price' => $course->price,
                        'icon' => $course->icon ?? '📚',
                        'color' => $course->color ?? 'purple',
                        'category' => $this->getCategoryFromTitle($course->title),
                        'tutor' => $course->tutor->name ?? 'Unknown Tutor',
                        'tutor_id' => $course->tutor_id,
                        'modules_count' => $course->lessons->count(),
                        'lesson_count' => $course->lessons->count(),
                        'level' => 'Beginner', // Can be stored in database
                        'rating' => '4.5', // Can be calculated from reviews
                        'students' => $course->enrollments->count(),
                    ];
                });

            return response()->json([
                'success' => true,
                'data' => $courses,
            ], 200);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Error fetching available courses: ' . $e->getMessage(),
            ], 500);
        }
    }

    /**
     * Get all courses for the authenticated tutor
     * GET /api/tutor/courses
     * GET /api/tutor/my-courses
     */
    public function index()
    {
        try {
            $user = auth()->user();
            
            $courses = Course::where('tutor_id', $user->id)
                ->with('lessons')
                ->get()
                ->map(function ($course) {
                    return [
                        'id' => $course->id,
                        'course_id' => $course->id,
                        'title' => $course->title,
                        'name' => $course->title,
                        'course_name' => $course->title,
                        'description' => $course->description,
                        'type' => $course->type,
                        'price' => $course->price,
                        'icon' => $course->icon ?? '📚',
                        'color' => $course->color ?? 'purple',
                        'iconColor' => $course->color ?? 'purple',
                        'students' => 0, // Can be calculated from lessons
                        'lessons' => $course->lessons->count(),
                        'lesson_count' => $course->lessons->count(),
                        'created_at' => $course->created_at,
                        'updated_at' => $course->updated_at,
                    ];
                });

            return response()->json([
                'success' => true,
                'data' => $courses,
                'courses' => $courses,
            ], 200);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Error fetching courses: ' . $e->getMessage(),
            ], 500);
        }
    }

    /**
     * Create a new course
     * POST /api/tutor/courses
     */
    public function store(Request $request)
    {
        $user = auth()->user();

        $validator = Validator::make($request->all(), [
            'title' => 'required|string|max:255',
            'description' => 'required|string',
            'type' => 'required|in:free,paid',
            'price' => 'required_if:type,paid|nullable|numeric|min:0',
            'icon' => 'nullable|string',
            'color' => 'nullable|string',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'Validation failed',
                'errors' => $validator->errors(),
            ], 422);
        }

        try {
            $data = $validator->validated();

            // Check if a course with the same title already exists for this tutor
            $existing = Course::where('tutor_id', $user->id)
                ->where('title', $data['title'])
                ->first();

            if ($existing) {
                return response()->json([
                    'success' => false,
                    'message' => 'A course with this title already exists',
                ], 409);
            }

            $course = Course::create([
                'tutor_id' => $user->id,
                'title' => $data['title'],
                'description' => $data['description'] ?? '',
                'type' => $data['type'],
                'price' => $data['type'] === 'paid' ? $data['price'] : 0,
                'icon' => $data['icon'] ?? '📚',
                'color' => $data['color'] ?? 'purple',
            ]);

            // Return normalized response
            $response = [
                'id' => $course->id,
                'course_id' => $course->id,
                'title' => $course->title,
                'name' => $course->title,
                'course_name' => $course->title,
                'description' => $course->description,
                'type' => $course->type,
                'price' => $course->price,
                'icon' => $course->icon,
                'color' => $course->color,
                'iconColor' => $course->color,
                'students' => 0,
                'lessons' => 0,
                'created_at' => $course->created_at,
                'updated_at' => $course->updated_at,
            ];

            return response()->json([
                'success' => true,
                'message' => 'Course created successfully',
                'data' => $response,
                'course' => $response,
            ], 201);

        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Error creating course: ' . $e->getMessage(),
            ], 500);
        }
    }

    /**
     * Get a single course
     * GET /api/tutor/courses/{id}
     */
    public function show($id)
    {
        try {
            $user = auth()->user();
            $course = Course::find($id);

            if (!$course) {
                return response()->json([
                    'success' => false,
                    'message' => 'Course not found',
                ], 404);
            }

            // Verify the tutor owns the course
            if ($course->tutor_id !== $user->id) {
                return response()->json([
                    'success' => false,
                    'message' => 'Unauthorized: You do not own this course',
                ], 403);
            }

            return response()->json([
                'success' => true,
                'data' => $course,
            ], 200);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Error fetching course: ' . $e->getMessage(),
            ], 500);
        }
    }

    /**
     * Update a course
     * PUT /api/tutor/courses/{id}
     */
    public function update(Request $request, $id)
    {
        $user = auth()->user();
        $course = Course::find($id);

        if (!$course) {
            return response()->json([
                'success' => false,
                'message' => 'Course not found',
            ], 404);
        }

        // Verify the tutor owns the course
        if ($course->tutor_id !== $user->id) {
            return response()->json([
                'success' => false,
                'message' => 'Unauthorized: You do not own this course',
            ], 403);
        }

        $validator = Validator::make($request->all(), [
            'title' => 'nullable|string|max:255',
            'description' => 'nullable|string',
            'type' => 'nullable|in:free,paid',
            'price' => 'nullable|numeric|min:0',
            'icon' => 'nullable|string',
            'color' => 'nullable|string',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'Validation failed',
                'errors' => $validator->errors(),
            ], 422);
        }

        try {
            $data = $validator->validated();

            $course->update([
                'title' => $data['title'] ?? $course->title,
                'description' => $data['description'] ?? $course->description,
                'type' => $data['type'] ?? $course->type,
                'price' => isset($data['price']) ? $data['price'] : $course->price,
                'icon' => $data['icon'] ?? $course->icon,
                'color' => $data['color'] ?? $course->color,
            ]);

            return response()->json([
                'success' => true,
                'message' => 'Course updated successfully',
                'data' => $course,
            ], 200);

        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Error updating course: ' . $e->getMessage(),
            ], 500);
        }
    }

    /**
     * Delete a course
     * DELETE /api/tutor/courses/{id}
     */
    public function destroy($id)
    {
        try {
            $user = auth()->user();
            $course = Course::find($id);

            if (!$course) {
                return response()->json([
                    'success' => false,
                    'message' => 'Course not found',
                ], 404);
            }

            // Verify the tutor owns the course
            if ($course->tutor_id !== $user->id) {
                return response()->json([
                    'success' => false,
                    'message' => 'Unauthorized: You do not own this course',
                ], 403);
            }

            // Delete associated lessons
            $course->lessons()->delete();

            $course->delete();

            return response()->json([
                'success' => true,
                'message' => 'Course deleted successfully',
            ], 200);

        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Error deleting course: ' . $e->getMessage(),
            ], 500);
        }
    }

    /**
     * Helper: Get course category from title
     */
    private function getCategoryFromTitle($title)
    {
        $categories = [
            'mathematics' => 'Mathematics',
            'math' => 'Mathematics',
            'calculus' => 'Mathematics',
            'algebra' => 'Mathematics',
            'geometry' => 'Mathematics',
            'physics' => 'Sciences',
            'chemistry' => 'Sciences',
            'biology' => 'Sciences',
            'science' => 'Sciences',
            'english' => 'Languages',
            'language' => 'Languages',
            'spanish' => 'Languages',
            'french' => 'Languages',
            'history' => 'Humanities',
            'literature' => 'Humanities',
            'humanities' => 'Humanities',
            'computer' => 'Technology',
            'programming' => 'Technology',
            'web' => 'Technology',
            'technology' => 'Technology',
            'coding' => 'Technology',
        ];
        
        $lowerTitle = strtolower($title);
        foreach ($categories as $key => $category) {
            if (strpos($lowerTitle, $key) !== false) {
                return $category;
            }
        }
        
        return 'General';
    }
}
