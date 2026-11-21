<?php

namespace App\Http\Controllers;

use App\Models\Appointment;
use App\Models\Patient;
use App\Models\Payment;
use Carbon\Carbon;
use Carbon\CarbonPeriod;
use Inertia\Inertia;

class DashboardController extends Controller
{
    public function index()
    {
        $today = now()->toDateString();

        // Total seluruh pasien terdaftar
        $totalPatients = Patient::count();

        // Total jadwal pertemuan hari ini
        $todayPatients = Appointment::whereDate(
            'appointment_date',
            $today
        )->count();

        // Antrean menunggu khusus hari ini
        $waitingPatients = Appointment::whereDate(
            'appointment_date',
            $today
        )
            ->where('status', 'Menunggu')
            ->count();

        // Pertemuan selesai khusus hari ini
        $completedPatients = Appointment::whereDate(
            'appointment_date',
            $today
        )
            ->where('status', 'Selesai')
            ->count();

        // Mengambil seluruh jadwal beserta data pasien
        $latestAppointments = Appointment::with(['patient', 'payment'])
        ->orderBy('appointment_date')
        ->orderBy('appointment_time')
        ->get();

        // Rentang grafik: tujuh hari terakhir termasuk hari ini
        $startDate = now()->subDays(6)->toDateString();
        $endDate = $today;

        // Rekap pendapatan harian dari pembayaran lunas
        $dailyRevenue = Payment::query()
            ->where('status', 'Lunas')
            ->whereNotNull('paid_at')
            ->whereDate('paid_at', '>=', $startDate)
            ->whereDate('paid_at', '<=', $endDate)
            ->selectRaw(
                'DATE(paid_at) as report_date, SUM(amount) as total'
            )
            ->groupByRaw('DATE(paid_at)')
            ->get()
            ->keyBy('report_date');

        // Rekap jumlah pertemuan berdasarkan tanggal dan status
        $dailyAppointments = Appointment::query()
            ->whereDate('appointment_date', '>=', $startDate)
            ->whereDate('appointment_date', '<=', $endDate)
            ->selectRaw(
                'DATE(appointment_date) as report_date, status, COUNT(*) as total'
            )
            ->groupByRaw('DATE(appointment_date), status')
            ->get()
            ->keyBy(function ($item) {
                return $item->report_date . '|' . $item->status;
            });

        // Menyiapkan data tujuh hari, termasuk tanggal tanpa transaksi
        $weeklyChart = [];

        $period = CarbonPeriod::create(
            Carbon::parse($startDate),
            Carbon::parse($endDate)
        );

        foreach ($period as $date) {
            $dateKey = $date->toDateString();

            $revenue = $dailyRevenue->get($dateKey);

            $weeklyChart[] = [
                'date' => $dateKey,
                'label' => $date->translatedFormat('d M'),

                'revenue' => (int) ($revenue->total ?? 0),

                'waiting' => (int) (
                    $dailyAppointments->get(
                        $dateKey . '|Menunggu'
                    )->total ?? 0
                ),

                'inProgress' => (int) (
                    $dailyAppointments->get(
                        $dateKey . '|Sedang Dilayani'
                    )->total ?? 0
                ),

                'completed' => (int) (
                    $dailyAppointments->get(
                        $dateKey . '|Selesai'
                    )->total ?? 0
                ),

                'absent' => (int) (
                    $dailyAppointments->get(
                        $dateKey . '|Tidak Hadir'
                    )->total ?? 0
                ),

                'cancelled' => (int) (
                    $dailyAppointments->get(
                        $dateKey . '|Dibatalkan'
                    )->total ?? 0
                ),
            ];
        }

        return Inertia::render('dashboard', [
            'statistics' => [
                'totalPatients' => $totalPatients,
                'todayPatients' => $todayPatients,
                'waitingPatients' => $waitingPatients,
                'completedPatients' => $completedPatients,
            ],

            'latestAppointments' => $latestAppointments,

            'weeklyChart' => $weeklyChart,
        ]);
    }
}
