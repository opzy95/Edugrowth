<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use Laravel\Sanctum\HasApiTokens;

class User extends Authenticatable
{
    use HasApiTokens, HasFactory, Notifiable;

    /**
     * The attributes that should be visible in JSON responses.
     *
     * @var array<int, string>
     */
    protected $visible = [
        'id',
        'name',
        'email',
        'role',
        'is_approved',
        'approved_at',
        'first_name',
        'last_name',
        'title',
        'biography',
        'location',
        'phone',
        'avatar_url',
        'education_level',
    ];

    /**
     * The attributes that are mass assignable.
     *
     * @var array<int, string>
     */
    protected $fillable = [
        'name',
        'email',
        'password',
        'role',
        'is_approved',
        'approved_at',
        'first_name',
        'last_name',
        'title',
        'biography',
        'location',
        'phone',
        'avatar',
        'avatar_url',
        'education_level',
        'core_subjects',
    ];

    /**
     * The attributes that should be hidden for serialization.
     *
     * @var array<int, string>
     */
    protected $hidden = [
        'password',
        'remember_token',
    ];

    /**
     * The attributes that should be cast.
     *
     * @var array<string, string>
     */
    protected $casts = [
        'email_verified_at' => 'datetime',
        'approved_at' => 'datetime',
    ];

    /**
     * Get the courses created by this tutor
     */
    public function courses()
    {
        return $this->hasMany(Course::class, 'tutor_id');
    }

    /**
     * Get the lessons created by this tutor
     */
    public function lessons()
    {
        return $this->hasMany(Lesson::class, 'tutor_id');
    }

    /**
     * Get the documents submitted by this tutor
     */
    public function documents()
    {
        return $this->hasMany(TutorDocument::class, 'tutor_id');
    }

    /**
     * Get the qualifications for this tutor
     */
    public function qualifications()
    {
        return $this->hasMany(TutorQualification::class, 'tutor_id');
    }

    /**
     * Get the live classes created by this tutor
     */
    public function liveClasses()
    {
        return $this->hasMany(LiveClass::class, 'tutor_id');
    }

    /**
     * Get the live classes attended by this student
     */
    public function liveAttendance()
    {
        return $this->hasMany(LiveAttendance::class, 'student_id');
    }

    /**
     * Check if user is a tutor
     */
    public function isTutor()
    {
        return $this->role === 'tutor';
    }

    /**
     * Check if user is approved
     */
    public function isApproved()
    {
        return $this->is_approved || ($this->approved_at && $this->approved_at <= now());
    }

    /**
     * Get count of approved documents
     */
    public function getApprovedDocumentCount(): int
    {
        return $this->documents()->approved()->count();
    }

    /**
     * Check if tutor is verified (has 2+ approved documents)
     */
    public function isVerified(): bool
    {
        return $this->getApprovedDocumentCount() >= 2;
    }

    /**
     * Get verification status string
     */
    public function getVerificationStatus(): string
    {
        return $this->isVerified() ? 'verified' : 'unverified';
    }
}
