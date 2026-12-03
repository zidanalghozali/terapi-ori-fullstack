<?php

namespace App\Http\Controllers;

use App\Models\Appointment;
use App\Models\Payment;
use App\Services\MidtransService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Throwable;

class PaymentController extends Controller
{
    // Mencatat pembayaran setelah pertemuan selesai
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
        ]);

        $payment = DB::transaction(function () use (
            $appointment,
            $validated
        ) {
            $lockedAppointment = Appointment::whereKey($appointment->id)
                ->lockForUpdate()
                ->firstOrFail();

            if ($lockedAppointment->status !== 'Selesai') {
                throw ValidationException::withMessages([
                    'method' => 'Pembayaran hanya dapat dicatat setelah pertemuan selesai.',
                ]);
            }

            if ($lockedAppointment->payment()->exists()) {
                throw ValidationException::withMessages([
                    'method' => 'Pembayaran untuk pertemuan ini sudah tercatat.',
                ]);
            }

            $isQris = $validated['method'] === 'QRIS';

            $payment = Payment::create([
                'appointment_id' => $lockedAppointment->id,
                'amount' => 100000,
                'method' => $validated['method'],
                'status' => $isQris ? 'Belum Dibayar' : 'Lunas',
                'paid_at' => $isQris ? null : now(),
            ]);

            if (!$isQris) {
                $receiptNumber = 'ORI-' . now()->format('Ymd')
                    . '-' . str_pad($payment->id, 6, '0', STR_PAD_LEFT);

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

            return $payment;
        });

        // Tunai dan Transfer Bank tetap menggunakan alur sebelumnya
        if ($validated['method'] !== 'QRIS') {
            return redirect()->back()->with(
                'success',
                'Pembayaran berhasil dicatat. Nomor kuitansi: ' .
                $payment->receipt_number
            );
        }

        // Membuat transaksi QRIS melalui Midtrans
        try {
            $response = $midtransService->createQris([
                'payment_type' => 'qris',
                'transaction_details' => [
                    'order_id' => $payment->midtrans_order_id,
                    'gross_amount' => $payment->amount,
                ],
                'item_details' => [
                    [
                        'id' => 'TERAPI-ORI',
                        'price' => $payment->amount,
                        'quantity' => 1,
                        'name' => 'Layanan Terapi Ori',
                    ],
                ],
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

            $payment->update([
                'midtrans_transaction_id' => $response->transaction_id,
                'midtrans_transaction_status' =>
                    $response->transaction_status ?? 'pending',
                'qr_code_url' => $qrAction->url,
                'qr_string' => $response->qr_string ?? null,
            ]);
        } catch (Throwable $exception) {
            report($exception);

            // Hapus catatan pembayaran jika transaksi gagal dibuat
            if (!$payment->fresh()?->midtrans_transaction_id) {
                $payment->delete();
            }

            return redirect()->back()->withErrors([
                'method' => 'Transaksi QRIS gagal dibuat. Silakan coba kembali.',
            ]);
        }

        return redirect()->back()->with(
            'success',
            'Transaksi QRIS berhasil dibuat. Silakan lanjutkan pembayaran melalui QR Code.'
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
            $payment->method !== 'QRIS' ||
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

        DB::transaction(function () use (
            $orderId,
            $transactionStatus,
            $transactionId
        ) {
            $payment = Payment::where('midtrans_order_id', $orderId)
                ->lockForUpdate()
                ->firstOrFail();

            $payment->midtrans_transaction_status =
                is_string($transactionStatus)
                    ? $transactionStatus
                    : null;

            if (is_string($transactionId)) {
                $payment->midtrans_transaction_id = $transactionId;
            }

            if (
                $transactionStatus === 'settlement' &&
                $payment->status !== 'Lunas'
            ) {
                $payment->status = 'Lunas';
                $payment->paid_at = now();

                $payment->receipt_number ??= 'ORI-' .
                    now()->format('Ymd') . '-' .
                    str_pad($payment->id, 6, '0', STR_PAD_LEFT);
            }

            $payment->save();
        });

        return response()->json([
            'message' => 'Notifikasi berhasil diproses.',
        ]);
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
}
