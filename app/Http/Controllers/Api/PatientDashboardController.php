<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class PatientDashboardController extends Controller
{
    /**
     * Mengambil data dashboard pasien yang sedang login.
     */
    public function index(Request $request): JsonResponse
    {
        $user = $request->user();
        $patient = $user->patient;

        if (! $patient) {
            return response()->json([
                'message' => 'Profil pasien tidak ditemukan.',
            ], 404);
        }

        $appointments = $patient->appointments()
            ->with('payment')
            ->orderByDesc('appointment_date')
            ->orderByDesc('appointment_time')
            ->get();

        return response()->json([
            'patient' => [
                'id' => $patient->id,
                'name' => $patient->name,
                'whatsapp' => $patient->whatsapp,
                'gender' => $patient->gender,
                'birth_date' => $patient->birth_date?->format('Y-m-d'),
                'address' => $patient->address,
            ],
            'appointments' => $appointments->map(function ($appointment) {
                return [
                    'id' => $appointment->id,
                    'appointment_date' => $appointment->appointment_date?->format('Y-m-d'),
                    'appointment_time' => $appointment->appointment_time,
                    'queue_number' => $appointment->queue_number,
                    'status' => $appointment->status,
                    'payment' => $appointment->payment ? [
                        'id' => $appointment->payment->id,
                        'receipt_number' => $appointment->payment->receipt_number,
                        'amount' => $appointment->payment->amount,
                        'method' => $appointment->payment->method,
                        'status' => $appointment->payment->status,
                        'paid_at' => $appointment->payment->paid_at?->toISOString(),
                        'qr_code_url' => $appointment->payment->qr_code_url,
                        'payment_url' => $appointment->payment->payment_url,
                        'va_bank' => $appointment->payment->va_bank,
                        'va_number' => $appointment->payment->va_number,
                        'midtrans_order_id' => $appointment->payment->midtrans_order_id,
                        'expires_at' => $appointment->payment->expires_at?->toISOString(),
                    ] : null,
                ];
            })->values(),
        ]);
    }
}
