<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Appointment;
use App\Models\Patient;
use App\Models\Payment;
use Carbon\Carbon;
use Carbon\CarbonPeriod;
use Illuminate\Http\JsonResponse;

class DashboardController extends Controller
{
    public function index(): JsonResponse
    {
        $today = now()->toDateString();

        $statistics = [
            'totalPatients' => Patient::count(),
            'todayPatients' => Appointment::whereDate('appointment_date', $today)->count(),
            'waitingPatients' => Appointment::whereDate('appointment_date', $today)
                ->where('status', 'Menunggu')->count(),
            'completedPatients' => Appointment::whereDate('appointment_date', $today)
                ->where('status', 'Selesai')->count(),
        ];

        $startDate = now()->subDays(6)->toDateString();
        $endDate = $today;

        $dailyRevenue = Payment::query()
            ->where('status', 'Lunas')
            ->whereNotNull('paid_at')
            ->whereDate('paid_at', '>=', $startDate)
            ->whereDate('paid_at', '<=', $endDate)
            ->selectRaw('DATE(paid_at) as report_date, SUM(amount) as total')
            ->groupByRaw('DATE(paid_at)')
            ->get()
            ->keyBy('report_date');

        $dailyAppointments = Appointment::query()
            ->whereDate('appointment_date', '>=', $startDate)
            ->whereDate('appointment_date', '<=', $endDate)
            ->selectRaw('DATE(appointment_date) as report_date, status, COUNT(*) as total')
            ->groupByRaw('DATE(appointment_date), status')
            ->get()
            ->keyBy(function ($item) {
                return $item->report_date . '|' . $item->status;
            });

        $weeklyChart = [];

        $period = CarbonPeriod::create(
            Carbon::parse($startDate),
            Carbon::parse($endDate)
        );

        foreach ($period as $date) {
            $dateKey = $date->toDateString();
            $revenue = $dailyRevenue->get($dateKey);

            $getTotal = function (string $status) use ($dailyAppointments, $dateKey) {
                return (int) (
                    $dailyAppointments->get($dateKey . '|' . $status)?->total ?? 0
                );
            };

            $weeklyChart[] = [
                'date' => $dateKey,
                'label' => $date->translatedFormat('d M'),
                'revenue' => (int) ($revenue->total ?? 0),
                'waiting' => $getTotal('Menunggu'),
                'inProgress' => $getTotal('Sedang Dilayani'),
                'completed' => $getTotal('Selesai'),
                'absent' => $getTotal('Tidak Hadir'),
                'cancelled' => $getTotal('Dibatalkan'),
            ];
        }

        // Ambil seluruh data pertemuan untuk manajemen antrean dan notifikasi.
        $latestAppointments = Appointment::with([
            'patient:id,name',
            'payment:id,appointment_id,amount,method,status,receipt_number,paid_at',
        ])
            ->orderByDesc('appointment_date')
            ->orderByDesc('appointment_time')
            ->get()
            ->map(function ($appointment) {
                return [
                    'id' => $appointment->id,
                    'patient_id' => $appointment->patient_id,
                    'patient_name' => $appointment->patient?->name,
                    'appointment_date' => $appointment->appointment_date?->toDateString(),
                    'appointment_time' => $appointment->appointment_time,
                    'queue_number' => $appointment->queue_number,
                    'status' => $appointment->status,
                    'payment' => $appointment->payment ? [
                        'amount' => $appointment->payment->amount,
                        'method' => $appointment->payment->method,
                        'status' => $appointment->payment->status,
                        'receipt_number' => $appointment->payment->receipt_number,
                    ] : null,
                ];
            });

        return response()->json([
            'statistics' => $statistics,
            'weeklyRevenue' => collect($weeklyChart)->sum('revenue'),
            'latestAppointments' => $latestAppointments,
            'weeklyChart' => $weeklyChart,
        ]);
    }
}
