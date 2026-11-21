<?php

namespace App\Http\Controllers;

use App\Models\Appointment;
use App\Models\Patient;
use Illuminate\Http\Request;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;
use Illuminate\Validation\Rule;
use Inertia\Inertia;

class PatientController extends Controller
{
    // Daftar jam operasional Terapi Ori.
    private function availableSchedule(): array
    {
        return [
            '16:00',
            '16:15',
            '16:30',
            '16:45',
            '17:00',
            '17:15',
            '20:00',
            '20:15',
            '20:30',
            '20:45',
            '21:00',
            '21:15',
            '21:30',
            '21:45',
        ];
    }

    // Membuat nomor antrean berdasarkan tanggal pertemuan.
    private function generateQueueNumber(
        string $appointmentDate,
        ?int $excludeAppointmentId = null
    ): string {
        $dateCode = Carbon::parse($appointmentDate)->format('dmy');
        $prefix = 'TO-' . $dateCode . '-';

        $query = Appointment::whereDate(
            'appointment_date',
            $appointmentDate
        );

        if ($excludeAppointmentId !== null) {
            $query->where('id', '!=', $excludeAppointmentId);
        }

        $lastSequence = $query
            ->pluck('queue_number')
            ->map(function ($number) use ($prefix) {
                $number = (string) $number;

                if (!str_starts_with($number, $prefix)) {
                    return 0;
                }

                $sequence = substr($number, strlen($prefix));

                return ctype_digit($sequence)
                    ? (int) $sequence
                    : 0;
            })
            ->max() ?? 0;

        return $prefix . str_pad(
            (string) ($lastSequence + 1),
            3,
            '0',
            STR_PAD_LEFT
        );
    }

    // Menyinkronkan nomor antrean pasien dengan pertemuan terbarunya.
    private function syncPatientQueueNumber(int $patientId): void
    {
        $latestAppointment = Appointment::where('patient_id', $patientId)
            ->orderByDesc('appointment_date')
            ->orderByDesc('appointment_time')
            ->first();

        Patient::whereKey($patientId)->update([
            'queue_number' => $latestAppointment?->queue_number,
        ]);
    }

    // Menyimpan pendaftaran pasien baru atau pasien yang sudah memiliki akun.
    public function store(Request $request)
    {
        // Admin tidak diperbolehkan menggunakan formulir pendaftaran publik.
        if ($request->user()?->role === 'admin') {
            abort(403, 'Admin tidak diperbolehkan menggunakan formulir pendaftaran publik.');
        }

        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'whatsapp' => 'required|string|max:20',
            'gender' => 'required|in:Laki-laki,Perempuan',
            'birth_date' => 'required|date|before_or_equal:today',
            'address' => 'required|string',
            'complaint' => 'nullable|string',
            'appointment_date' => 'required|date|after_or_equal:today',
            'appointment_time' => 'required|date_format:H:i',
            'consent' => 'accepted',
        ]);

        if (!in_array(
            $validated['appointment_time'],
            $this->availableSchedule(),
            true
        )) {
            throw ValidationException::withMessages([
                'appointment_time' => 'Waktu pendaftaran tidak tersedia.',
            ]);
        }

        $lockName = 'terapi_ori_' . str_replace(
            '-',
            '',
            $validated['appointment_date']
        );

        $lockResult = DB::selectOne(
            'SELECT GET_LOCK(?, 10) AS lock_status',
            [$lockName]
        );

        if ((int) ($lockResult->lock_status ?? 0) !== 1) {
            throw ValidationException::withMessages([
                'appointment_time' =>
                    'Sistem sedang memproses pendaftaran. Silakan coba kembali.',
            ]);
        }

        try {
            DB::transaction(function () use ($validated, $request) {
                $alreadyBooked = Appointment::where(
                    'appointment_date',
                    $validated['appointment_date']
                )
                    ->where(
                        'appointment_time',
                        $validated['appointment_time']
                    )
                    ->where('status', '!=', 'Dibatalkan')
                    ->exists();

                if ($alreadyBooked) {
                    throw ValidationException::withMessages([
                        'appointment_time' =>
                            'Jadwal tersebut sudah dipesan. Silakan pilih waktu lain.',
                    ]);
                }

                $queueNumber = $this->generateQueueNumber(
                    $validated['appointment_date']
                );

                // Jika pasien sudah login, gunakan profil pasien miliknya.
                if ($request->user()) {
                    $patient = $request->user()
                        ->patient()
                        ->lockForUpdate()
                        ->first();

                    if (!$patient) {
                        throw ValidationException::withMessages([
                            'name' =>
                                'Profil pasien belum tersedia. Silakan hubungi admin.',
                        ]);
                    }

                    $patient->update([
                        'complaint' => $validated['complaint'] ?? null,
                        'appointment_date' => $validated['appointment_date'],
                        'appointment_time' => $validated['appointment_time'],
                        'queue_number' => $queueNumber,
                        'status' => 'Menunggu',
                    ]);
                } else {
                    $patient = Patient::create([
                        'name' => $validated['name'],
                        'whatsapp' => $validated['whatsapp'],
                        'gender' => $validated['gender'],
                        'birth_date' => $validated['birth_date'],
                        'address' => $validated['address'],
                        'complaint' => $validated['complaint'] ?? null,
                        'appointment_date' => $validated['appointment_date'],
                        'appointment_time' => $validated['appointment_time'],
                        'queue_number' => $queueNumber,
                        'status' => 'Menunggu',
                    ]);
                }

                Appointment::create([
                    'patient_id' => $patient->id,
                    'appointment_date' => $validated['appointment_date'],
                    'appointment_time' => $validated['appointment_time'],
                    'queue_number' => $queueNumber,
                    'status' => 'Menunggu',
                ]);

                $this->syncPatientQueueNumber($patient->id);
            });
        } finally {
            DB::selectOne(
                'SELECT RELEASE_LOCK(?) AS lock_status',
                [$lockName]
            );
        }

        return redirect('/pendaftaran')->with(
            'success',
            'Pendaftaran berhasil! Data pasien dan jadwal pertemuan sudah tersimpan.'
        );
    }

    // Menambahkan pertemuan baru untuk pasien lama.
    public function addAppointment(Request $request, Patient $patient)
    {
        $validated = $request->validate([
            'appointment_date' => [
                'required',
                'date',
                'after_or_equal:today',
            ],
            'appointment_time' => [
                'required',
                'date_format:H:i',
            ],
        ]);

        if (!in_array(
            $validated['appointment_time'],
            $this->availableSchedule(),
            true
        )) {
            throw ValidationException::withMessages([
                'appointment_time' =>
                    'Waktu pertemuan tidak sesuai jadwal operasional.',
            ]);
        }

        $lockName = 'terapi_ori_' . str_replace(
            '-',
            '',
            $validated['appointment_date']
        );

        $lockResult = DB::selectOne(
            'SELECT GET_LOCK(?, 10) AS lock_status',
            [$lockName]
        );

        if ((int) ($lockResult->lock_status ?? 0) !== 1) {
            throw ValidationException::withMessages([
                'appointment_time' =>
                    'Sistem sedang memproses jadwal. Silakan coba kembali.',
            ]);
        }

        try {
            DB::transaction(function () use ($validated, $patient) {
                $alreadyBooked = Appointment::where(
                    'appointment_date',
                    $validated['appointment_date']
                )
                    ->where(
                        'appointment_time',
                        $validated['appointment_time']
                    )
                    ->where('status', '!=', 'Dibatalkan')
                    ->exists();

                if ($alreadyBooked) {
                    throw ValidationException::withMessages([
                        'appointment_time' =>
                            'Jadwal tersebut sudah dipesan. Silakan pilih waktu lain.',
                    ]);
                }

                $queueNumber = $this->generateQueueNumber(
                    $validated['appointment_date']
                );

                Appointment::create([
                    'patient_id' => $patient->id,
                    'appointment_date' => $validated['appointment_date'],
                    'appointment_time' => $validated['appointment_time'],
                    'queue_number' => $queueNumber,
                    'status' => 'Menunggu',
                ]);

                $this->syncPatientQueueNumber($patient->id);
            });
        } finally {
            DB::selectOne(
                'SELECT RELEASE_LOCK(?) AS lock_status',
                [$lockName]
            );
        }

        return redirect()->back()->with(
            'success',
            'Pertemuan baru berhasil ditambahkan ke riwayat pasien.'
        );
    }

    // Mengubah tanggal dan jam pertemuan (reschedule).
    public function rescheduleAppointment(
        Request $request,
        Appointment $appointment
    ) {
        $validated = $request->validate([
            'appointment_date' => [
                'required',
                'date',
                'after_or_equal:today',
            ],
            'appointment_time' => [
                'required',
                'date_format:H:i',
            ],
        ]);

        if (!in_array(
            $validated['appointment_time'],
            $this->availableSchedule(),
            true
        )) {
            throw ValidationException::withMessages([
                'appointment_time' =>
                    'Waktu pertemuan tidak sesuai jadwal operasional.',
            ]);
        }

        $lockName = 'terapi_ori_' . str_replace(
            '-',
            '',
            $validated['appointment_date']
        );

        $lockResult = DB::selectOne(
            'SELECT GET_LOCK(?, 10) AS lock_status',
            [$lockName]
        );

        if ((int) ($lockResult->lock_status ?? 0) !== 1) {
            throw ValidationException::withMessages([
                'appointment_time' =>
                    'Sistem sedang memproses jadwal. Silakan coba kembali.',
            ]);
        }

        try {
            DB::transaction(function () use ($validated, $appointment) {
                $lockedAppointment = Appointment::whereKey($appointment->id)
                    ->lockForUpdate()
                    ->firstOrFail();

                if ($lockedAppointment->payment()->exists()) {
                    throw ValidationException::withMessages([
                        'appointment_date' =>
                            'Pertemuan yang sudah dibayar tidak dapat dijadwalkan ulang.',
                    ]);
                }

                if (!in_array(
                    $lockedAppointment->status,
                    ['Menunggu', 'Tidak Hadir'],
                    true
                )) {
                    throw ValidationException::withMessages([
                        'appointment_date' =>
                            'Hanya pertemuan berstatus Menunggu atau Tidak Hadir yang dapat dijadwalkan ulang.',
                    ]);
                }

                $alreadyBooked = Appointment::where(
                    'appointment_date',
                    $validated['appointment_date']
                )
                    ->where(
                        'appointment_time',
                        $validated['appointment_time']
                    )
                    ->where('id', '!=', $lockedAppointment->id)
                    ->where('status', '!=', 'Dibatalkan')
                    ->exists();

                if ($alreadyBooked) {
                    throw ValidationException::withMessages([
                        'appointment_time' =>
                            'Jadwal tersebut sudah dipesan. Silakan pilih waktu lain.',
                    ]);
                }

                $oldDate = Carbon::parse(
                    $lockedAppointment->appointment_date
                )->toDateString();

                $newDate = Carbon::parse(
                    $validated['appointment_date']
                )->toDateString();

                $expectedPrefix = 'TO-' . Carbon::parse($newDate)->format('dmy') . '-';

                if (
                    $oldDate === $newDate &&
                    str_starts_with(
                        (string) $lockedAppointment->queue_number,
                        $expectedPrefix
                    )
                ) {
                    $queueNumber = $lockedAppointment->queue_number;
                } else {
                    $queueNumber = $this->generateQueueNumber(
                        $newDate,
                        $lockedAppointment->id
                    );
                }

                $lockedAppointment->update([
                    'appointment_date' => $validated['appointment_date'],
                    'appointment_time' => $validated['appointment_time'],
                    'queue_number' => $queueNumber,
                    'status' => 'Menunggu',
                ]);

                $this->syncPatientQueueNumber(
                    $lockedAppointment->patient_id
                );
            });
        } finally {
            DB::selectOne(
                'SELECT RELEASE_LOCK(?) AS lock_status',
                [$lockName]
            );
        }

        return redirect()->back()->with(
            'success',
            'Jadwal pertemuan berhasil diubah.'
        );
    }

    // Menampilkan daftar seluruh pasien.
    public function index(Request $request)
    {
        $search = $request->input('search');

        $patients = Patient::query()
            ->when($search, function ($query, $search) {
                $query->where(function ($q) use ($search) {
                    $q->where('name', 'like', "%{$search}%")
                        ->orWhere('whatsapp', 'like', "%{$search}%");
                });
            })
            ->orderBy('name')
            ->paginate(10)
            ->withQueryString();

        return Inertia::render('patients/index', [
            'patients' => $patients,
            'filters' => [
                'search' => $search,
            ],
        ]);
    }

    // Menampilkan detail pasien beserta riwayat pertemuan.
    public function show(Patient $patient)
    {
        $patient->load([
            'appointments' => function ($query) {
                $query->orderByDesc('appointment_date')
                    ->orderByDesc('appointment_time')
                    ->with('payment');
            },
        ]);

        return Inertia::render('patients/show', [
            'patient' => $patient,
        ]);
    }

    // Mengubah status setiap jadwal pertemuan.
        
    public function updateAppointmentStatus(
        Request $request,
        Appointment $appointment
    ) {
        $validated = $request->validate([
            'status' => [
                'required',
                Rule::in([
                    'Menunggu',
                    'Sedang Dilayani',
                    'Selesai',
                    'Tidak Hadir',
                    'Dibatalkan',
                ]),
            ],
        ]);

        DB::transaction(function () use ($appointment, $validated) {
            $lockedAppointment = Appointment::whereKey($appointment->id)
                ->lockForUpdate()
                ->firstOrFail();

            $currentStatus = $lockedAppointment->status;
            $newStatus = $validated['status'];

            // Status yang sama tidak dianggap sebagai perubahan.
            if ($currentStatus === $newStatus) {
                return;
            }

            // Pertemuan yang sudah dibayar wajib tetap berstatus Selesai.
            if (
                $lockedAppointment->payment()->exists()
                && $newStatus !== 'Selesai'
            ) {
                throw ValidationException::withMessages([
                    'status' =>
                        'Pertemuan yang sudah dibayar tidak dapat diubah statusnya.',
                ]);
            }

            // Aturan perpindahan status pertemuan.
            $allowedTransitions = [
                'Menunggu' => [
                    'Sedang Dilayani',
                    'Tidak Hadir',
                    'Dibatalkan',
                ],
                'Sedang Dilayani' => [
                    'Selesai',
                    'Dibatalkan',
                ],
                'Selesai' => [],
                'Tidak Hadir' => [],
                'Dibatalkan' => [],
            ];

            if (!in_array(
                $newStatus,
                $allowedTransitions[$currentStatus] ?? [],
                true
            )) {
                throw ValidationException::withMessages([
                    'status' =>
                        "Perubahan status dari {$currentStatus} ke {$newStatus} tidak diperbolehkan.",
                ]);
            }

            $lockedAppointment->update([
                'status' => $newStatus,
            ]);
        });

        return redirect()->back()->with(
            'success',
            'Status pertemuan berhasil diperbarui.'
        );
    }


    // Mengambil daftar jam yang masih tersedia.
    public function availableTimes(Request $request)
    {
        $validated = $request->validate([
            'date' => 'required|date|after_or_equal:today',
        ]);

        $allTimes = $this->availableSchedule();

        $bookedTimes = Appointment::where(
            'appointment_date',
            $validated['date']
        )
            ->where('status', '!=', 'Dibatalkan')
            ->pluck('appointment_time')
            ->map(function ($time) {
                return substr((string) $time, 0, 5);
            })
            ->toArray();

        $availableTimes = array_values(
            array_diff($allTimes, $bookedTimes)
        );

        return response()->json([
            'availableTimes' => $availableTimes,
            'message' => count($availableTimes) > 0
                ? 'Jadwal tersedia.'
                : 'Maaf, seluruh jadwal pada tanggal ini sudah penuh.',
        ]);
    }
}
