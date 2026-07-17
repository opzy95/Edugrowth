<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class TutorQualification extends Model
{
    /**
     * The table associated with the model.
     *
     * @var string
     */
    protected $table = 'tutor_qualifications';

    /**
     * The attributes that are mass assignable.
     *
     * @var array<int, string>
     */
    protected $fillable = [
        'tutor_id',
        'degree',
        'institution',
        'year',
    ];

    /**
     * Get the tutor that owns this qualification.
     */
    public function tutor(): BelongsTo
    {
        return $this->belongsTo(User::class, 'tutor_id');
    }
}
