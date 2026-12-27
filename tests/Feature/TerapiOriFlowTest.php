<?php

use App\Models\Appointment;
use App\Models\Patient;
use App\Models\Payment;
use App\Models\User;
use App\Services\MidtransService;

test('patient can register, view detail page without appointments, and book an appointment', function () {
    $response = $this->post('/register', [
        'name' => 'Budi Santoso',
        'email' => 'budi@example.com',
        'whatsapp' => '081234567890',
        'gender' => 'Laki-laki',
        'birth_date' => '1995-05-10',
        'address' => 'Jl. Merdeka No. 1',
        'password' => 'password123',
        'password_confirmation' => 'password123',
    ]);

    $response->assertRedirect('/dashboard-pasien');

    $user = User::where('email', 'budi@example.com')->firstOrFail();
    $patient = $user->patient;
    expect($patient)->not->toBeNull();

    $admin = User::factory()->create(['role' => 'admin']);
    $this->actingAs($admin)
        ->get("/patients/{$patient->id}")
        ->assertOk();

    $tomorrow = now()->addDay()->toDateString();

    $this->actingAs($user)
        ->post('/pendaftaran', [
            'complaint' => 'Nyeri punggung',
            'appointment_date' => $tomorrow,
            'appointment_time' => '16:00',
            'consent' => true,
        ])
        ->assertRedirect('/pendaftaran');

    $this->assertDatabaseHas('appointments', [
        'patient_id' => $patient->id,
        'appointment_time' => '16:00',
        'status' => 'Menunggu',
    ]);
});

test('midtrans webhook handles expire and settlement correctly', function () {
    config()->set('midtrans.signature_secret_key', 'test-secret-key');

    $patientUser = User::factory()->create(['role' => 'patient']);
    $patient = Patient::create([
        'user_id' => $patientUser->id,
        'name' => 'Siti Aminah',
        'whatsapp' => '081298765432',
        'gender' => 'Perempuan',
        'birth_date' => '1992-03-15',
        'address' => 'Jl. Melati No. 2',
    ]);

    $appointment = Appointment::create([
        'patient_id' => $patient->id,
        'appointment_date' => now()->toDateString(),
        'appointment_time' => '20:00',
        'queue_number' => 'TO-010126-001',
        'status' => 'Selesai',
    ]);

    $payment = Payment::create([
        'appointment_id' => $appointment->id,
        'amount' => 100000,
        'method' => 'QRIS',
        'status' => 'Belum Dibayar',
        'midtrans_order_id' => 'ORI-TEST-001',
        'midtrans_transaction_id' => 'tx-001',
        'midtrans_transaction_status' => 'pending',
    ]);

    $expireSignature = hash('sha512', 'ORI-TEST-001202100000.00test-secret-key');

    $this->postJson('/midtrans/notification', [
        'order_id' => 'ORI-TEST-001',
        'status_code' => '202',
        'gross_amount' => '100000.00',
        'signature_key' => $expireSignature,
        'transaction_status' => 'expire',
        'transaction_id' => 'tx-001',
    ])->assertOk();

    expect($payment->fresh()->status)->toBe('Kedaluwarsa');

    // Admin can record a new Tunai payment after QRIS expired
    $admin = User::factory()->create(['role' => 'admin']);
    $this->actingAs($admin)
        ->post("/appointments/{$appointment->id}/payment", [
            'method' => 'Tunai',
        ])
        ->assertRedirect();

    $freshPayment = $appointment->fresh()->payment;
    expect($freshPayment->status)->toBe('Lunas');
    expect($freshPayment->method)->toBe('Tunai');
    expect($freshPayment->receipt_number)->not->toBeNull();
});

test('admin can create midtrans transfer bank snap payment and check status to lunas', function () {
    $patientUser = User::factory()->create(['role' => 'patient']);
    $patient = Patient::create([
        'user_id' => $patientUser->id,
        'name' => 'Andi Wijaya',
        'whatsapp' => '081234560000',
        'gender' => 'Laki-laki',
        'birth_date' => '1990-01-10',
        'address' => 'Jl. Sudirman No. 10',
    ]);

    $appointment = Appointment::create([
        'patient_id' => $patient->id,
        'appointment_date' => now()->toDateString(),
        'appointment_time' => '16:00',
        'queue_number' => 'TO-251226-001',
        'status' => 'Selesai',
    ]);

    $this->mock(MidtransService::class, function ($mock) {
        $mock->shouldReceive('createBankTransfer')
            ->once()
            ->andReturn((object) [
                'status_code' => '201',
                'transaction_id' => 'va-tx-999',
                'transaction_status' => 'pending',
                'va_numbers' => [
                    (object) [
                        'bank' => 'bca',
                        'va_number' => '12345678901',
                    ],
                ],
            ]);

        $mock->shouldReceive('getStatus')
            ->once()
            ->andReturn((object) [
                'transaction_status' => 'settlement',
                'transaction_id' => 'va-tx-999',
                'va_numbers' => [
                    (object) [
                        'bank' => 'bca',
                        'va_number' => '12345678901',
                    ],
                ],
            ]);
    });

    $admin = User::factory()->create(['role' => 'admin']);

    $this->actingAs($admin)
        ->post("/appointments/{$appointment->id}/payment", [
            'method' => 'Transfer Bank',
            'bank' => 'bca',
        ])
        ->assertRedirect();

    $payment = $appointment->fresh()->payment;
    expect($payment->status)->toBe('Belum Dibayar');
    expect($payment->method)->toBe('Transfer Bank');
    expect($payment->va_bank)->toBe('BCA');
    expect($payment->va_number)->toBe('12345678901');

    $this->actingAs($patientUser)
        ->post("/payments/{$payment->id}/check-status")
        ->assertRedirect();

    $updated = $payment->fresh();
    expect($updated->status)->toBe('Lunas');
    expect($updated->va_bank)->toBe('BCA');
    expect($updated->va_number)->toBe('12345678901');
    expect($updated->receipt_number)->not->toBeNull();
});

test('patient can retry expired midtrans payment', function () {
    $patientUser = User::factory()->create(['role' => 'patient']);

    $patient = Patient::create([
        'user_id' => $patientUser->id,
        'name' => 'Siti Rahma',
        'whatsapp' => '081234560001',
        'gender' => 'Perempuan',
        'birth_date' => '1992-05-15',
        'address' => 'Jl. Merdeka No. 5',
    ]);

    $appointment = Appointment::create([
        'patient_id' => $patient->id,
        'appointment_date' => now()->toDateString(),
        'appointment_time' => '14:00',
        'queue_number' => 'TO-261226-002',
        'status' => 'Selesai',
    ]);

    $expiredPayment = \App\Models\Payment::create([
        'appointment_id' => $appointment->id,
        'amount' => 100000,
        'method' => 'QRIS',
        'status' => 'Kedaluwarsa',
        'midtrans_order_id' => 'ORI-EXPIRED-123',
        'expires_at' => now()->subHour(),
    ]);

    $this->mock(MidtransService::class, function ($mock) {
        $mock->shouldReceive('createQris')
            ->once()
            ->andReturn((object) [
                'status_code' => '201',
                'transaction_id' => 'qris-tx-new',
                'transaction_status' => 'pending',
                'actions' => [
                    (object) [
                        'name' => 'generate-qr-code',
                        'url' => 'https://api.sandbox.midtrans.com/v2/qris/qr-code-new.png',
                    ],
                ],
            ]);
    });

    $this->actingAs($patientUser)
        ->post("/patient/appointments/{$appointment->id}/payment", [
            'method' => 'QRIS',
        ])
        ->assertRedirect();

    $newPayment = $appointment->fresh()->payment;
    expect($newPayment->id)->not->toBe($expiredPayment->id);
    expect($newPayment->status)->toBe('Belum Dibayar');
    expect($newPayment->qr_code_url)->toBe('https://api.sandbox.midtrans.com/v2/qris/qr-code-new.png');
});
