<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class LiveAttendance extends Model
{
    protected $table = 'live_attendance';

    protected $primaryKey = 'id';

    public $incrementing = true;

    protected $keyType = 'int';

    public $timestamps = true;

    protected $fillable = ['live_class_id', 'student_id', 'joined_at', 'left_at'];

    protected $casts = [
        'joined_at' => 'datetime',
        'left_at' => 'datetime',
        'created_at' => 'datetime',
        'updated_at' => 'datetime',
    ];

    /**
     * Get the live class that this attendance belongs to
     */
    public function liveClass(): BelongsTo
    {
        return $this->belongsTo(LiveClass::class, 'live_class_id');
    }

    /**
     * Get the student that this attendance belongs to
     */
    public function student(): BelongsTo
    {
        return $this->belongsTo(User::class, 'student_id');
    }

    /**
     * Get the duration the student was in the class (in minutes)
     */
    public function getDurationInMinutes(): ?int
    {
        if (!$this->left_at) {
            return null;
        }
        return (int) $this->left_at->diffInMinutes($this->joined_at);
    }

    /**
     * Mark student as left
     */
    public function markAsLeft(): bool
    {
        $this->left_at = now();
        return $this->save();
    }

    /**
     * Get formatted joined time
     */
    public function getFormattedJoinedAt(): string
    {
        return $this->joined_at->format('h:i A');
    }
}
