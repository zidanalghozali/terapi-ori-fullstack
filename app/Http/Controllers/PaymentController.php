<?php

namespace App\Http\Controllers;

use App\Models\Appointment;
use App\Models\Payment;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;

class PaymentController extends Controller
{
    // Mencatat pembayaran setelah pertemuan selesai
    public function store(Request $request, Appointment $appointment)
    {
        $validated = $request->validate([
            'method' => [
                'required',
                'in:Tunai,Transfer Bank,QRIS',
            ],
        ]);

        $payment = DB::transaction(function () use (
            $appointment,
            $validated
        ) {
            $lockedAppointment = Appointment::whereKey($appointment->id)
                ->lockForUpdate()
                ->firstOrFail();

            if ($lockedAppointment->status !== 'Selesai') {
                throw ValidationException::withMessages([
                    'method' => 'Pembayaran hanya dapat dicatat setelah pertemuan selesai.',
                ]);
            }

            if ($lockedAppointment->payment()->exists()) {
                throw ValidationException::withMessages([
                    'method' => 'Pembayaran untuk pertemuan ini sudah tercatat.',
                ]);
            }

            $payment = Payment::create([
                'appointment_id' => $lockedAppointment->id,
                'amount' => 100000,
                'method' => $validated['method'],
                'status' => 'Lunas',
                'paid_at' => now(),
            ]);

            $receiptNumber = 'ORI-' . now()->format('Ymd')
                . '-' . str_pad($payment->id, 6, '0', STR_PAD_LEFT);

            $payment->update([
                'receipt_number' => $receiptNumber,
            ]);

            return $payment;
        });

        return redirect()->back()->with(
            'success',
            'Pembayaran berhasil dicatat. Nomor kuitansi: ' .
            $payment->receipt_number
        );
    }

    // Menampilkan kuitansi dengan pemeriksaan kepemilikan
    public function receipt(Request $request, Payment $payment)
    {
        $payment->loadMissing([
            'appointment.patient',
        ]);

        $patientUserId = $payment->appointment?->patient?->user_id;

        $isAdmin = $request->user()->isAdmin();

        $isOwner = (int) $patientUserId === (int) $request->user()->id;

        abort_unless($isAdmin || $isOwner, 403);

        return Inertia::render('payments/receipt', [
            'payment' => $payment,
            'isAdmin' => $isAdmin,
        ]);
    }
}
