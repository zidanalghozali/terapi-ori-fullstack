<?php

use App\Http\Controllers\Api\AdminManagementController;
use App\Http\Controllers\Api\ApiAuthController;
use App\Http\Controllers\Api\ApiPaymentController;
use App\Http\Controllers\Api\DashboardController;
use App\Http\Controllers\Api\PatientDashboardController;
use App\Http\Controllers\Api\PatientPortalController;
use App\Http\Controllers\PatientController;
use App\Http\Controllers\PaymentController;
use Illuminate\Support\Facades\Route;

Route::post('/register', [ApiAuthController::class, 'register'])
    ->middleware('throttle:6,1');

Route::post('/login', [ApiAuthController::class, 'login'])
    ->middleware('throttle:10,1');

Route::get('/schedule/available', [PatientController::class, 'availableTimes']);

Route::post('/midtrans/notification', [PaymentController::class, 'notification']);

Route::middleware('auth:sanctum')->group(function () {
    Route::get('/user', [ApiAuthController::class, 'user']);
    Route::post('/logout', [ApiAuthController::class, 'logout']);

    Route::post('/payments/{payment}/check-status', [ApiPaymentController::class, 'checkStatus']);
    Route::get('/payments/{payment}/receipt', [ApiPaymentController::class, 'receipt']);

    Route::middleware('admin')->prefix('admin')->group(function () {
        Route::get('/dashboard', [DashboardController::class, 'index']);
        Route::patch('/appointments/{appointment}/status', [PatientController::class, 'updateAppointmentStatus']);
        Route::patch('/appointments/{appointment}/reschedule', [AdminManagementController::class, 'rescheduleAppointment']);
        Route::post('/appointments/{appointment}/payment', [ApiPaymentController::class, 'storeAdmin']);
        Route::get('/appointments/history', [AdminManagementController::class, 'history']);
        Route::get('/appointments/calendar', [AdminManagementController::class, 'calendar']);

        Route::get('/patients', [AdminManagementController::class, 'patients']);
        Route::get('/patients/{patient}', [AdminManagementController::class, 'showPatient']);
        Route::post('/patients/{patient}/appointments', [AdminManagementController::class, 'addAppointment']);

        Route::get('/reports', [AdminManagementController::class, 'reportRegistrations']);
        Route::get('/reports/finance', [AdminManagementController::class, 'reportFinance']);
    });

    Route::middleware('patient')->prefix('patient')->group(function () {
        Route::get('/dashboard', [PatientDashboardController::class, 'index']);
        Route::post('/appointments', [PatientPortalController::class, 'storeAppointment']);
        Route::post('/appointments/{appointment}/payment', [ApiPaymentController::class, 'storePatient']);
        Route::get('/profile', [PatientPortalController::class, 'showProfile']);
        Route::put('/profile', [PatientPortalController::class, 'updateProfile']);
    });
});
