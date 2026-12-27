<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Appointment;
use App\Models\Payment;
use App\Services\MidtransService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;
use Throwable;

class ApiPaymentController extends Controller
{
    public function storeAdmin(
        Request $request,
        Appointment $appointment,
        MidtransService $midtransService
    ): JsonResponse {
        $validated = $request->validate([
            'method' => ['required', 'in:Tunai,Transfer Bank,QRIS'],
            'bank' => ['nullable', 'in:bca,bni,bri,permata'],
        ]);

        return $this->createPayment(
            $appointment,
            $validated['method'],
            $validated['bank'] ?? 'bca',
            $midtransService
        );
    }

    public function storePatient(
        Request $request,
        Appointment $appointment,
        MidtransService $midtransService
    ): JsonResponse {
        $appointment->loadMissing('patient');

        abort_unless(
            (int) $appointment->patient?->user_id === (int) $request->user()->id,
            403
        );

        $validated = $request->validate([
            'method' => ['required', 'in:Transfer Bank,QRIS'],
            'bank' => ['nullable', 'in:bca,bni,bri,permata'],
        ]);

        return $this->createPayment(
            $appointment,
            $validated['method'],
            $validated['bank'] ?? 'bca',
            $midtransService
        );
    }

    public function checkStatus(
        Request $request,
        Payment $payment,
        MidtransService $midtransService
    ): JsonResponse {
        $payment->loadMissing('appointment.patient');

        $isAdmin = $request->user()->isAdmin();
        $isOwner = (int) $payment->appointment?->patient?->user_id === (int) $request->user()->id;
        abort_unless($isAdmin || $isOwner, 403);

        if (! $payment->midtrans_order_id) {
            return response()->json([
                'message' => 'Transaksi ini tidak memiliki Order ID Midtrans.',
            ], 422);
        }

        try {
            $statusResponse = $midtransService->getStatus($payment->midtrans_order_id);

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

            $updatedPayment = DB::transaction(function () use (
                $payment,
                $transactionStatus,
                $transactionId,
                $fraudStatus,
                $vaBank,
                $vaNumber
            ): Payment {
                $lockedPayment = Payment::whereKey($payment->id)->lockForUpdate()->firstOrFail();

                if ($lockedPayment->status !== 'Lunas') {
                    if ($transactionStatus !== null) {
                        $lockedPayment->midtrans_transaction_status = $transactionStatus;
                    }
                    if ($transactionId !== null) {
                        $lockedPayment->midtrans_transaction_id = $transactionId;
                    }
                    if ($vaBank !== null && $vaNumber !== null) {
                        $lockedPayment->va_bank = $vaBank;
                        $lockedPayment->va_number = $vaNumber;
                    }

                    $isSettled = $transactionStatus === 'settlement'
                        || ($transactionStatus === 'capture' && ($fraudStatus === null || $fraudStatus === 'accept'));

                    if ($isSettled) {
                        $lockedPayment->status = 'Lunas';
                        $lockedPayment->paid_at = now();
                        $lockedPayment->receipt_number ??= 'ORI-'.now()->format('Ymd').'-'.str_pad((string) $lockedPayment->id, 6, '0', STR_PAD_LEFT);
                    } elseif ($transactionStatus === 'expire') {
                        $lockedPayment->status = 'Kedaluwarsa';
                    } elseif (in_array($transactionStatus, ['cancel', 'deny'], true)) {
                        $lockedPayment->status = 'Gagal';
                    }

                    $lockedPayment->save();
                }

                return $lockedPayment;
            });

            return response()->json([
                'message' => $updatedPayment->status === 'Lunas'
                    ? 'Pembayaran berhasil dikonfirmasi Lunas!'
                    : "Status pembayaran saat ini: {$updatedPayment->status}.",
                'payment' => $updatedPayment,
            ]);
        } catch (Throwable $exception) {
            report($exception);

            return response()->json([
                'message' => 'Belum ada transaksi aktif di Midtrans atau gagal memeriksa status.',
            ], 422);
        }
    }

    public function receipt(Request $request, Payment $payment): JsonResponse
    {
        $payment->loadMissing('appointment.patient');

        $isAdmin = $request->user()->isAdmin();
        $isOwner = (int) $payment->appointment?->patient?->user_id === (int) $request->user()->id;
        abort_unless($isAdmin || $isOwner, 403);

        return response()->json([
            'payment' => $payment,
            'isAdmin' => $isAdmin,
        ]);
    }

    private function createPayment(
        Appointment $appointment,
        string $method,
        string $bank,
        MidtransService $midtransService
    ): JsonResponse {
        $payment = DB::transaction(function () use ($appointment, $method): Payment {
            $lockedAppointment = Appointment::with('patient.user')
                ->whereKey($appointment->id)
                ->lockForUpdate()
                ->firstOrFail();

            if ($lockedAppointment->status !== 'Selesai') {
                throw ValidationException::withMessages([
                    'method' => ['Pembayaran hanya dapat dicatat setelah pertemuan selesai.'],
                ]);
            }

            $existingPayment = $lockedAppointment->payment()->first();

            if ($existingPayment) {
                $isExpired = $existingPayment->expires_at !== null
                    && $existingPayment->expires_at->isPast()
                    && $existingPayment->status !== 'Lunas';

                if (
                    $existingPayment->status === 'Lunas' ||
                    ($existingPayment->status === 'Belum Dibayar' && ! $isExpired)
                ) {
                    throw ValidationException::withMessages([
                        'method' => [
                            $existingPayment->status === 'Lunas'
                                ? 'Pembayaran untuk pertemuan ini sudah lunas.'
                                : 'Transaksi pembayaran untuk pertemuan ini masih menunggu penyelesaian.',
                        ],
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

            if (! $isMidtrans) {
                $payment->update([
                    'receipt_number' => 'ORI-'.now()->format('Ymd').'-'.str_pad((string) $payment->id, 6, '0', STR_PAD_LEFT),
                ]);
            } else {
                $payment->update([
                    'midtrans_order_id' => 'ORI-'.now()->format('Ymd').'-'.$payment->id.'-'.Str::upper(Str::random(8)),
                ]);
            }

            return $payment->load('appointment.patient.user');
        });

        if ($method === 'Tunai') {
            return response()->json([
                'message' => 'Pembayaran tunai berhasil dicatat. Nomor kuitansi: '.$payment->receipt_number,
                'payment' => $payment->fresh(),
            ], 201);
        }

        $patient = $payment->appointment?->patient;
        $rawPhone = (string) ($patient?->whatsapp ?? '');
        $customerDetails = [
            'first_name' => $patient?->name ?? 'Pasien Terapi Ori',
            'email' => $patient?->user?->email ?? 'pasien@terapiori.com',
            'phone' => preg_replace('/[^0-9+]/', '', $rawPhone) ?? '',
        ];

        $itemDetails = [[
            'id' => 'TERAPI-ORI',
            'price' => $payment->amount,
            'quantity' => 1,
            'name' => 'Layanan Terapi Ori',
        ]];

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
                    ->first(fn ($action) => ($action->name ?? null) === 'generate-qr-code');

                if (
                    (string) ($response->status_code ?? '') !== '201' ||
                    empty($response->transaction_id) ||
                    empty($qrAction?->url)
                ) {
                    throw new \RuntimeException('Respons transaksi QRIS dari Midtrans tidak lengkap.');
                }

                $payment->update([
                    'midtrans_transaction_id' => $response->transaction_id,
                    'midtrans_transaction_status' => $response->transaction_status ?? 'pending',
                    'qr_code_url' => $qrAction->url,
                    'qr_string' => $response->qr_string ?? null,
                    'expires_at' => ! empty($response->expiry_time)
                        ? Carbon::parse($response->expiry_time)
                        : now()->addMinutes(15),
                ]);
            } catch (Throwable $exception) {
                report($exception);

                if (! $payment->fresh()?->midtrans_transaction_id) {
                    $payment->delete();
                }

                return response()->json([
                    'message' => 'Transaksi QRIS gagal dibuat. Periksa kunci Midtrans Sandbox atau coba kembali.',
                ], 422);
            }

            return response()->json([
                'message' => 'QR Code QRIS berhasil dibuat.',
                'payment' => $payment->fresh(),
            ], 201);
        }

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
                $payload['bank_transfer'] = ['bank' => $bank];
            }

            $vaResponse = $midtransService->createBankTransfer($payload);
            [$vaBank, $vaNumber] = $this->extractVaDetails($vaResponse);

            if (
                (string) ($vaResponse->status_code ?? '') !== '201' ||
                empty($vaResponse->transaction_id) ||
                $vaNumber === null
            ) {
                throw new \RuntimeException('Respons Virtual Account dari Midtrans tidak lengkap.');
            }

            $payment->update([
                'midtrans_transaction_id' => $vaResponse->transaction_id,
                'midtrans_transaction_status' => $vaResponse->transaction_status ?? 'pending',
                'va_bank' => $vaBank ?? strtoupper($bank),
                'va_number' => $vaNumber,
                'expires_at' => ! empty($vaResponse->expiry_time)
                    ? Carbon::parse($vaResponse->expiry_time)
                    : now()->addHours(24),
            ]);
        } catch (Throwable $exception) {
            report($exception);

            if (! $payment->fresh()?->va_number) {
                $payment->delete();
            }

            return response()->json([
                'message' => 'Transaksi Transfer Bank Midtrans gagal dibuat. Periksa kunci Midtrans Sandbox atau coba kembali.',
            ], 422);
        }

        return response()->json([
            'message' => 'Nomor Virtual Account Transfer Bank berhasil dibuat.',
            'payment' => $payment->fresh(),
        ], 201);
    }

    /**
     * @return array{0: string|null, 1: string|null}
     */
    private function extractVaDetails(object $payload): array
    {
        if (! empty($payload->va_numbers) && is_array($payload->va_numbers)) {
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
}
