import { Head, Link } from '@inertiajs/react';

interface Patient {
    id: number;
    name: string;
    whatsapp: string;
}

interface Appointment {
    id: number;
    appointment_date: string;
    appointment_time: string;
    queue_number: string | null;
    patient: Patient;
}

interface Payment {
    id: number;
    receipt_number: string;
    amount: number;
    method: string;
    status: string;
    paid_at: string;
    appointment: Appointment;
}

interface Props {
    payment: Payment;
    isAdmin: boolean;
}

export default function Receipt({ payment, isAdmin }: Props) {
    const formatDate = (date: string | null) => {
        if (!date) return '-';

        const dateOnly = date.includes('T')
            ? date.split('T')[0]
            : date.split(' ')[0];

        const parts = dateOnly.split('-');

        if (parts.length !== 3) return '-';

        const [year, month, day] = parts.map(Number);
        const parsedDate = new Date(year, month - 1, day);

        if (Number.isNaN(parsedDate.getTime())) return '-';

        return parsedDate.toLocaleDateString('id-ID', {
            day: '2-digit',
            month: 'long',
            year: 'numeric',
        });
    };

    const formatCurrency = (amount: number) => {
        return new Intl.NumberFormat('id-ID', {
            style: 'currency',
            currency: 'IDR',
            maximumFractionDigits: 0,
        }).format(amount);
    };

    return (
        <>
            <Head title="Kuitansi Pembayaran" />

            <div className="min-h-screen bg-gray-100 px-4 py-10 text-gray-900">
                <div className="mx-auto max-w-2xl">
                    <div className="mb-5 flex justify-between print:hidden">
                        <Link
                            href={isAdmin ? '/dashboard' : '/dashboard-pasien'}
                            className="rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm font-medium hover:bg-gray-50"
                        >
                            Kembali
                        </Link>

                        <button
                            onClick={() => window.print()}
                            className="rounded-lg bg-blue-700 px-5 py-2 text-sm font-semibold text-white hover:bg-blue-800"
                        >
                            Cetak Kuitansi
                        </button>
                    </div>

                    <div className="rounded-xl border border-gray-200 bg-white p-8 shadow-sm print:border-0 print:shadow-none">
                        <div className="border-b-2 border-gray-800 pb-5 text-center">
                            <h1 className="text-3xl font-bold tracking-wide">
                                TERAPI ORI
                            </h1>

                            <p className="mt-2 text-sm text-gray-600">
                                Bukti Pembayaran Layanan Terapi
                            </p>

                            <h2 className="mt-5 text-xl font-bold tracking-widest uppercase">
                                KUITANSI
                            </h2>
                        </div>

                        <div className="mt-6 space-y-4 text-sm">
                            <div className="flex justify-between gap-4">
                                <span className="text-gray-500">
                                    Nomor Kuitansi
                                </span>
                                <span className="font-bold">
                                    {payment.receipt_number}
                                </span>
                            </div>

                            <div className="flex justify-between gap-4">
                                <span className="text-gray-500">
                                    Tanggal Pembayaran
                                </span>
                                <span className="font-medium">
                                    {formatDate(payment.paid_at)}
                                </span>
                            </div>

                            <div className="flex justify-between gap-4">
                                <span className="text-gray-500">
                                    Nama Pasien
                                </span>
                                <span className="font-semibold">
                                    {payment.appointment.patient.name}
                                </span>
                            </div>

                            <div className="flex justify-between gap-4">
                                <span className="text-gray-500">
                                    Nomor Antrean
                                </span>
                                <span className="font-medium">
                                    {payment.appointment.queue_number ?? '-'}
                                </span>
                            </div>

                            <div className="flex justify-between gap-4">
                                <span className="text-gray-500">
                                    Tanggal Pertemuan
                                </span>
                                <span className="font-medium">
                                    {formatDate(
                                        payment.appointment.appointment_date,
                                    )}
                                </span>
                            </div>

                            <div className="flex justify-between gap-4">
                                <span className="text-gray-500">
                                    Jam Pertemuan
                                </span>
                                <span className="font-medium">
                                    {payment.appointment.appointment_time?.slice(
                                        0,
                                        5,
                                    ) ?? '-'}
                                </span>
                            </div>

                            <div className="flex justify-between gap-4">
                                <span className="text-gray-500">
                                    Metode Pembayaran
                                </span>
                                <span className="font-medium">
                                    {payment.method}
                                </span>
                            </div>
                        </div>

                        <div className="mt-8 rounded-lg border border-gray-300 p-5">
                            <p className="text-sm text-gray-500">
                                Total Pembayaran
                            </p>

                            <p className="mt-2 text-3xl font-bold">
                                {formatCurrency(payment.amount)}
                            </p>

                            <div className="mt-4 border-t border-gray-200 pt-3">
                                <span className="inline-block rounded-full bg-green-100 px-4 py-1 text-sm font-bold text-green-700">
                                    {payment.status}
                                </span>
                            </div>
                        </div>

                        <div className="mt-10 text-center text-sm text-gray-600">
                            <p className="font-semibold text-gray-800">
                                Terima kasih atas kepercayaan Anda.
                            </p>

                            <p className="mt-1">
                                Simpan kuitansi ini sebagai bukti pembayaran.
                            </p>
                        </div>

                        <div className="mt-12 border-t border-dashed border-gray-300 pt-4 text-center text-xs text-gray-400">
                            TERAPI ORI — Bukti Pembayaran Resmi
                        </div>
                    </div>
                </div>
            </div>

            <style>{`
                @media print {
                    @page {
                        size: A4;
                        margin: 15mm;
                    }

                    body {
                        background: white !important;
                    }
                }
            `}</style>
        </>
    );
}
