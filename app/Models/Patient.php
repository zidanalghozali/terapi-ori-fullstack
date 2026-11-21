<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\HasManyThrough;

class Patient extends Model
{
    protected $fillable = [
        'user_id',
        'name',
        'whatsapp',
        'gender',
        'birth_date',
        'address',
        'complaint',
        'appointment_date',
        'appointment_time',
        'queue_number',
        'status',
    ];

    protected function casts(): array
    {
        return [
            'birth_date' => 'date',
            'appointment_date' => 'date',
        ];
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function appointments(): HasMany
    {
        return $this->hasMany(Appointment::class);
    }

    public function payments(): HasManyThrough
    {
        return $this->hasManyThrough(
            Payment::class,
            Appointment::class
        );
    }
}
