<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class LiveClass extends Model
{
    protected $table = 'live_classes';

    protected $primaryKey = 'id';

    public $incrementing = true;

    protected $keyType = 'int';

    public $timestamps = true;

    protected $fillable = ['course_id', 'tutor_id', 'scheduled_at', 'status', 'meeting_room', 'description'];

    protected $casts = [
        'scheduled_at' => 'datetime',
        'created_at' => 'datetime',
        'updated_at' => 'datetime',
    ];

    /**
     * Get the course that owns the live class
     */
    public function course(): BelongsTo
    {
        return $this->belongsTo(Course::class, 'course_id');
    }

    /**
     * Get the tutor that owns the live class
     */
    public function tutor(): BelongsTo
    {
        return $this->belongsTo(User::class, 'tutor_id');
    }

    /**
     * Get all attendance records for this live class
     */
    public function attendance(): HasMany
    {
        return $this->hasMany(LiveAttendance::class, 'live_class_id');
    }

    /**
     * Generate meeting URL
     */
    public function getMeetingUrl(): string
    {
        return "https://meet.jit.si/" . $this->meeting_room;
    }

    /**
     * Check if the class is live
     */
    public function isLive(): bool
    {
        return $this->status === 'live';
    }

    /**
     * Check if the class is ended
     */
    public function isEnded(): bool
    {
        return $this->status === 'ended';
    }

    /**
     * Check if the class is scheduled
     */
    public function isScheduled(): bool
    {
        return $this->status === 'scheduled';
    }

    /**
     * Start the live class
     */
    public function start(): bool
    {
        $this->status = 'live';
        return $this->save();
    }

    /**
     * End the live class
     */
    public function end(): bool
    {
        $this->status = 'ended';
        return $this->save();
    }

    /**
     * Get minutes until class starts
     */
    public function getMinutesUntilStart(): int
    {
        return (int) $this->scheduled_at->diffInMinutes(now(), false);
    }

    /**
     * Get formatted scheduled time
     */
    public function getFormattedScheduledAt(): string
    {
        return $this->scheduled_at->format('d M Y, h:i A');
    }
}
