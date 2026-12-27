import { Head, router } from '@inertiajs/react';
import { useState } from 'react';

type Payment = {
    id: number;
    receipt_number: string | null;
    amount: number;
    method: string;
    status: string;
    paid_at: string | null;
    appointment: {
        appointment_date: string;
        appointment_time: string;
        queue_number: string | null;
        patient: {
            name: string;
            whatsapp: string;
        } | null;
    } | null;
};

type Props = {
    payments: Payment[];
    totalRevenue: number;
    totalTransactions: number;
    methodTotals: Record<string, number>;
    filters: {
        start_date: string | null;
        end_date: string | null;
    };
};

export default function FinanceReport({
    payments,
    totalRevenue,
    totalTransactions,
    methodTotals,
    filters,
}: Props) {
    const [startDate, setStartDate] = useState(filters.start_date ?? '');
    const [endDate, setEndDate] = useState(filters.end_date ?? '');

    const formatRupiah = (value: number) =>
        new Intl.NumberFormat('id-ID', {
            style: 'currency',
            currency: 'IDR',
            maximumFractionDigits: 0,
        }).format(value);

    const formatDate = (value: string | null) => {
        if (!value) return '-';

        const [year, month, day] = value.slice(0, 10).split('-');
        return `${day}-${month}-${year}`;
    };

    const handleFilter = () => {
        router.get(
            '/laporan-keuangan',
            {
                start_date: startDate || undefined,
                end_date: endDate || undefined,
            },
            {
                preserveState: true,
                replace: true,
            },
        );
    };

    const handleReset = () => {
        setStartDate('');
        setEndDate('');
        router.get('/laporan-keuangan');
    };

    const navyButton: React.CSSProperties = {
        backgroundColor: '#1E3A5F',
        color: '#FFFFFF',
        border: '1px solid #1E3A5F',
        borderRadius: '9px',
        padding: '12px 20px',
        fontSize: '14px',
        fontWeight: 700,
        cursor: 'pointer',
        boxShadow: '0 2px 5px rgba(30, 58, 95, 0.15)',
    };

    const grayButton: React.CSSProperties = {
        backgroundColor: '#E2E8F0',
        color: '#1E293B',
        border: '1px solid #CBD5E1',
        borderRadius: '9px',
        padding: '12px 20px',
        fontSize: '14px',
        fontWeight: 700,
        cursor: 'pointer',
    };

    return (
        <>
            <Head title="Laporan Keuangan Terapi Ori" />

            <div className="min-h-screen bg-slate-100 px-4 py-8 text-slate-900 sm:px-6 lg:px-8">
                <div className="mx-auto max-w-7xl">
                    {/* HEADER */}
                    <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between print:hidden">
                        <div>
                            <p className="text-sm font-bold tracking-wider text-emerald-700 uppercase">
                                Terapi Ori
                            </p>

                            <h1 className="mt-1 text-3xl font-bold">
                                Laporan Keuangan
                            </h1>

                            <p className="mt-2 text-sm text-slate-600">
                                Rekap pembayaran dan pendapatan pasien Terapi
                                Ori.
                            </p>
                        </div>

                        <div className="flex flex-wrap gap-2">
                            <button
                                type="button"
                                onClick={() => router.visit('/dashboard')}
                                style={grayButton}
                            >
                                Kembali
                            </button>

                            <button
                                type="button"
                                onClick={() => window.print()}
                                style={navyButton}
                            >
                                Cetak / Simpan PDF
                            </button>
                        </div>
                    </div>

                    {/* HEADER CETAK */}
                    <div className="mb-6 hidden text-center print:block">
                        <h1 className="text-2xl font-bold">TERAPI ORI</h1>
                        <p>Laporan Keuangan</p>
                        <p className="mt-1 text-sm">
                            Periode:{' '}
                            {startDate
                                ? formatDate(startDate)
                                : 'Semua tanggal'}{' '}
                            - {endDate ? formatDate(endDate) : 'Semua tanggal'}
                        </p>
                        <p className="mt-2 text-sm">
                            Tanggal cetak:{' '}
                            {new Date().toLocaleString('id-ID', {
                                dateStyle: 'long',
                                timeStyle: 'short',
                            })}{' '}
                            WIB
                        </p>
                    </div>

                    {/* FILTER PERIODE */}
                    <div className="mb-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm print:hidden">
                        <h2 className="mb-4 text-lg font-bold text-slate-900">
                            Filter Periode Laporan
                        </h2>

                        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                            <div>
                                <label className="mb-2 block text-sm font-bold text-slate-700">
                                    Tanggal Mulai
                                </label>

                                <input
                                    type="date"
                                    value={startDate}
                                    onChange={(e) =>
                                        setStartDate(e.target.value)
                                    }
                                    className="w-full rounded-lg border border-slate-300 bg-white px-4 py-3 text-sm text-slate-900 focus:border-blue-800 focus:ring-2 focus:ring-blue-100 focus:outline-none"
                                />
                            </div>

                            <div>
                                <label className="mb-2 block text-sm font-bold text-slate-700">
                                    Tanggal Akhir
                                </label>

                                <input
                                    type="date"
                                    min={startDate || undefined}
                                    value={endDate}
                                    onChange={(e) => setEndDate(e.target.value)}
                                    className="w-full rounded-lg border border-slate-300 bg-white px-4 py-3 text-sm text-slate-900 focus:border-blue-800 focus:ring-2 focus:ring-blue-100 focus:outline-none"
                                />
                            </div>

                            <div className="flex items-end gap-2">
                                <button
                                    type="button"
                                    onClick={handleFilter}
                                    style={{
                                        ...navyButton,
                                        flex: 1,
                                        padding: '13px 16px',
                                    }}
                                >
                                    Terapkan
                                </button>

                                <button
                                    type="button"
                                    onClick={handleReset}
                                    style={{
                                        ...grayButton,
                                        padding: '13px 16px',
                                    }}
                                >
                                    Reset
                                </button>
                            </div>
                        </div>
                    </div>

                    {/* RINGKASAN PENDAPATAN */}
                    <div className="mb-6 grid gap-4 sm:grid-cols-2">
                        <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-6">
                            <p className="text-sm font-bold text-emerald-800">
                                Total Pendapatan
                            </p>

                            <p className="mt-2 text-3xl font-bold text-emerald-950">
                                {formatRupiah(totalRevenue)}
                            </p>

                            <p className="mt-1 text-sm text-emerald-800">
                                Total pembayaran berhasil.
                            </p>
                        </div>

                        <div className="rounded-2xl border border-blue-200 bg-blue-50 p-6">
                            <p className="text-sm font-bold text-blue-800">
                                Total Transaksi
                            </p>

                            <p className="mt-2 text-3xl font-bold text-blue-950">
                                {totalTransactions}
                            </p>

                            <p className="mt-1 text-sm text-blue-800">
                                Jumlah pembayaran lunas.
                            </p>
                        </div>
                    </div>

                    {/* METODE PEMBAYARAN */}
                    <div className="mb-6 grid gap-4 sm:grid-cols-3">
                        {Object.entries(methodTotals).map(([method, total]) => (
                            <div
                                key={method}
                                className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
                            >
                                <p className="text-sm font-bold text-slate-600">
                                    {method}
                                </p>

                                <p className="mt-2 text-xl font-bold text-slate-900">
                                    {formatRupiah(total)}
                                </p>
                            </div>
                        ))}
                    </div>

                    {/* RIWAYAT PEMBAYARAN */}
                    <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
                        <div className="border-b border-slate-200 px-6 py-5">
                            <h2 className="text-lg font-bold text-slate-900">
                                Riwayat Pembayaran
                            </h2>

                            <p className="mt-1 text-sm text-slate-600">
                                Daftar transaksi pembayaran pasien yang
                                berhasil.
                            </p>
                        </div>

                        <div className="overflow-x-auto">
                            <table className="w-full min-w-[1150px] text-left text-sm">
                                <thead className="bg-slate-100 text-xs text-slate-700 uppercase">
                                    <tr>
                                        <th className="px-5 py-4">No.</th>
                                        <th className="px-5 py-4">
                                            Tanggal Bayar
                                        </th>
                                        <th className="px-5 py-4">
                                            Nama Pasien
                                        </th>
                                        <th className="px-5 py-4">
                                            Nomor Antrean
                                        </th>
                                        <th className="px-5 py-4">
                                            Tanggal Pertemuan
                                        </th>
                                        <th className="px-5 py-4">
                                            Nomor Kuitansi
                                        </th>
                                        <th className="px-5 py-4">Metode</th>
                                        <th className="px-5 py-4">Nominal</th>
                                        <th className="px-5 py-4">Status</th>
                                        <th className="px-5 py-4 print:hidden">
                                            Kuitansi
                                        </th>
                                    </tr>
                                </thead>

                                <tbody className="divide-y divide-slate-200">
                                    {payments.length > 0 ? (
                                        payments.map((payment, index) => (
                                            <tr
                                                key={payment.id}
                                                className="hover:bg-slate-50"
                                            >
                                                <td className="px-5 py-4">
                                                    {index + 1}
                                                </td>

                                                <td className="px-5 py-4">
                                                    {formatDate(
                                                        payment.paid_at,
                                                    )}
                                                </td>

                                                <td className="px-5 py-4 font-semibold">
                                                    {payment.appointment
                                                        ?.patient?.name ?? '-'}
                                                </td>

                                                <td className="px-5 py-4 font-bold text-blue-700">
                                                    {payment.appointment
                                                        ?.queue_number ?? '-'}
                                                </td>

                                                <td className="px-5 py-4">
                                                    {formatDate(
                                                        payment.appointment
                                                            ?.appointment_date ??
                                                            null,
                                                    )}
                                                </td>

                                                <td className="px-5 py-4 font-bold text-emerald-700">
                                                    {payment.receipt_number ??
                                                        '-'}
                                                </td>

                                                <td className="px-5 py-4">
                                                    {payment.method}
                                                </td>

                                                <td className="px-5 py-4 font-semibold">
                                                    {formatRupiah(
                                                        payment.amount,
                                                    )}
                                                </td>

                                                <td className="px-5 py-4">
                                                    <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-bold text-emerald-800">
                                                        {payment.status}
                                                    </span>
                                                </td>

                                                <td className="px-5 py-4 print:hidden">
                                                    <a
                                                        href={`/payments/${payment.id}/receipt`}
                                                        target="_blank"
                                                        rel="noreferrer"
                                                        className="font-bold text-blue-700 hover:underline"
                                                    >
                                                        Lihat Kuitansi
                                                    </a>
                                                </td>
                                            </tr>
                                        ))
                                    ) : (
                                        <tr>
                                            <td
                                                colSpan={10}
                                                className="px-5 py-12 text-center text-slate-500"
                                            >
                                                Belum ada transaksi pembayaran
                                                pada periode ini.
                                            </td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        </div>

                        <div className="border-t border-slate-200 px-6 py-4 text-sm text-slate-600">
                            Menampilkan {totalTransactions} transaksi
                            pembayaran.
                        </div>
                    </div>
                </div>
            </div>

            {/* PENGATURAN CETAK */}
            <style>{`
                @media print {
                    @page {
                        size: landscape;
                        margin: 15mm;
                    }

                    body {
                        background: white !important;
                        color: black !important;
                        font-size: 11px;
                    }

                    .min-h-screen {
                        min-height: auto !important;
                        padding: 0 !important;
                        background: white !important;
                    }

                    .mx-auto {
                        max-width: 100% !important;
                    }

                    .overflow-hidden,
                    .overflow-x-auto {
                        overflow: visible !important;
                    }

                    table {
                        width: 100% !important;
                        border-collapse: collapse !important;
                    }

                    thead {
                        display: table-header-group;
                    }

                    tr {
                        break-inside: avoid;
                    }

                    th,
                    td {
                        padding: 8px 10px !important;
                        border-bottom: 1px solid #cbd5e1 !important;
                    }

                    .shadow-sm {
                        box-shadow: none !important;
                    }

                    a {
                        color: black !important;
                        text-decoration: none !important;
                    }
                }
            `}</style>
        </>
    );
}
