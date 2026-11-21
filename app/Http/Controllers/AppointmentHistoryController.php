<?php

namespace App\Http\Controllers;

use App\Models\Appointment;
use App\Models\Payment;
use Illuminate\Http\Request;
use Illuminate\Support\Carbon;
use Inertia\Inertia;

class AppointmentHistoryController extends Controller
{
    public function index(Request $request)
    {
        // Mengambil filter pencarian
        $search = $request->input('search', '');
        $status = $request->input('status', 'Semua');
        $startDate = $request->input('start_date', '');
        $endDate = $request->input('end_date', '');

        // Query seluruh riwayat pertemuan
        $query = Appointment::with([
            'patient',
            'payment',
        ]);

        // Pencarian berdasarkan nama pasien atau nomor antrean
        if ($search !== '') {
            $query->where(function ($q) use ($search) {
                $q->where('queue_number', 'like', "%{$search}%")
                    ->orWhereHas('patient', function ($patientQuery) use ($search) {
                        $patientQuery->where('name', 'like', "%{$search}%");
                    });
            });
        }

        // Filter status pertemuan
        if ($status !== '' && $status !== 'Semua') {
            $query->where('status', $status);
        }

        // Filter tanggal awal
        if ($startDate !== '') {
            $query->whereDate('appointment_date', '>=', $startDate);
        }

        // Filter tanggal akhir
        if ($endDate !== '') {
            $query->whereDate('appointment_date', '<=', $endDate);
        }

        // Mengambil data berdasarkan tanggal terbaru
        $appointments = $query
            ->orderByDesc('appointment_date')
            ->orderByDesc('appointment_time')
            ->paginate(15)
            ->withQueryString();

        // Statistik seluruh kunjungan
        $statistics = [
            'totalVisits' => Appointment::count(),

            'completedVisits' => Appointment::where(
                'status',
                'Selesai'
            )->count(),

            'absentVisits' => Appointment::where(
                'status',
                'Tidak Hadir'
            )->count(),

            'cancelledVisits' => Appointment::where(
                'status',
                'Dibatalkan'
            )->count(),

            'totalRevenue' => Payment::where(
                'status',
                'Lunas'
            )->sum('amount'),
        ];

        return Inertia::render('appointment-history', [
            'appointments' => $appointments,
            'statistics' => $statistics,
            'filters' => [
                'search' => $search,
                'status' => $status,
                'start_date' => $startDate,
                'end_date' => $endDate,
            ],
        ]);
    }

    /**
     * Kalender jadwal pertemuan pasien.
     */
    public function calendar(Request $request)
    {
        // Validasi bulan yang dipilih
        $validated = $request->validate([
            'month' => ['nullable', 'date_format:Y-m'],
        ]);

        // Menentukan bulan kalender
        $month = $validated['month'] ?? now()->format('Y-m');

        $date = Carbon::createFromFormat('!Y-m', $month);

        $startDate = $date->copy()->startOfMonth();
        $endDate = $date->copy()->endOfMonth();

        // Mengambil seluruh jadwal pada bulan tersebut
        $appointments = Appointment::with('patient')
            ->whereBetween('appointment_date', [
                $startDate->toDateString(),
                $endDate->toDateString(),
            ])
            ->orderBy('appointment_date')
            ->orderBy('appointment_time')
            ->get()
            ->map(function ($appointment) {
                return [
                    'id' => $appointment->id,
                    'patient_id' => $appointment->patient_id,
                    'patient_name' => $appointment->patient?->name ?? 'Pasien',
                    'queue_number' => $appointment->queue_number,
                    'appointment_date' => $appointment->appointment_date,
                    'appointment_time' => $appointment->appointment_time,
                    'status' => $appointment->status,
                ];
            });

        return Inertia::render('appointment-calendar', [
            'month' => $month,
            'appointments' => $appointments,
        ]);
    }
}
