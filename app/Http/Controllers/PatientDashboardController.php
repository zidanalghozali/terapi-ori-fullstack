<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Inertia\Inertia;

class PatientDashboardController extends Controller
{
    /**
     * Dashboard utama pasien.
     */
    public function index(Request $request)
    {
        $user = $request->user();

        // Admin tidak diperbolehkan masuk ke dashboard pasien.
        if ($user->isAdmin()) {
            return redirect('/dashboard');
        }

        // Ambil profil pasien beserta kunjungan dan pembayaran.
        $patient = $user->patient()
            ->with([
                'appointments' => function ($query) {
                    $query->with('payment')
                        ->orderByDesc('appointment_date')
                        ->orderByDesc('appointment_time');
                },
            ])
            ->firstOrFail();

        return Inertia::render('pasien/dashboard', [
            'patient' => $patient,
            'appointments' => $patient->appointments,
        ]);
    }

    /**
     * Riwayat kunjungan khusus pasien yang sedang login.
     */
    public function history(Request $request)
    {
        $user = $request->user();

        // Admin tidak diperbolehkan masuk ke halaman riwayat pasien.
        if ($user->isAdmin()) {
            return redirect('/dashboard');
        }

        // Hanya mengambil data kunjungan milik pasien tersebut.
        $patient = $user->patient()
            ->with([
                'appointments' => function ($query) {
                    $query->with('payment')
                        ->orderByDesc('appointment_date')
                        ->orderByDesc('appointment_time');
                },
            ])
            ->firstOrFail();

        return Inertia::render('pasien/riwayat-kunjungan', [
            'patient' => $patient,
            'appointments' => $patient->appointments,
        ]);
    }
        /**
     * Pusat bantuan untuk pasien.
     */
    public function help(Request $request)
    {
        $user = $request->user();

        // Admin tidak diperbolehkan masuk ke halaman bantuan pasien.
        if ($user->isAdmin()) {
            return redirect('/dashboard');
        }

        return Inertia::render('pasien/bantuan', [
            'patientName' => $user->patient()->value('name'),
        ]);
    }
}
