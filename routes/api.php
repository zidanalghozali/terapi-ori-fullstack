<?php

use App\Http\Controllers\Api\ApiAuthController;
use App\Http\Controllers\Api\DashboardController;
use App\Http\Controllers\Api\PatientDashboardController;
use App\Http\Controllers\PatientController;
use Illuminate\Support\Facades\Route;

Route::post('/register', [ApiAuthController::class, 'register']);

Route::post('/login', [ApiAuthController::class, 'login']);

Route::middleware('auth:sanctum')->group(function () {
    Route::get('/user', [ApiAuthController::class, 'user']);
    Route::post('/logout', [ApiAuthController::class, 'logout']);

    Route::get('/admin/dashboard', [DashboardController::class, 'index'])
        ->middleware('admin');

    Route::patch(
        '/admin/appointments/{appointment}/status',
        [PatientController::class, 'updateAppointmentStatus']
    )->middleware('admin');

    Route::get('/patient/dashboard', [PatientDashboardController::class, 'index'])
        ->middleware('patient');
});
