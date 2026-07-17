<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Quiz extends Model
{
    protected $table = 'quizzes';

    protected $fillable = [
        'lesson_id',
        'title',
        'duration_minutes',
        'passing_score',
        'shuffle_questions',
    ];

    protected $casts = [
        'duration_minutes' => 'integer',
        'passing_score' => 'integer',
        'shuffle_questions' => 'boolean',
    ];

    /**
     * Get the lesson this quiz belongs to
     */
    public function lesson()
    {
        return $this->belongsTo(Lesson::class);
    }

    /**
     * Get all questions for this quiz
     */
    public function questions()
    {
        return $this->hasMany(QuizQuestion::class);
    }
}
