<?php

namespace App\Http\Controllers;

use App\Models\Appointment;
use App\Models\Payment;
use Illuminate\Http\Request;
use Inertia\Inertia;

class ReportController extends Controller
{
    // Laporan pendaftaran pasien berdasarkan setiap kunjungan
    public function index(Request $request)
    {
        $request->validate([
            'start_date' => ['nullable', 'date'],
            'end_date' => ['nullable', 'date', 'after_or_equal:start_date'],
        ]);

        $query = Appointment::with('patient');

        if ($request->filled('start_date')) {
            $query->whereDate(
                'appointment_date',
                '>=',
                $request->start_date
            );
        }

        if ($request->filled('end_date')) {
            $query->whereDate(
                'appointment_date',
                '<=',
                $request->end_date
            );
        }

        $appointments = $query
            ->orderBy('appointment_date')
            ->orderBy('appointment_time')
            ->get();

        $patients = $appointments->map(function ($appointment) {
            return [
                'id' => $appointment->id,
                'name' => $appointment->patient?->name ?? '-',
                'whatsapp' => $appointment->patient?->whatsapp ?? '-',
                'queue_number' => $appointment->queue_number,
                'appointment_date' => $appointment->appointment_date,
                'appointment_time' => $appointment->appointment_time,
                'status' => $appointment->status,
            ];
        });

        return Inertia::render('reports/index', [
            'patients' => $patients,
            'filters' => [
                'start_date' => $request->start_date,
                'end_date' => $request->end_date,
            ],
            'totalPatients' => $patients->count(),
        ]);
    }

    // Laporan keuangan
    public function finance(Request $request)
    {
        $request->validate([
            'start_date' => ['nullable', 'date'],
            'end_date' => [
                'nullable',
                'date',
                'after_or_equal:start_date',
            ],
        ]);

        $query = Payment::with([
            'appointment.patient',
        ])
            ->where('status', 'Lunas')
            ->whereNotNull('paid_at');

        if ($request->filled('start_date')) {
            $query->whereDate(
                'paid_at',
                '>=',
                $request->start_date
            );
        }

        if ($request->filled('end_date')) {
            $query->whereDate(
                'paid_at',
                '<=',
                $request->end_date
            );
        }

        $payments = $query
            ->orderByDesc('paid_at')
            ->get();

        $methodTotals = [
            'Tunai' => 0,
            'Transfer Bank' => 0,
            'QRIS' => 0,
        ];

        foreach ($payments as $payment) {
            if (isset($methodTotals[$payment->method])) {
                $methodTotals[$payment->method] += $payment->amount;
            }
        }

        return Inertia::render('reports/finance', [
            'payments' => $payments,
            'totalRevenue' => $payments->sum('amount'),
            'totalTransactions' => $payments->count(),
            'methodTotals' => $methodTotals,
            'filters' => [
                'start_date' => $request->start_date,
                'end_date' => $request->end_date,
            ],
        ]);
    }
}
