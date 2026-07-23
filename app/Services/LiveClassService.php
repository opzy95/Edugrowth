<?php

namespace App\Services;

use App\Models\LiveClass;
use App\Models\LiveAttendance;
use App\Models\User;
use App\Models\Enrollment;
use Carbon\Carbon;

class LiveClassService
{
    /**
     * Generate a unique meeting room identifier
     */
    public function generateMeetingRoom(int $courseId, int $liveClassId): string
    {
        return "edugrowth-course-{$courseId}-live-{$liveClassId}";
    }

    /**
     * Create a live class with validation
     */
    public function createLiveClass(User $tutor, array $data): LiveClass
    {
        // Validate the tutor owns the course
        $course = $tutor->courses()->find($data['course_id']);
        if (!$course) {
            throw new \Exception('Course not found');
        }

        $liveClass = LiveClass::create([
            'course_id' => $data['course_id'],
            'tutor_id' => $tutor->id,
            'scheduled_at' => $data['scheduled_at'],
            'description' => $data['description'] ?? null,
            'status' => 'scheduled',
            'meeting_room' => '', // Temporary, will be updated after creation
        ]);

        // Generate meeting room with the ID
        $liveClass->meeting_room = $this->generateMeetingRoom($data['course_id'], $liveClass->id);
        $liveClass->save();

        return $liveClass;
    }

    /**
     * Start a live class
     */
    public function startLiveClass(LiveClass $liveClass, User $tutor): void
    {
        if ($liveClass->tutor_id !== $tutor->id) {
            throw new \Exception('Unauthorized');
        }

        if (!$liveClass->isScheduled()) {
            throw new \Exception('Only scheduled classes can be started');
        }

        $liveClass->start();
    }

    /**
     * End a live class
     */
    public function endLiveClass(LiveClass $liveClass, User $tutor): void
    {
        if ($liveClass->tutor_id !== $tutor->id) {
            throw new \Exception('Unauthorized');
        }

        if ($liveClass->isEnded()) {
            throw new \Exception('Class already ended');
        }

        $liveClass->end();
    }

    /**
     * Record student attendance
     */
    public function recordAttendance(LiveClass $liveClass, User $student): LiveAttendance
    {
        // Verify student is enrolled
        $enrollment = Enrollment::where('student_id', $student->id)
            ->where('course_id', $liveClass->course_id)
            ->first();

        if (!$enrollment) {
            throw new \Exception('Student not enrolled in this course');
        }

        // Verify class is live
        if (!$liveClass->isLive()) {
            throw new \Exception('Class is not live');
        }

        // Check if already attended
        $existing = LiveAttendance::where('live_class_id', $liveClass->id)
            ->where('student_id', $student->id)
            ->first();

        if ($existing) {
            return $existing;
        }

        // Create attendance record
        return LiveAttendance::create([
            'live_class_id' => $liveClass->id,
            'student_id' => $student->id,
            'joined_at' => now(),
        ]);
    }

    /**
     * Mark student as left
     */
    public function markStudentLeft(LiveClass $liveClass, User $student): LiveAttendance
    {
        $attendance = LiveAttendance::where('live_class_id', $liveClass->id)
            ->where('student_id', $student->id)
            ->first();

        if (!$attendance) {
            throw new \Exception('Attendance record not found');
        }

        $attendance->markAsLeft();
        return $attendance;
    }

    /**
     * Get attendance summary for a live class
     */
    public function getAttendanceSummary(LiveClass $liveClass): array
    {
        $attendance = LiveAttendance::where('live_class_id', $liveClass->id)
            ->with('student')
            ->orderBy('joined_at', 'asc')
            ->get();

        return [
            'total_students' => $attendance->count(),
            'students' => $attendance->map(function ($record) {
                return [
                    'id' => $record->student->id,
                    'name' => $record->student->name,
                    'joined_at' => $record->getFormattedJoinedAt(),
                    'duration' => $record->getDurationInMinutes(),
                ];
            })->toArray(),
        ];
    }

    /**
     * Get minutes until class starts
     */
    public function getMinutesUntilStart(LiveClass $liveClass): int
    {
        return $liveClass->getMinutesUntilStart();
    }

    /**
     * Check if student can join
     */
    public function canStudentJoin(LiveClass $liveClass, User $student): array
    {
        $response = [
            'can_join' => false,
            'reason' => '',
        ];

        // Check if student is enrolled
        $enrollment = Enrollment::where('student_id', $student->id)
            ->where('course_id', $liveClass->course_id)
            ->first();

        if (!$enrollment) {
            $response['reason'] = 'Not enrolled in this course';
            return $response;
        }

        // Check if class is live
        if (!$liveClass->isLive()) {
            if ($liveClass->isScheduled()) {
                $minutesUntilStart = $this->getMinutesUntilStart($liveClass);
                $response['reason'] = "Class starts in {$minutesUntilStart} minutes";
            } else {
                $response['reason'] = 'Class has ended';
            }
            return $response;
        }

        $response['can_join'] = true;
        return $response;
    }

    /**
     * Get live classes for student (enrolled courses only)
     */
    public function getStudentLiveClasses(User $student, ?string $status = null): array
    {
        $enrolledCourses = Enrollment::where('student_id', $student->id)
            ->pluck('course_id');

        $query = LiveClass::whereIn('course_id', $enrolledCourses)
            ->with(['course', 'tutor']);

        if ($status) {
            $query->where('status', $status);
        }

        return $query->orderBy('scheduled_at', 'desc')->get()->toArray();
    }

    /**
     * Delete a live class
     */
    public function deleteLiveClass(LiveClass $liveClass, User $tutor): void
    {
        if ($liveClass->tutor_id !== $tutor->id) {
            throw new \Exception('Unauthorized');
        }

        if (!$liveClass->isScheduled()) {
            throw new \Exception('Can only delete scheduled classes');
        }

        $liveClass->delete();
    }
}
