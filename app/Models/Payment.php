<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Payment extends Model
{
    protected $fillable = [
        'appointment_id',
        'receipt_number',
        'amount',
        'method',
        'status',
        'paid_at',
        'midtrans_order_id',
        'midtrans_transaction_id',
        'midtrans_transaction_status',
        'qr_code_url',
        'qr_string',
        'payment_url',
        'va_bank',
        'va_number',
        'expires_at',
    ];

    protected function casts(): array
    {
        return [
            'amount' => 'integer',
            'paid_at' => 'datetime',
            'expires_at' => 'datetime',
        ];
    }

    public function appointment(): BelongsTo
    {
        return $this->belongsTo(Appointment::class);
    }
}
