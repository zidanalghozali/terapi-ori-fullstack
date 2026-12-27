<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Appointment;
use App\Models\Patient;
use Illuminate\Contracts\Cache\LockTimeoutException;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;
use Illuminate\Validation\ValidationException;

class PatientPortalController extends Controller
{
    private function availableSchedule(): array
    {
        return [
            '16:00', '16:15', '16:30', '16:45', '17:00', '17:15',
            '20:00', '20:15', '20:30', '20:45', '21:00', '21:15', '21:30', '21:45',
        ];
    }

    private function generateQueueNumber(string $appointmentDate): string
    {
        $dateCode = Carbon::parse($appointmentDate)->format('dmy');
        $prefix = 'TO-'.$dateCode.'-';

        $lastSequence = Appointment::whereDate('appointment_date', $appointmentDate)
            ->pluck('queue_number')
            ->map(function ($number) use ($prefix): int {
                $number = (string) $number;
                if (! str_starts_with($number, $prefix)) {
                    return 0;
                }
                $sequence = substr($number, strlen($prefix));

                return ctype_digit($sequence) ? (int) $sequence : 0;
            })
            ->max() ?? 0;

        return $prefix.str_pad((string) ($lastSequence + 1), 3, '0', STR_PAD_LEFT);
    }

    public function storeAppointment(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'complaint' => ['nullable', 'string'],
            'appointment_date' => ['required', 'date', 'after_or_equal:today'],
            'appointment_time' => ['required', 'date_format:H:i'],
            'consent' => ['accepted'],
        ]);

        if (! in_array($validated['appointment_time'], $this->availableSchedule(), true)) {
            throw ValidationException::withMessages([
                'appointment_time' => ['Waktu pendaftaran tidak tersedia.'],
            ]);
        }

        if (Carbon::parse("{$validated['appointment_date']} {$validated['appointment_time']}")->isPast()) {
            throw ValidationException::withMessages([
                'appointment_time' => ['Waktu pertemuan yang dipilih sudah terlewat.'],
            ]);
        }

        $lockName = 'terapi_ori_'.str_replace('-', '', Carbon::parse($validated['appointment_date'])->toDateString());
        $appointment = null;

        try {
            Cache::lock($lockName, 10)->block(10, function () use ($validated, $request, &$appointment): void {
                DB::transaction(function () use ($validated, $request, &$appointment): void {
                    $patient = $request->user()->patient()->lockForUpdate()->first();

                    if (! $patient) {
                        throw ValidationException::withMessages([
                            'appointment_date' => ['Profil pasien belum tersedia. Silakan hubungi admin.'],
                        ]);
                    }

                    $hasActiveToday = Appointment::where('patient_id', $patient->id)
                        ->whereDate('appointment_date', $validated['appointment_date'])
                        ->whereIn('status', ['Menunggu', 'Sedang Dilayani'])
                        ->exists();

                    if ($hasActiveToday) {
                        throw ValidationException::withMessages([
                            'appointment_date' => ['Anda sudah memiliki jadwal aktif pada tanggal tersebut.'],
                        ]);
                    }

                    $alreadyBooked = Appointment::whereDate('appointment_date', $validated['appointment_date'])
                        ->where('appointment_time', $validated['appointment_time'])
                        ->where('status', '!=', 'Dibatalkan')
                        ->exists();

                    if ($alreadyBooked) {
                        throw ValidationException::withMessages([
                            'appointment_time' => ['Jadwal tersebut sudah dipesan. Silakan pilih waktu lain.'],
                        ]);
                    }

                    $queueNumber = $this->generateQueueNumber($validated['appointment_date']);

                    $patient->update([
                        'complaint' => $validated['complaint'] ?? null,
                        'appointment_date' => $validated['appointment_date'],
                        'appointment_time' => $validated['appointment_time'],
                        'queue_number' => $queueNumber,
                        'status' => 'Menunggu',
                    ]);

                    $appointment = Appointment::create([
                        'patient_id' => $patient->id,
                        'appointment_date' => $validated['appointment_date'],
                        'appointment_time' => $validated['appointment_time'],
                        'queue_number' => $queueNumber,
                        'status' => 'Menunggu',
                    ]);
                });
            });
        } catch (LockTimeoutException) {
            throw ValidationException::withMessages([
                'appointment_time' => ['Sistem sedang memproses jadwal. Silakan coba kembali.'],
            ]);
        }

        return response()->json([
            'message' => 'Pendaftaran berhasil! Jadwal kunjungan dan nomor antrean sudah tersimpan.',
            'appointment' => $appointment,
        ], 201);
    }

    public function showProfile(Request $request): JsonResponse
    {
        $user = $request->user();
        $patient = $user->patient()->firstOrFail();

        return response()->json([
            'user' => [
                'name' => $user->name,
                'email' => $user->email,
            ],
            'patient' => [
                'whatsapp' => $patient->whatsapp,
                'gender' => $patient->gender,
                'birth_date' => $patient->birth_date?->format('Y-m-d'),
                'address' => $patient->address,
            ],
        ]);
    }

    public function updateProfile(Request $request): JsonResponse
    {
        $user = $request->user();
        $patient = $user->patient()->firstOrFail();

        $validated = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'email' => ['required', 'string', 'email', 'max:255', Rule::unique('users', 'email')->ignore($user->id)],
            'whatsapp' => ['required', 'string', 'max:20'],
            'gender' => ['required', Rule::in(['Laki-laki', 'Perempuan'])],
            'birth_date' => ['required', 'date', 'before_or_equal:today'],
            'address' => ['required', 'string'],
        ]);

        DB::transaction(function () use ($user, $patient, $validated): void {
            if ($user->email !== $validated['email']) {
                $user->email_verified_at = null;
            }
            $user->name = $validated['name'];
            $user->email = $validated['email'];
            $user->save();

            $patient->update([
                'name' => $validated['name'],
                'whatsapp' => $validated['whatsapp'],
                'gender' => $validated['gender'],
                'birth_date' => $validated['birth_date'],
                'address' => $validated['address'],
            ]);
        });

        return response()->json([
            'message' => 'Profil pasien berhasil diperbarui.',
            'user' => [
                'id' => $user->id,
                'name' => $user->name,
                'email' => $user->email,
                'role' => $user->role,
            ],
            'patient' => [
                'whatsapp' => $patient->whatsapp,
                'gender' => $patient->gender,
                'birth_date' => $patient->birth_date?->format('Y-m-d'),
                'address' => $patient->address,
            ],
        ]);
    }
}
