<?php

use App\Http\Controllers\AppointmentHistoryController;
use App\Http\Controllers\DashboardController;
use App\Http\Controllers\PatientController;
use App\Http\Controllers\PatientDashboardController;
use App\Http\Controllers\PatientProfileController;
use App\Http\Controllers\PaymentController;
use App\Http\Controllers\ReportController;
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;

// Halaman utama
Route::inertia('/', 'welcome')->name('home');

// Halaman Tentang Kami
Route::inertia('/tentang-kami', 'tentangkami')
    ->name('tentang-kami');

// Halaman Jadwal Operasional
Route::inertia('/jadwal', 'jadwal')
    ->name('jadwal');

// Mengecek jadwal yang masih tersedia
Route::get('/jadwal/tersedia', [PatientController::class, 'availableTimes'])
    ->name('jadwal.tersedia');

// Notifikasi pembayaran dari Midtrans
Route::post(
    '/midtrans/notification',
    [PaymentController::class, 'notification']
)->name('midtrans.notification');

// Halaman pendaftaran pasien
Route::get('/pendaftaran', function () {
    if (!auth()->check()) {
        return redirect()->route('register');
    }

    if (auth()->user()->role === 'admin') {
        return redirect()->route('dashboard');
    }

    return Inertia::render('pendaftaran');
})->name('pendaftaran');

// Halaman khusus pasien yang sudah login
Route::middleware(['auth', 'patient'])->group(function () {

    // Proses menyimpan pendaftaran pasien
    Route::post('/pendaftaran', [PatientController::class, 'store'])
        ->name('pendaftaran.store');

    // Membuat atau mengulang pembayaran Midtrans oleh pasien
    Route::post(
        '/patient/appointments/{appointment}/payment',
        [PaymentController::class, 'storeForPatient']
    )->name('patient.appointments.payment.store');

    // Dashboard pasien
    Route::get(
        '/dashboard-pasien',
        [PatientDashboardController::class, 'index']
    )->name('patient.dashboard');

    // Riwayat kunjungan pasien
    Route::get(
        '/dashboard-pasien/riwayat-kunjungan',
        [PatientDashboardController::class, 'history']
    )->name('patient.history');

    // Pusat bantuan pasien
    Route::get(
        '/dashboard-pasien/bantuan',
        [PatientDashboardController::class, 'help']
    )->name('patient.help');

    // Profil pasien
    Route::get(
        '/profil-pasien',
        [PatientProfileController::class, 'edit']
    )->name('patient.profile.edit');

    Route::put(
        '/profil-pasien',
        [PatientProfileController::class, 'update']
    )->name('patient.profile.update');
});

// Halaman khusus pengguna yang sudah login (Admin atau Pasien pemilik)
Route::middleware(['auth'])->group(function () {
    // Kuitansi pembayaran
    Route::get(
        '/payments/{payment}/receipt',
        [PaymentController::class, 'receipt']
    )->name('payments.receipt');

    // Memeriksa status pembayaran Midtrans
    Route::post(
        '/payments/{payment}/check-status',
        [PaymentController::class, 'checkStatus']
    )->name('payments.checkStatus');
});

// Halaman khusus Admin
Route::middleware(['auth', 'admin'])->group(function () {

    // Riwayat kunjungan pasien
    Route::get(
        '/riwayat-kunjungan',
        [AppointmentHistoryController::class, 'index']
    )->name('appointments.history');

    // Mencatat pembayaran pasien
    Route::post(
        '/appointments/{appointment}/payment',
        [PaymentController::class, 'store']
    )->name('appointments.payment.store');

    // Dashboard Admin
    Route::get('/dashboard', [DashboardController::class, 'index'])
        ->name('dashboard');

    // Kalender Jadwal Admin
    Route::get(
        '/kalender-jadwal',
        [AppointmentHistoryController::class, 'calendar']
    )->name('appointments.calendar');

    // Daftar Data Pasien
    Route::get('/pasien', [PatientController::class, 'index'])
        ->name('patients.index');

    // Detail pasien
    Route::get('/patients/{patient}', [PatientController::class, 'show'])
        ->name('patients.show');

    // Menambahkan pertemuan
    Route::post(
        '/patients/{patient}/appointments',
        [PatientController::class, 'addAppointment']
    )->name('patients.appointments.store');

    // Mengubah status pertemuan
    Route::patch(
        '/appointments/{appointment}/status',
        [PatientController::class, 'updateAppointmentStatus']
    )->name('appointments.updateStatus');

    // Mengubah jadwal pertemuan
    Route::patch(
        '/appointments/{appointment}/reschedule',
        [PatientController::class, 'rescheduleAppointment']
    )->name('appointments.reschedule');

    // Laporan pendaftaran pasien
    Route::get('/laporan', [ReportController::class, 'index'])
        ->name('reports.index');

    // Laporan keuangan
    Route::get('/laporan-keuangan', [ReportController::class, 'finance'])
        ->name('reports.finance');
});

// Pengaturan akun
require __DIR__.'/settings.php';
