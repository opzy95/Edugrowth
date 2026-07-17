<?php

namespace App\Http\Controllers;

use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Validator;

class TutorController extends Controller
{
    /**
     * Get the tutor's dashboard
     * Returns the current tutor's basic info
     */
    public function dashboard(Request $request)
    {
        try {
            $tutor = Auth::user();

            if (!$tutor || $tutor->role !== 'tutor') {
                return response()->json([
                    'success' => false,
                    'message' => 'Unauthorized: You must be a tutor to access this resource',
                ], 403);
            }

            // Get core subjects from JSON
            $coreSubjects = $tutor->core_subjects ? json_decode($tutor->core_subjects, true) : [];

            // Get qualifications
            $qualifications = $tutor->qualifications()->get(['degree', 'institution', 'year', 'id'])->toArray();

            // Debug: Log the tutor data
            \Log::info('[TutorController] Dashboard - User is_approved value:', [
                'user_id' => $tutor->id,
                'is_approved' => $tutor->is_approved,
                'is_approved_type' => gettype($tutor->is_approved),
                'is_approved_raw' => $tutor->getAttribute('is_approved'),
            ]);

            return response()->json([
                'success' => true,
                'data' => [
                    'user' => [
                        'id' => $tutor->id,
                        'name' => $tutor->name,
                        'display_name' => $tutor->name,
                        'first_name' => $tutor->first_name ?? '',
                        'last_name' => $tutor->last_name ?? '',
                        'email' => $tutor->email,
                        'phone' => $tutor->phone ?? '',
                        'avatar_url' => $tutor->avatar ? asset('storage/' . $tutor->avatar) : ($tutor->avatar_url ?? 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=200&h=200&fit=crop&crop=face'),
                        'avatar' => $tutor->avatar ?? '',
                        'title' => $tutor->title ?? '',
                        'location' => $tutor->location ?? '',
                        'biography' => $tutor->biography ?? '',
                        'role' => $tutor->role,
                        'is_approved' => (int) $tutor->is_approved,
                        'is_verified' => $tutor->isVerified(),
                        'core_subjects' => $coreSubjects,
                        'qualifications' => $qualifications,
                    ],
                ],
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Failed to load tutor dashboard',
                'error' => $e->getMessage(),
            ], 500);
        }
    }

    /**
     * Get the current tutor's profile
     */
    public function getProfile(Request $request)
    {
        try {
            $tutor = Auth::user();

            if (!$tutor || $tutor->role !== 'tutor') {
                return response()->json([
                    'success' => false,
                    'message' => 'Unauthorized: You must be a tutor to access this resource',
                ], 403);
            }

            // Get core subjects from JSON
            $coreSubjects = $tutor->core_subjects ? json_decode($tutor->core_subjects, true) : [];

            // Get qualifications
            $qualifications = $tutor->qualifications()->get(['degree', 'institution', 'year', 'id'])->toArray();

            return response()->json([
                'success' => true,
                'data' => [
                    'id' => $tutor->id,
                    'name' => $tutor->name,
                    'display_name' => $tutor->name,
                    'first_name' => $tutor->first_name ?? '',
                    'last_name' => $tutor->last_name ?? '',
                    'email' => $tutor->email,
                    'phone' => $tutor->phone ?? '',
                    'avatar_url' => $tutor->avatar ? asset('storage/' . $tutor->avatar) : ($tutor->avatar_url ?? 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=200&h=200&fit=crop&crop=face'),
                    'avatar' => $tutor->avatar ?? '',
                    'title' => $tutor->title ?? '',
                    'location' => $tutor->location ?? '',
                    'biography' => $tutor->biography ?? '',
                    'role' => $tutor->role,
                    'is_approved' => $tutor->is_approved,
                    'is_verified' => $tutor->isVerified(),
                    'core_subjects' => $coreSubjects,
                    'qualifications' => $qualifications,
                ],
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Failed to load tutor profile',
                'error' => $e->getMessage(),
            ], 500);
        }
    }

    /**
     * Update tutor's profile
     */
    public function updateProfile(Request $request)
    {
        try {
            $tutor = Auth::user();

            if (!$tutor || $tutor->role !== 'tutor') {
                return response()->json([
                    'success' => false,
                    'message' => 'Unauthorized: You must be a tutor to access this resource',
                ], 403);
            }

            $validator = Validator::make($request->all(), [
                'first_name' => 'nullable|string|max:100',
                'last_name' => 'nullable|string|max:100',
                'title' => 'nullable|string|max:150',
                'location' => 'nullable|string|max:255',
                'biography' => 'nullable|string|max:1000',
                'phone' => 'nullable|string|max:20',
                'core_subject_ids' => 'nullable|array',
                'core_subject_ids.*' => 'integer',
            ]);

            if ($validator->fails()) {
                return response()->json([
                    'success' => false,
                    'message' => 'Validation error',
                    'errors' => $validator->errors(),
                ], 422);
            }

            $validated = $validator->validated();

            \Log::info('[TutorController] updateProfile called', [
                'request_data' => $request->all(),
                'validated_data' => $validated,
            ]);

            // Handle core_subject_ids separately as JSON
            if (isset($validated['core_subject_ids'])) {
                \Log::info('[TutorController] Processing core_subject_ids', [
                    'core_subject_ids' => $validated['core_subject_ids'],
                ]);
                $validated['core_subjects'] = json_encode($validated['core_subject_ids']);
                unset($validated['core_subject_ids']);
            } else {
                // Initialize as empty array if not provided
                $validated['core_subjects'] = json_encode([]);
                \Log::info('[TutorController] No core_subject_ids provided, initializing empty array');
            }

            \Log::info('[TutorController] About to update tutor', [
                'tutor_id' => $tutor->id,
                'validated_data' => $validated,
            ]);

            // Update profile fields
            $tutor->update($validated);

            \Log::info('[TutorController] Tutor updated successfully', [
                'tutor_id' => $tutor->id,
                'core_subjects' => $tutor->core_subjects,
            ]);

            return response()->json([
                'success' => true,
                'message' => 'Profile updated successfully',
                'data' => [
                    'id' => $tutor->id,
                    'name' => $tutor->name,
                    'first_name' => $tutor->first_name,
                    'last_name' => $tutor->last_name,
                    'email' => $tutor->email,
                    'phone' => $tutor->phone,
                    'title' => $tutor->title,
                    'location' => $tutor->location,
                    'biography' => $tutor->biography,
                    'core_subjects' => $tutor->core_subjects ? json_decode($tutor->core_subjects, true) : [],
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
     * Get tutor's qualifications
     */
    public function getQualifications(Request $request)
    {
        try {
            $tutor = Auth::user();

            if (!$tutor || $tutor->role !== 'tutor') {
                return response()->json([
                    'success' => false,
                    'message' => 'Unauthorized: You must be a tutor to access this resource',
                ], 403);
            }

            // Get qualifications from database
            $qualifications = $tutor->qualifications()->get(['degree', 'institution', 'year', 'id'])->toArray();

            return response()->json([
                'success' => true,
                'data' => $qualifications,
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Failed to load qualifications',
                'error' => $e->getMessage(),
            ], 500);
        }
    }

    /**
     * Add a new qualification
     */
    public function addQualification(Request $request)
    {
        try {
            $tutor = Auth::user();

            if (!$tutor || $tutor->role !== 'tutor') {
                return response()->json([
                    'success' => false,
                    'message' => 'Unauthorized: You must be a tutor to access this resource',
                ], 403);
            }

            $validator = Validator::make($request->all(), [
                'degree' => 'required|string|max:255',
                'institution' => 'nullable|string|max:255',
                'year' => 'nullable|integer|min:1900|max:2099',
            ]);

            if ($validator->fails()) {
                return response()->json([
                    'success' => false,
                    'message' => 'Validation error',
                    'errors' => $validator->errors(),
                ], 422);
            }

            // In a full implementation, this would create a record in qualifications table
            return response()->json([
                'success' => true,
                'message' => 'Qualification added successfully',
                'data' => $validator->validated(),
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Failed to add qualification',
                'error' => $e->getMessage(),
            ], 500);
        }
    }

    /**
     * Delete a qualification
     */
    public function deleteQualification(Request $request, $qualificationId)
    {
        try {
            $tutor = Auth::user();

            if (!$tutor || $tutor->role !== 'tutor') {
                return response()->json([
                    'success' => false,
                    'message' => 'Unauthorized: You must be a tutor to access this resource',
                ], 403);
            }

            // In a full implementation, delete from qualifications table
            return response()->json([
                'success' => true,
                'message' => 'Qualification deleted successfully',
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Failed to delete qualification',
                'error' => $e->getMessage(),
            ], 500);
        }
    }

    /**
     * Get tutor's notification preferences
     */
    public function getNotifications(Request $request)
    {
        try {
            $tutor = Auth::user();

            if (!$tutor || $tutor->role !== 'tutor') {
                return response()->json([
                    'success' => false,
                    'message' => 'Unauthorized: You must be a tutor to access this resource',
                ], 403);
            }

            // Default notification preferences
            $notifications = [
                [
                    'key' => 'enrollment',
                    'label' => 'New Student Enrollment',
                    'description' => 'Get notified when a student enrolls in your course.',
                    'enabled' => true,
                    'is_enabled' => true,
                ],
                [
                    'key' => 'discussion',
                    'label' => 'Discussion Replies',
                    'description' => 'Receive alerts when someone replies to a discussion thread.',
                    'enabled' => true,
                    'is_enabled' => true,
                ],
                [
                    'key' => 'quiz',
                    'label' => 'Quiz Submissions',
                    'description' => 'Be notified when students submit a quiz.',
                    'enabled' => false,
                    'is_enabled' => false,
                ],
                [
                    'key' => 'report',
                    'label' => 'Weekly Performance Report',
                    'description' => 'Receive a weekly summary of your teaching performance.',
                    'enabled' => true,
                    'is_enabled' => true,
                ],
                [
                    'key' => 'platform',
                    'label' => 'Platform Announcements',
                    'description' => 'Stay updated with the latest EduGrowth platform news.',
                    'enabled' => false,
                    'is_enabled' => false,
                ],
            ];

            return response()->json([
                'success' => true,
                'data' => $notifications,
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Failed to load notification settings',
                'error' => $e->getMessage(),
            ], 500);
        }
    }

    /**
     * Update tutor's notification preferences
     */
    public function updateNotifications(Request $request)
    {
        try {
            $tutor = Auth::user();

            if (!$tutor || $tutor->role !== 'tutor') {
                return response()->json([
                    'success' => false,
                    'message' => 'Unauthorized: You must be a tutor to access this resource',
                ], 403);
            }

            $validator = Validator::make($request->all(), [
                '*.key' => 'required|string',
                '*.enabled' => 'required|boolean',
            ]);

            if ($validator->fails()) {
                return response()->json([
                    'success' => false,
                    'message' => 'Validation error',
                    'errors' => $validator->errors(),
                ], 422);
            }

            // In a full implementation, save to notification_preferences table
            return response()->json([
                'success' => true,
                'message' => 'Notification settings updated successfully',
                'data' => $request->all(),
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Failed to update notification settings',
                'error' => $e->getMessage(),
            ], 500);
        }
    }

    /**
     * Get tutor's statistics/teaching data
     */
    public function getStatistics(Request $request)
    {
        try {
            $tutor = Auth::user();

            if (!$tutor || $tutor->role !== 'tutor') {
                return response()->json([
                    'success' => false,
                    'message' => 'Unauthorized: You must be a tutor to access this resource',
                ], 403);
            }

            $stats = [
                'total_students' => 0,
                'active_courses' => $tutor->courses()->count(),
                'total_lessons' => $tutor->lessons()->count(),
                'avg_rating' => 4.5,
                'is_verified' => $tutor->isVerified(),
            ];

            return response()->json([
                'success' => true,
                'data' => $stats,
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Failed to load statistics',
                'error' => $e->getMessage(),
            ], 500);
        }
    }

    /**
     * Update tutor dashboard information (bulk save)
     */
    public function updateDashboard(Request $request)
    {
        try {
            $tutor = Auth::user();

            if (!$tutor || $tutor->role !== 'tutor') {
                return response()->json([
                    'success' => false,
                    'message' => 'Unauthorized',
                ], 403);
            }

            $validated = $request->validate([
                'title' => 'nullable|string|max:50',
                'location' => 'nullable|string|max:100',
                'biography' => 'nullable|string|max:400',
                'phone' => 'nullable|string|max:20',
            ]);

            $tutor->update($validated);

            return response()->json([
                'success' => true,
                'message' => 'Profile updated successfully',
                'data' => $tutor,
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
     * Upload tutor avatar
     */
    public function uploadAvatar(Request $request)
    {
        try {
            $request->validate([
                'avatar' => 'required|image|mimes:jpeg,png,jpg,gif|max:2048',
            ]);

            $tutor = Auth::user();

            // Delete old avatar if exists
            if ($tutor->avatar && \Illuminate\Support\Facades\Storage::disk('public')->exists($tutor->avatar)) {
                \Illuminate\Support\Facades\Storage::disk('public')->delete($tutor->avatar);
            }

            // Store new avatar
            $path = $request->file('avatar')->store('avatars/tutors/' . $tutor->id, 'public');

            // Update user record
            $tutor->update(['avatar' => $path]);

            return response()->json([
                'success' => true,
                'message' => 'Avatar uploaded successfully',
                'avatar_url' => asset('storage/' . $path),
                'data' => [
                    'avatar_path' => $path,
                    'avatar_url' => asset('storage/' . $path),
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
     * Get tutor's core subjects
     */
    public function getCoreSubjects(Request $request)
    {
        try {
            $tutor = Auth::user();

            if (!$tutor || $tutor->role !== 'tutor') {
                return response()->json([
                    'success' => false,
                    'message' => 'Unauthorized: You must be a tutor to access this resource',
                ], 403);
            }

            // Get core_subjects from users table (stored as JSON)
            $subjects = $tutor->core_subjects ? json_decode($tutor->core_subjects, true) : [];

            return response()->json([
                'success' => true,
                'data' => $subjects,
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Failed to load subjects',
                'error' => $e->getMessage(),
            ], 500);
        }
    }

    /**
     * Update tutor's core subjects
     */
    public function updateCoreSubjects(Request $request)
    {
        try {
            \Log::info('[TutorController] updateCoreSubjects called', ['request' => $request->all()]);
            
            $validated = $request->validate([
                'subjects' => 'array|required',
                'subjects.*' => 'string|max:100',
            ]);

            $tutor = Auth::user();
            
            \Log::info('[TutorController] Tutor found', ['tutor_id' => $tutor->id, 'current_subjects' => $tutor->core_subjects]);

            // Save subjects to the core_subjects JSON column
            $encoded = json_encode($validated['subjects']);
            \Log::info('[TutorController] Encoding subjects to JSON', ['encoded' => $encoded]);
            
            $tutor->update(['core_subjects' => $encoded]);
            
            \Log::info('[TutorController] Core subjects updated successfully', ['subjects' => $validated['subjects']]);

            return response()->json([
                'success' => true,
                'message' => 'Core subjects updated successfully',
                'data' => $validated['subjects'],
            ]);
        } catch (\Illuminate\Validation\ValidationException $e) {
            \Log::error('[TutorController] Validation error in updateCoreSubjects', ['errors' => $e->errors()]);
            return response()->json([
                'success' => false,
                'message' => 'Validation error',
                'errors' => $e->errors(),
            ], 422);
        } catch (\Exception $e) {
            \Log::error('[TutorController] Exception in updateCoreSubjects', ['error' => $e->getMessage(), 'trace' => $e->getTraceAsString()]);
            return response()->json([
                'success' => false,
                'message' => 'Failed to update subjects',
                'error' => $e->getMessage(),
            ], 500);
        }
    }

    /**
     * Update qualifications (batch save)
     */
    public function updateQualifications(Request $request)
    {
        try {
            $tutor = Auth::user();

            if (!$tutor || $tutor->role !== 'tutor') {
                return response()->json([
                    'success' => false,
                    'message' => 'Unauthorized: You must be a tutor to access this resource',
                ], 403);
            }

            $validated = $request->validate([
                'qualifications' => 'array|required',
                'qualifications.*.degree' => 'string|required|max:255',
                'qualifications.*.institution' => 'string|nullable|max:255',
                'qualifications.*.year' => 'string|nullable|max:4',
            ]);

            // Delete existing qualifications for this tutor
            $tutor->qualifications()->delete();

            // Create new qualifications
            foreach ($validated['qualifications'] as $qual) {
                $tutor->qualifications()->create([
                    'degree' => $qual['degree'],
                    'institution' => $qual['institution'] ?? '',
                    'year' => $qual['year'] ?? '',
                ]);
            }

            return response()->json([
                'success' => true,
                'message' => 'Qualifications updated successfully',
                'data' => $validated['qualifications'],
            ]);
        } catch (\Illuminate\Validation\ValidationException $e) {
            return response()->json([
                'success' => false,
                'message' => 'Validation error',
                'errors' => $e->errors(),
            ], 422);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Failed to update qualifications',
                'error' => $e->getMessage(),
            ], 500);
        }
    }
}
