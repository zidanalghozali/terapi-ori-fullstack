<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Appointment;
use App\Models\Patient;
use App\Models\Payment;
use Illuminate\Contracts\Cache\LockTimeoutException;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class AdminManagementController extends Controller
{
    private function availableSchedule(): array
    {
        return [
            '16:00', '16:15', '16:30', '16:45', '17:00', '17:15',
            '20:00', '20:15', '20:30', '20:45', '21:00', '21:15', '21:30', '21:45',
        ];
    }

    private function generateQueueNumber(string $appointmentDate, ?int $excludeAppointmentId = null): string
    {
        $dateCode = Carbon::parse($appointmentDate)->format('dmy');
        $prefix = 'TO-'.$dateCode.'-';

        $query = Appointment::whereDate('appointment_date', $appointmentDate);
        if ($excludeAppointmentId !== null) {
            $query->where('id', '!=', $excludeAppointmentId);
        }

        $lastSequence = $query->pluck('queue_number')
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

    public function patients(Request $request): JsonResponse
    {
        $search = trim((string) $request->query('search', ''));

        $query = Patient::query()->withCount('appointments')
            ->with(['appointments' => fn ($q) => $q->orderByDesc('appointment_date')->orderByDesc('appointment_time')]);

        if ($search !== '') {
            $query->where(function ($q) use ($search): void {
                $q->where('name', 'like', "%{$search}%")
                    ->orWhere('whatsapp', 'like', "%{$search}%")
                    ->orWhere('queue_number', 'like', "%{$search}%");
            });
        }

        $patients = $query->orderByDesc('id')->get()->map(function ($patient) {
            $latest = $patient->appointments->first();

            return [
                'id' => $patient->id,
                'name' => $patient->name,
                'whatsapp' => $patient->whatsapp,
                'gender' => $patient->gender,
                'birth_date' => $patient->birth_date?->format('Y-m-d'),
                'address' => $patient->address,
                'queue_number' => $latest?->queue_number ?? $patient->queue_number,
                'appointments_count' => $patient->appointments_count,
                'latest_status' => $latest?->status ?? $patient->status,
                'latest_date' => $latest?->appointment_date?->format('Y-m-d'),
            ];
        });

        return response()->json([
            'patients' => $patients,
        ]);
    }

    public function showPatient(Patient $patient): JsonResponse
    {
        $patient->load([
            'appointments' => fn ($q) => $q->with('payment')
                ->orderByDesc('appointment_date')
                ->orderByDesc('appointment_time'),
        ]);

        return response()->json([
            'patient' => [
                'id' => $patient->id,
                'name' => $patient->name,
                'whatsapp' => $patient->whatsapp,
                'gender' => $patient->gender,
                'birth_date' => $patient->birth_date?->format('Y-m-d'),
                'address' => $patient->address,
                'complaint' => $patient->complaint,
                'appointment_date' => $patient->appointment_date?->format('Y-m-d'),
                'appointment_time' => $patient->appointment_time,
                'queue_number' => $patient->queue_number,
                'status' => $patient->status,
                'appointments' => $patient->appointments->map(fn ($a) => [
                    'id' => $a->id,
                    'appointment_date' => $a->appointment_date?->format('Y-m-d'),
                    'appointment_time' => $a->appointment_time,
                    'queue_number' => $a->queue_number,
                    'status' => $a->status,
                    'payment' => $a->payment ? [
                        'id' => $a->payment->id,
                        'receipt_number' => $a->payment->receipt_number,
                        'amount' => $a->payment->amount,
                        'method' => $a->payment->method,
                        'status' => $a->payment->status,
                        'paid_at' => $a->payment->paid_at?->toISOString(),
                        'qr_code_url' => $a->payment->qr_code_url,
                        'payment_url' => $a->payment->payment_url,
                        'va_bank' => $a->payment->va_bank,
                        'va_number' => $a->payment->va_number,
                        'midtrans_order_id' => $a->payment->midtrans_order_id,
                        'expires_at' => $a->payment->expires_at?->toISOString(),
                    ] : null,
                ])->values(),
            ],
        ]);
    }

    public function addAppointment(Request $request, Patient $patient): JsonResponse
    {
        $validated = $request->validate([
            'appointment_date' => ['required', 'date', 'after_or_equal:today'],
            'appointment_time' => ['required', 'date_format:H:i'],
        ]);

        if (! in_array($validated['appointment_time'], $this->availableSchedule(), true)) {
            throw ValidationException::withMessages([
                'appointment_time' => ['Waktu pertemuan tidak sesuai jadwal operasional.'],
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
            Cache::lock($lockName, 10)->block(10, function () use ($validated, $patient, &$appointment): void {
                DB::transaction(function () use ($validated, $patient, &$appointment): void {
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

                    $appointment = Appointment::create([
                        'patient_id' => $patient->id,
                        'appointment_date' => $validated['appointment_date'],
                        'appointment_time' => $validated['appointment_time'],
                        'queue_number' => $queueNumber,
                        'status' => 'Menunggu',
                    ]);

                    $patient->update(['queue_number' => $queueNumber]);
                });
            });
        } catch (LockTimeoutException) {
            throw ValidationException::withMessages([
                'appointment_time' => ['Sistem sedang memproses jadwal. Silakan coba kembali.'],
            ]);
        }

        return response()->json([
            'message' => 'Pertemuan baru berhasil ditambahkan ke riwayat pasien.',
            'appointment' => $appointment,
        ], 201);
    }

    public function rescheduleAppointment(Request $request, Appointment $appointment): JsonResponse
    {
        if ($appointment->payment()->exists() || ! in_array($appointment->status, ['Menunggu', 'Tidak Hadir'], true)) {
            throw ValidationException::withMessages([
                'appointment_date' => ['Jadwal pertemuan ini tidak dapat diubah.'],
            ]);
        }

        $validated = $request->validate([
            'appointment_date' => ['required', 'date', 'after_or_equal:today'],
            'appointment_time' => ['required', 'date_format:H:i'],
        ]);

        if (! in_array($validated['appointment_time'], $this->availableSchedule(), true)) {
            throw ValidationException::withMessages([
                'appointment_time' => ['Waktu pertemuan tidak sesuai jadwal operasional.'],
            ]);
        }

        if (Carbon::parse("{$validated['appointment_date']} {$validated['appointment_time']}")->isPast()) {
            throw ValidationException::withMessages([
                'appointment_time' => ['Waktu pertemuan yang dipilih sudah terlewat.'],
            ]);
        }

        $lockName = 'terapi_ori_'.str_replace('-', '', Carbon::parse($validated['appointment_date'])->toDateString());

        try {
            Cache::lock($lockName, 10)->block(10, function () use ($validated, $appointment): void {
                DB::transaction(function () use ($validated, $appointment): void {
                    $alreadyBooked = Appointment::whereDate('appointment_date', $validated['appointment_date'])
                        ->where('appointment_time', $validated['appointment_time'])
                        ->where('id', '!=', $appointment->id)
                        ->where('status', '!=', 'Dibatalkan')
                        ->exists();

                    if ($alreadyBooked) {
                        throw ValidationException::withMessages([
                            'appointment_time' => ['Jadwal tersebut sudah dipesan. Silakan pilih waktu lain.'],
                        ]);
                    }

                    $oldDate = $appointment->appointment_date?->toDateString();
                    $newDate = Carbon::parse($validated['appointment_date'])->toDateString();
                    $queueNumber = $oldDate === $newDate
                        ? $appointment->queue_number
                        : $this->generateQueueNumber($newDate, $appointment->id);

                    $appointment->update([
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
            'message' => 'Jadwal pertemuan berhasil diperbarui.',
            'appointment' => $appointment->fresh(),
        ]);
    }

    public function history(Request $request): JsonResponse
    {
        $search = (string) $request->query('search', '');
        $status = (string) $request->query('status', 'Semua');
        $startDate = (string) $request->query('start_date', '');
        $endDate = (string) $request->query('end_date', '');

        $query = Appointment::with(['patient', 'payment']);

        if ($search !== '') {
            $query->where(function ($q) use ($search): void {
                $q->where('queue_number', 'like', "%{$search}%")
                    ->orWhereHas('patient', fn ($pq) => $pq->where('name', 'like', "%{$search}%"));
            });
        }

        if ($status !== '' && $status !== 'Semua') {
            $query->where('status', $status);
        }

        if ($startDate !== '') {
            $query->whereDate('appointment_date', '>=', $startDate);
        }

        if ($endDate !== '') {
            $query->whereDate('appointment_date', '<=', $endDate);
        }

        $appointments = $query->orderByDesc('appointment_date')
            ->orderByDesc('appointment_time')
            ->get()
            ->map(fn ($a) => [
                'id' => $a->id,
                'patient_id' => $a->patient_id,
                'patient_name' => $a->patient?->name ?? '-',
                'patient_whatsapp' => $a->patient?->whatsapp ?? '-',
                'appointment_date' => $a->appointment_date?->format('Y-m-d'),
                'appointment_time' => $a->appointment_time,
                'queue_number' => $a->queue_number,
                'status' => $a->status,
                'payment' => $a->payment ? [
                    'id' => $a->payment->id,
                    'amount' => $a->payment->amount,
                    'method' => $a->payment->method,
                    'status' => $a->payment->status,
                    'receipt_number' => $a->payment->receipt_number,
                ] : null,
            ]);

        return response()->json([
            'appointments' => $appointments,
            'statistics' => [
                'totalVisits' => Appointment::count(),
                'completedVisits' => Appointment::where('status', 'Selesai')->count(),
                'absentVisits' => Appointment::where('status', 'Tidak Hadir')->count(),
                'cancelledVisits' => Appointment::where('status', 'Dibatalkan')->count(),
                'totalRevenue' => (int) Payment::where('status', 'Lunas')->sum('amount'),
            ],
        ]);
    }

    public function calendar(Request $request): JsonResponse
    {
        $month = (string) $request->query('month', now()->format('Y-m'));
        $start = Carbon::createFromFormat('Y-m', $month)->startOfMonth();
        $end = $start->copy()->endOfMonth();

        $appointments = Appointment::with('patient')
            ->whereDate('appointment_date', '>=', $start->toDateString())
            ->whereDate('appointment_date', '<=', $end->toDateString())
            ->orderBy('appointment_date')
            ->orderBy('appointment_time')
            ->get()
            ->map(fn ($a) => [
                'id' => $a->id,
                'patient_id' => $a->patient_id,
                'patient_name' => $a->patient?->name ?? '-',
                'appointment_date' => $a->appointment_date?->format('Y-m-d'),
                'appointment_time' => $a->appointment_time,
                'queue_number' => $a->queue_number,
                'status' => $a->status,
            ]);

        return response()->json([
            'month' => $month,
            'appointments' => $appointments,
        ]);
    }

    public function reportRegistrations(Request $request): JsonResponse
    {
        $request->validate([
            'start_date' => ['nullable', 'date'],
            'end_date' => ['nullable', 'date', 'after_or_equal:start_date'],
        ]);

        $query = Appointment::with('patient');

        if ($request->filled('start_date')) {
            $query->whereDate('appointment_date', '>=', $request->query('start_date'));
        }
        if ($request->filled('end_date')) {
            $query->whereDate('appointment_date', '<=', $request->query('end_date'));
        }

        $patients = $query->orderBy('appointment_date')
            ->orderBy('appointment_time')
            ->get()
            ->map(fn ($a) => [
                'id' => $a->id,
                'patient_id' => $a->patient_id,
                'name' => $a->patient?->name ?? '-',
                'whatsapp' => $a->patient?->whatsapp ?? '-',
                'queue_number' => $a->queue_number,
                'appointment_date' => $a->appointment_date?->format('Y-m-d'),
                'appointment_time' => $a->appointment_time,
                'status' => $a->status,
            ]);

        return response()->json([
            'patients' => $patients,
            'totalPatients' => $patients->count(),
        ]);
    }

    public function reportFinance(Request $request): JsonResponse
    {
        $request->validate([
            'start_date' => ['nullable', 'date'],
            'end_date' => ['nullable', 'date', 'after_or_equal:start_date'],
        ]);

        $query = Payment::with('appointment.patient')
            ->where('status', 'Lunas')
            ->whereNotNull('paid_at');

        if ($request->filled('start_date')) {
            $query->whereDate('paid_at', '>=', $request->query('start_date'));
        }
        if ($request->filled('end_date')) {
            $query->whereDate('paid_at', '<=', $request->query('end_date'));
        }

        $payments = $query->orderByDesc('paid_at')->get()->map(fn ($p) => [
            'id' => $p->id,
            'receipt_number' => $p->receipt_number,
            'amount' => $p->amount,
            'method' => $p->method,
            'paid_at' => $p->paid_at?->toISOString(),
            'patient_name' => $p->appointment?->patient?->name ?? '-',
            'queue_number' => $p->appointment?->queue_number ?? '-',
        ]);

        return response()->json([
            'payments' => $payments,
            'totalRevenue' => (int) $payments->sum('amount'),
            'totalTransactions' => $payments->count(),
        ]);
    }
}
