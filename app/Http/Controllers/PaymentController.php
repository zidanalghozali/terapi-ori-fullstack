<?php

namespace App\Http\Controllers;

use App\Models\Appointment;
use App\Models\Payment;
use App\Services\MidtransService;
use Illuminate\Http\Request;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Throwable;

class PaymentController extends Controller
{
    // Mencatat pembayaran setelah pertemuan selesai (oleh Admin)
    public function store(
        Request $request,
        Appointment $appointment,
        MidtransService $midtransService
    ) {
        $validated = $request->validate([
            'method' => [
                'required',
                'in:Tunai,Transfer Bank,QRIS',
            ],
            'bank' => [
                'nullable',
                'in:bca,bni,bri,permata',
            ],
        ]);

        return $this->processPaymentCreation(
            $appointment,
            $validated['method'],
            $validated['bank'] ?? 'bca',
            $midtransService
        );
    }

    // Membuat atau mengulang pembayaran Midtrans oleh Pasien
    public function storeForPatient(
        Request $request,
        Appointment $appointment,
        MidtransService $midtransService
    ) {
        $appointment->loadMissing('patient');

        abort_unless(
            (int) $appointment->patient?->user_id === (int) $request->user()->id,
            403
        );

        $validated = $request->validate([
            'method' => [
                'required',
                'in:Transfer Bank,QRIS',
            ],
            'bank' => [
                'nullable',
                'in:bca,bni,bri,permata',
            ],
        ]);

        return $this->processPaymentCreation(
            $appointment,
            $validated['method'],
            $validated['bank'] ?? 'bca',
            $midtransService
        );
    }

    private function processPaymentCreation(
        Appointment $appointment,
        string $method,
        string $bank,
        MidtransService $midtransService
    ) {
        $payment = DB::transaction(function () use (
            $appointment,
            $method
        ) {
            $lockedAppointment = Appointment::with('patient.user')
                ->whereKey($appointment->id)
                ->lockForUpdate()
                ->firstOrFail();

            if ($lockedAppointment->status !== 'Selesai') {
                throw ValidationException::withMessages([
                    'method' => 'Pembayaran hanya dapat dicatat setelah pertemuan selesai.',
                ]);
            }

            $existingPayment = $lockedAppointment->payment()->first();

            if ($existingPayment) {
                $isExpired = $existingPayment->expires_at !== null
                    && $existingPayment->expires_at->isPast()
                    && $existingPayment->status !== 'Lunas';

                if (
                    $existingPayment->status === 'Lunas' ||
                    ($existingPayment->status === 'Belum Dibayar' && !$isExpired)
                ) {
                    throw ValidationException::withMessages([
                        'method' => $existingPayment->status === 'Lunas'
                            ? 'Pembayaran untuk pertemuan ini sudah lunas.'
                            : 'Transaksi pembayaran untuk pertemuan ini masih menunggu penyelesaian.',
                    ]);
                }

                $existingPayment->delete();
            }

            $isMidtrans = in_array($method, ['QRIS', 'Transfer Bank'], true);

            $payment = Payment::create([
                'appointment_id' => $lockedAppointment->id,
                'amount' => 100000,
                'method' => $method,
                'status' => $isMidtrans ? 'Belum Dibayar' : 'Lunas',
                'paid_at' => $isMidtrans ? null : now(),
            ]);

            if (!$isMidtrans) {
                $receiptNumber = 'ORI-' . now()->format('Ymd')
                    . '-' . str_pad((string) $payment->id, 6, '0', STR_PAD_LEFT);

                $payment->update([
                    'receipt_number' => $receiptNumber,
                ]);
            } else {
                $orderId = 'ORI-' . now()->format('Ymd')
                    . '-' . $payment->id
                    . '-' . Str::upper(Str::random(8));

                $payment->update([
                    'midtrans_order_id' => $orderId,
                ]);
            }

            return $payment->load('appointment.patient.user');
        });

        // Pembayaran Tunai langsung berstatus Lunas
        if ($method === 'Tunai') {
            Inertia::flash('toast', [
                'type' => 'success',
                'message' => 'Pembayaran tunai berhasil dicatat. Nomor kuitansi: ' . $payment->receipt_number,
            ]);

            return redirect()->back()->with(
                'success',
                'Pembayaran berhasil dicatat. Nomor kuitansi: ' . $payment->receipt_number
            );
        }

        $patient = $payment->appointment?->patient;
        $rawPhone = (string) ($patient?->whatsapp ?? '');
        $customerDetails = [
            'first_name' => $patient?->name ?? 'Pasien Terapi Ori',
            'email' => $patient?->user?->email ?? 'pasien@terapiori.com',
            'phone' => preg_replace('/[^0-9+]/', '', $rawPhone) ?? '',
        ];

        $itemDetails = [
            [
                'id' => 'TERAPI-ORI',
                'price' => $payment->amount,
                'quantity' => 1,
                'name' => 'Layanan Terapi Ori',
            ],
        ];

        // Pembayaran QRIS melalui Midtrans Core API
        if ($method === 'QRIS') {
            try {
                $response = $midtransService->createQris([
                    'payment_type' => 'qris',
                    'transaction_details' => [
                        'order_id' => $payment->midtrans_order_id,
                        'gross_amount' => $payment->amount,
                    ],
                    'item_details' => $itemDetails,
                    'customer_details' => $customerDetails,
                ]);

                $qrAction = collect($response->actions ?? [])
                    ->first(
                        fn ($action) =>
                            ($action->name ?? null) === 'generate-qr-code'
                    );

                if (
                    (string) ($response->status_code ?? '') !== '201' ||
                    empty($response->transaction_id) ||
                    empty($qrAction?->url)
                ) {
                    throw new \RuntimeException(
                        'Respons transaksi QRIS dari Midtrans tidak lengkap.'
                    );
                }

                $expiresAt = !empty($response->expiry_time)
                    ? Carbon::parse($response->expiry_time)
                    : now()->addMinutes(15);

                $payment->update([
                    'midtrans_transaction_id' => $response->transaction_id,
                    'midtrans_transaction_status' =>
                        $response->transaction_status ?? 'pending',
                    'qr_code_url' => $qrAction->url,
                    'qr_string' => $response->qr_string ?? null,
                    'expires_at' => $expiresAt,
                ]);
            } catch (Throwable $exception) {
                report($exception);

                if (!$payment->fresh()?->midtrans_transaction_id) {
                    $payment->delete();
                }

                $reason = empty(config('midtrans.server_key'))
                    ? 'MIDTRANS_SERVER_KEY belum dikonfigurasi di server.'
                    : $this->formatMidtransError($exception->getMessage());

                return redirect()->back()->withErrors([
                    'method' => 'Transaksi QRIS gagal dibuat. ' . $reason,
                ]);
            }

            Inertia::flash('toast', [
                'type' => 'success',
                'message' => 'QR Code QRIS berhasil dibuat. Silakan pindai untuk menyelesaikan pembayaran.',
            ]);

            return redirect()->back()->with(
                'success',
                'Transaksi QRIS berhasil dibuat. Silakan lanjutkan pembayaran melalui QR Code.'
            );
        }

        // Pembayaran Transfer Bank (Virtual Account) melalui Midtrans Core API
        try {
            $payload = [
                'payment_type' => $bank === 'permata' ? 'permata' : 'bank_transfer',
                'transaction_details' => [
                    'order_id' => $payment->midtrans_order_id,
                    'gross_amount' => $payment->amount,
                ],
                'item_details' => $itemDetails,
                'customer_details' => $customerDetails,
            ];

            if ($bank !== 'permata') {
                $payload['bank_transfer'] = [
                    'bank' => $bank,
                ];
            }

            $vaResponse = $midtransService->createBankTransfer($payload);

            [$vaBank, $vaNumber] = $this->extractVaDetails($vaResponse);

            if (
                (string) ($vaResponse->status_code ?? '') !== '201' ||
                empty($vaResponse->transaction_id) ||
                $vaNumber === null
            ) {
                throw new \RuntimeException(
                    'Respons Virtual Account dari Midtrans tidak lengkap.'
                );
            }

            $expiresAt = !empty($vaResponse->expiry_time)
                ? Carbon::parse($vaResponse->expiry_time)
                : now()->addHours(24);

            $payment->update([
                'midtrans_transaction_id' => $vaResponse->transaction_id,
                'midtrans_transaction_status' =>
                    $vaResponse->transaction_status ?? 'pending',
                'va_bank' => $vaBank ?? strtoupper($bank),
                'va_number' => $vaNumber,
                'expires_at' => $expiresAt,
            ]);
        } catch (Throwable $exception) {
            report($exception);

            if (!$payment->fresh()?->va_number) {
                $payment->delete();
            }

            $reason = empty(config('midtrans.server_key'))
                ? 'MIDTRANS_SERVER_KEY belum dikonfigurasi di server.'
                : $this->formatMidtransError($exception->getMessage());

            return redirect()->back()->withErrors([
                'method' => 'Transaksi Transfer Bank Midtrans gagal dibuat. ' . $reason,
            ]);
        }

        Inertia::flash('toast', [
            'type' => 'success',
            'message' => 'Nomor Virtual Account Transfer Bank berhasil dibuat.',
        ]);

        return redirect()->back()->with(
            'success',
            'Nomor Virtual Account Transfer Bank berhasil dibuat.'
        );
    }

    // Menerima dan memverifikasi notifikasi pembayaran Midtrans
    public function notification(Request $request)
    {
        $orderId = $request->input('order_id');
        $statusCode = $request->input('status_code');
        $grossAmount = $request->input('gross_amount');
        $signatureKey = $request->input('signature_key');

        $secretKey = config('midtrans.signature_secret_key');

        if (
            !is_string($secretKey) ||
            $secretKey === '' ||
            !is_string($orderId) ||
            !is_string($statusCode) ||
            !is_string($grossAmount) ||
            !is_string($signatureKey)
        ) {
            return response()->json([
                'message' => 'Data notifikasi tidak lengkap.',
            ], 400);
        }

        $expectedSignature = hash(
            'sha512',
            $orderId . $statusCode . $grossAmount . $secretKey
        );

        if (!hash_equals($expectedSignature, $signatureKey)) {
            return response()->json([
                'message' => 'Signature tidak valid.',
            ], 403);
        }

        $payment = Payment::where('midtrans_order_id', $orderId)
            ->first();

        if (!$payment) {
            return response()->json([
                'message' => 'Pembayaran tidak ditemukan.',
            ], 404);
        }

        if (
            !in_array($payment->method, ['QRIS', 'Transfer Bank'], true) ||
            !is_numeric($grossAmount) ||
            number_format((float) $grossAmount, 2, '.', '') !==
                number_format((float) $payment->amount, 2, '.', '')
        ) {
            return response()->json([
                'message' => 'Data pembayaran tidak sesuai.',
            ], 400);
        }

        $transactionStatus = $request->input('transaction_status');
        $transactionId = $request->input('transaction_id');
        $fraudStatus = $request->input('fraud_status');
        [$vaBank, $vaNumber] = $this->extractVaDetails((object) $request->all());

        DB::transaction(function () use (
            $orderId,
            $transactionStatus,
            $transactionId,
            $fraudStatus,
            $vaBank,
            $vaNumber
        ) {
            $lockedPayment = Payment::where('midtrans_order_id', $orderId)
                ->lockForUpdate()
                ->firstOrFail();

            $this->applyMidtransStatus(
                $lockedPayment,
                is_string($transactionStatus) ? $transactionStatus : null,
                is_string($transactionId) ? $transactionId : null,
                is_string($fraudStatus) ? $fraudStatus : null,
                $vaBank,
                $vaNumber
            );
        });

        return response()->json([
            'message' => 'Notifikasi berhasil diproses.',
        ]);
    }

    // Memeriksa status transaksi langsung ke Midtrans (berguna saat testing lokal/sandbox)
    public function checkStatus(
        Request $request,
        Payment $payment,
        MidtransService $midtransService
    ) {
        $payment->loadMissing(['appointment.patient']);

        $patientUserId = $payment->appointment?->patient?->user_id;
        $isAdmin = $request->user()->isAdmin();
        $isOwner = (int) $patientUserId === (int) $request->user()->id;

        abort_unless($isAdmin || $isOwner, 403);

        if (!$payment->midtrans_order_id) {
            return redirect()->back()->withErrors([
                'method' => 'Transaksi ini tidak memiliki Order ID Midtrans.',
            ]);
        }

        try {
            $statusResponse = $midtransService->getStatus(
                $payment->midtrans_order_id
            );

            $transactionStatus = is_string($statusResponse->transaction_status ?? null)
                ? $statusResponse->transaction_status
                : null;
            $transactionId = is_string($statusResponse->transaction_id ?? null)
                ? $statusResponse->transaction_id
                : null;
            $fraudStatus = is_string($statusResponse->fraud_status ?? null)
                ? $statusResponse->fraud_status
                : null;
            [$vaBank, $vaNumber] = $this->extractVaDetails($statusResponse);

            $updatedStatus = DB::transaction(function () use (
                $payment,
                $transactionStatus,
                $transactionId,
                $fraudStatus,
                $vaBank,
                $vaNumber
            ) {
                $lockedPayment = Payment::whereKey($payment->id)
                    ->lockForUpdate()
                    ->firstOrFail();

                $this->applyMidtransStatus(
                    $lockedPayment,
                    $transactionStatus,
                    $transactionId,
                    $fraudStatus,
                    $vaBank,
                    $vaNumber
                );

                return $lockedPayment->status;
            });

            Inertia::flash('toast', [
                'type' => $updatedStatus === 'Lunas' ? 'success' : 'info',
                'message' => $updatedStatus === 'Lunas'
                    ? 'Pembayaran berhasil dikonfirmasi Lunas!'
                    : "Status pembayaran saat ini: {$updatedStatus}.",
            ]);

            return redirect()->back();
        } catch (Throwable $exception) {
            report($exception);

            return redirect()->back()->withErrors([
                'method' => 'Belum ada transaksi aktif di Midtrans atau gagal memeriksa status.',
            ]);
        }
    }

    // Menampilkan kuitansi dengan pemeriksaan kepemilikan
    public function receipt(Request $request, Payment $payment)
    {
        $payment->loadMissing([
            'appointment.patient',
        ]);

        $patientUserId = $payment->appointment?->patient?->user_id;

        $isAdmin = $request->user()->isAdmin();

        $isOwner = (int) $patientUserId === (int) $request->user()->id;

        abort_unless($isAdmin || $isOwner, 403);

        return Inertia::render('payments/receipt', [
            'payment' => $payment,
            'isAdmin' => $isAdmin,
        ]);
    }

    private function applyMidtransStatus(
        Payment $payment,
        ?string $transactionStatus,
        ?string $transactionId,
        ?string $fraudStatus,
        ?string $vaBank = null,
        ?string $vaNumber = null
    ): void {
        if ($payment->status === 'Lunas') {
            return;
        }

        if ($transactionStatus !== null) {
            $payment->midtrans_transaction_status = $transactionStatus;
        }

        if ($transactionId !== null) {
            $payment->midtrans_transaction_id = $transactionId;
        }

        if ($vaBank !== null && $vaNumber !== null) {
            $payment->va_bank = $vaBank;
            $payment->va_number = $vaNumber;
        }

        $isSettled = $transactionStatus === 'settlement'
            || ($transactionStatus === 'capture' && ($fraudStatus === null || $fraudStatus === 'accept'));

        if ($isSettled) {
            $payment->status = 'Lunas';
            $payment->paid_at = now();

            $payment->receipt_number ??= 'ORI-' .
                now()->format('Ymd') . '-' .
                str_pad((string) $payment->id, 6, '0', STR_PAD_LEFT);
        } elseif ($transactionStatus === 'expire') {
            $payment->status = 'Kedaluwarsa';
        } elseif (in_array($transactionStatus, ['cancel', 'deny'], true)) {
            $payment->status = 'Gagal';
        }

        $payment->save();
    }

    /**
     * @return array{0: string|null, 1: string|null}
     */
    private function extractVaDetails(object $payload): array
    {
        if (!empty($payload->va_numbers) && is_array($payload->va_numbers)) {
            $first = (object) $payload->va_numbers[0];
            $bank = is_string($first->bank ?? null) ? strtoupper($first->bank) : null;
            $number = is_string($first->va_number ?? null) ? $first->va_number : null;

            if ($bank !== null && $number !== null) {
                return [$bank, $number];
            }
        }

        if (is_string($payload->permata_va_number ?? null)) {
            return ['PERMATA', $payload->permata_va_number];
        }

        return [null, null];
    }

    private function formatMidtransError(string $message): string
    {
        if (str_contains($message, 'ServerKey/ClientKey is null') || str_contains($message, 'empty string')) {
            return 'MIDTRANS_SERVER_KEY belum dikonfigurasi di server.';
        }

        if (str_contains($message, 'HTTP status code: 401')) {
            return 'Kunci Midtrans Sandbox tidak valid atau mode produksi/sandbox tidak sesuai (401).';
        }

        if (str_contains($message, 'HTTP status code: 403')) {
            return 'Akses API Midtrans ditolak untuk metode ini (403).';
        }

        if (str_contains($message, 'CURL Error:')) {
            return 'Koneksi ke server Midtrans gagal.';
        }

        return 'Periksa kunci Midtrans Sandbox atau coba kembali.';
    }
}
