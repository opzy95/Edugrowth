<?php

namespace App\Http\Controllers;

use App\Models\LiveClass;
use App\Models\LiveAttendance;
use App\Models\Enrollment;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\Auth;
use Carbon\Carbon;

class LiveClassController extends Controller
{
    /**
     * Get all live classes for a tutor
     */
    public function getTutorLiveClasses(): JsonResponse
    {
        $tutor = Auth::user();

        if (!$tutor || $tutor->role !== 'tutor') {
            return response()->json(['error' => 'Unauthorized'], 403);
        }

        $liveClasses = LiveClass::where('tutor_id', $tutor->id)
            ->with('course')
            ->orderBy('scheduled_at', 'desc')
            ->get();

        return response()->json($liveClasses);
    }

    /**
     * Create a new live class
     */
    public function createLiveClass(Request $request): JsonResponse
    {
        $tutor = Auth::user();

        if (!$tutor || $tutor->role !== 'tutor') {
            return response()->json(['error' => 'Unauthorized'], 403);
        }

        $validated = $request->validate([
            'course_id' => 'required|exists:courses,id',
            'scheduled_at' => 'required|date|after:now',
            'description' => 'nullable|string|max:1000',
        ]);

        // Verify the tutor owns this course
        $course = $tutor->courses()->find($validated['course_id']);
        if (!$course) {
            return response()->json(['error' => 'Course not found'], 404);
        }

        // Generate unique meeting room
        $meetingRoom = 'edugrowth-course-' . $validated['course_id'] . '-live-' . uniqid();

        $liveClass = LiveClass::create([
            'course_id' => $validated['course_id'],
            'tutor_id' => $tutor->id,
            'scheduled_at' => $validated['scheduled_at'],
            'meeting_room' => $meetingRoom,
            'description' => $validated['description'] ?? null,
            'status' => 'scheduled',
        ]);

        return response()->json($liveClass, 201);
    }

    /**
     * Start a live class
     */
    public function startLiveClass(int $liveClassId): JsonResponse
    {
        $tutor = Auth::user();

        if (!$tutor || $tutor->role !== 'tutor') {
            return response()->json(['error' => 'Unauthorized'], 403);
        }

        $liveClass = LiveClass::find($liveClassId);

        if (!$liveClass) {
            return response()->json(['error' => 'Live class not found'], 404);
        }

        if ($liveClass->tutor_id !== $tutor->id) {
            return response()->json(['error' => 'Unauthorized'], 403);
        }

        $liveClass->start();

        return response()->json([
            'message' => 'Live class started',
            'liveClass' => $liveClass,
            'meetingUrl' => $liveClass->getMeetingUrl(),
        ]);
    }

    /**
     * End a live class
     */
    public function endLiveClass(int $liveClassId): JsonResponse
    {
        $tutor = Auth::user();

        if (!$tutor || $tutor->role !== 'tutor') {
            return response()->json(['error' => 'Unauthorized'], 403);
        }

        $liveClass = LiveClass::find($liveClassId);

        if (!$liveClass) {
            return response()->json(['error' => 'Live class not found'], 404);
        }

        if ($liveClass->tutor_id !== $tutor->id) {
            return response()->json(['error' => 'Unauthorized'], 403);
        }

        $liveClass->end();

        return response()->json([
            'message' => 'Live class ended',
            'liveClass' => $liveClass,
        ]);
    }

    /**
     * Get live classes for enrolled courses (for students)
     */
    public function getStudentLiveClasses(): JsonResponse
    {
        $student = Auth::user();

        if (!$student || $student->role !== 'student') {
            return response()->json(['error' => 'Unauthorized'], 403);
        }

        // Get all courses the student is enrolled in
        $enrolledCourses = Enrollment::where('student_id', $student->id)
            ->pluck('course_id');

        // Get live classes for those courses
        $liveClasses = LiveClass::whereIn('course_id', $enrolledCourses)
            ->with(['course', 'tutor'])
            ->orderBy('scheduled_at', 'desc')
            ->get();

        return response()->json($liveClasses);
    }

    /**
     * Get live classes by status (for students)
     */
    public function getStudentLiveClassesByStatus(string $status): JsonResponse
    {
        $student = Auth::user();

        if (!$student || $student->role !== 'student') {
            return response()->json(['error' => 'Unauthorized'], 403);
        }

        // Validate status
        if (!in_array($status, ['scheduled', 'live', 'ended'])) {
            return response()->json(['error' => 'Invalid status'], 400);
        }

        // Get all courses the student is enrolled in
        $enrolledCourses = Enrollment::where('student_id', $student->id)
            ->pluck('course_id');

        // Get live classes for those courses with specified status
        $liveClasses = LiveClass::whereIn('course_id', $enrolledCourses)
            ->where('status', $status)
            ->with(['course', 'tutor'])
            ->orderBy('scheduled_at', 'desc')
            ->get();

        return response()->json($liveClasses);
    }

    /**
     * Join a live class (record attendance)
     */
    public function joinLiveClass(int $liveClassId): JsonResponse
    {
        $student = Auth::user();

        if (!$student || $student->role !== 'student') {
            return response()->json(['error' => 'Unauthorized'], 403);
        }

        $liveClass = LiveClass::find($liveClassId);

        if (!$liveClass) {
            return response()->json(['error' => 'Live class not found'], 404);
        }

        // Verify student is enrolled in the course
        $enrollment = Enrollment::where('student_id', $student->id)
            ->where('course_id', $liveClass->course_id)
            ->first();

        if (!$enrollment) {
            return response()->json(['error' => 'Not enrolled in this course'], 403);
        }

        // Verify class is live
        if (!$liveClass->isLive()) {
            return response()->json(['error' => 'Class is not live'], 400);
        }

        // Check if student already joined
        $attendance = LiveAttendance::where('live_class_id', $liveClassId)
            ->where('student_id', $student->id)
            ->first();

        if ($attendance) {
            return response()->json([
                'message' => 'Already joined',
                'meetingUrl' => $liveClass->getMeetingUrl(),
            ]);
        }

        // Record attendance
        LiveAttendance::create([
            'live_class_id' => $liveClassId,
            'student_id' => $student->id,
            'joined_at' => now(),
        ]);

        return response()->json([
            'message' => 'Joined successfully',
            'meetingUrl' => $liveClass->getMeetingUrl(),
        ]);
    }

    /**
     * Leave a live class
     */
    public function leaveLiveClass(int $liveClassId): JsonResponse
    {
        $student = Auth::user();

        if (!$student || $student->role !== 'student') {
            return response()->json(['error' => 'Unauthorized'], 403);
        }

        $attendance = LiveAttendance::where('live_class_id', $liveClassId)
            ->where('student_id', $student->id)
            ->first();

        if (!$attendance) {
            return response()->json(['error' => 'Attendance record not found'], 404);
        }

        $attendance->markAsLeft();

        return response()->json([
            'message' => 'Left successfully',
            'duration' => $attendance->getDurationInMinutes(),
        ]);
    }

    /**
     * Get attendance for a live class (tutor view)
     */
    public function getLiveClassAttendance(int $liveClassId): JsonResponse
    {
        $tutor = Auth::user();

        if (!$tutor || $tutor->role !== 'tutor') {
            return response()->json(['error' => 'Unauthorized'], 403);
        }

        $liveClass = LiveClass::find($liveClassId);

        if (!$liveClass) {
            return response()->json(['error' => 'Live class not found'], 404);
        }

        if ($liveClass->tutor_id !== $tutor->id) {
            return response()->json(['error' => 'Unauthorized'], 403);
        }

        $attendance = LiveAttendance::where('live_class_id', $liveClassId)
            ->with('student')
            ->orderBy('joined_at', 'asc')
            ->get();

        return response()->json($attendance);
    }

    /**
     * Get live class details
     */
    public function getLiveClass(int $liveClassId): JsonResponse
    {
        $liveClass = LiveClass::with(['course', 'tutor', 'attendance'])
            ->find($liveClassId);

        if (!$liveClass) {
            return response()->json(['error' => 'Live class not found'], 404);
        }

        return response()->json($liveClass);
    }

    /**
     * Delete a live class (only if scheduled)
     */
    public function deleteLiveClass(int $liveClassId): JsonResponse
    {
        $tutor = Auth::user();

        if (!$tutor || $tutor->role !== 'tutor') {
            return response()->json(['error' => 'Unauthorized'], 403);
        }

        $liveClass = LiveClass::find($liveClassId);

        if (!$liveClass) {
            return response()->json(['error' => 'Live class not found'], 404);
        }

        if ($liveClass->tutor_id !== $tutor->id) {
            return response()->json(['error' => 'Unauthorized'], 403);
        }

        if (!$liveClass->isScheduled()) {
            return response()->json(['error' => 'Can only delete scheduled classes'], 400);
        }

        $liveClass->delete();

        return response()->json(['message' => 'Live class deleted']);
    }
}
