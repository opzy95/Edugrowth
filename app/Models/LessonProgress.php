<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class LessonProgress extends Model
{
    use HasFactory;

    protected $table = 'lesson_progress';

    protected $fillable = [
        'student_id',
        'lesson_id',
        'status',
        'lesson_read',
        'quiz_completed',
        'quiz_score',
        'attempts',
        'started_at',
        'completed_at',
    ];

    protected $casts = [
        'lesson_read' => 'boolean',
        'quiz_completed' => 'boolean',
        'started_at' => 'datetime',
        'completed_at' => 'datetime',
        'created_at' => 'datetime',
        'updated_at' => 'datetime',
    ];

    /**
     * Get the student that owns this progress record
     */
    public function student()
    {
        return $this->belongsTo(User::class, 'student_id');
    }

    /**
     * Get the lesson this progress is for
     */
    public function lesson()
    {
        return $this->belongsTo(Lesson::class);
    }

    /**
     * Mark lesson as started (set status to ongoing)
     */
    public function markStarted()
    {
        $this->status = 'ongoing';
        $this->started_at = now();
        $this->save();
        return $this;
    }

    /**
     * Mark lesson as completed (set status to finished)
     */
    public function markCompleted($quizScore = null)
    {
        $this->status = 'finished';
        $this->lesson_read = true;
        $this->quiz_completed = true;
        if ($quizScore !== null) {
            $this->quiz_score = $quizScore;
        }
        $this->completed_at = now();
        $this->save();
        return $this;
    }

    /**
     * Mark lesson as read
     */
    public function markLessonRead()
    {
        $this->lesson_read = true;
        $this->save();
        return $this;
    }

    /**
     * Mark quiz as completed
     */
    public function markQuizCompleted($score)
    {
        $this->quiz_completed = true;
        $this->quiz_score = $score;
        $this->attempts += 1;
        
        // If both lesson and quiz are done, mark as finished
        if ($this->lesson_read && $this->quiz_completed) {
            $this->status = 'finished';
            $this->completed_at = now();
        }
        
        $this->save();
        return $this;
    }

    /**
     * Get or create progress record for a student and lesson
     */
    public static function getOrCreate($studentId, $lessonId)
    {
        return self::firstOrCreate(
            ['student_id' => $studentId, 'lesson_id' => $lessonId],
            ['status' => 'not_started']
        );
    }
}
