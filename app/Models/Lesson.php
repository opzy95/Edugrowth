<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Lesson extends Model
{
    use HasFactory;

    /**
     * The table associated with the model
     */
    protected $table = 'lessons';

    /**
     * The attributes that are mass assignable
     */
    protected $fillable = [
        'course_id',
        'tutor_id',
        'title',
        'description',
        'type',
        'video_url',
        'content',
        'file_path',
        'file_name',
        'order',
        'subject_id',
        'grade',
        'subject',
        'status',
    ];

    /**
     * The attributes that should be cast to native types
     */
    protected $casts = [
        'created_at' => 'datetime',
        'updated_at' => 'datetime',
    ];

    /**
     * Get the course that owns the lesson
     */
    public function course()
    {
        return $this->belongsTo(Course::class, 'course_id');
    }

    /**
     * Get the tutor that owns the lesson
     */
    public function tutor()
    {
        return $this->belongsTo(User::class, 'tutor_id');
    }

    /**
     * Scope: Get only published lessons
     */
    public function scopePublished($query)
    {
        return $query->where('status', 'PUBLISHED');
    }

    /**
     * Scope: Get only draft lessons
     */
    public function scopeDraft($query)
    {
        return $query->where('status', 'DRAFT');
    }

    /**
     * Scope: Get lessons for a specific grade
     */
    public function scopeByGrade($query, $grade)
    {
        return $query->where('grade', $grade);
    }

    /**
     * Get lessons by type (video, text, file)
     */
    public function scopeByType($query, $type)
    {
        return $query->where('type', $type);
    }

    /**
     * Scope: Get lessons for a specific tutor
     */
    public function scopeForTutor($query, $tutorId)
    {
        return $query->where('tutor_id', $tutorId);
    }

    /**
     * Get the quiz for this lesson (one-to-one relationship)
     */
    public function quiz()
    {
        return $this->hasOne(Quiz::class, 'lesson_id');
    }
}
