import { Head, router } from '@inertiajs/react';
import { useState } from 'react';

type Patient = {
    id: number;
    name: string;
    whatsapp: string;
    queue_number: string | null;
    appointment_date: string;
    appointment_time: string;
    status: string;
};

type Props = {
    patients: Patient[];
    filters: {
        start_date: string | null;
        end_date: string | null;
    };
    totalPatients: number;
};

export default function ReportIndex({
    patients,
    filters,
    totalPatients,
}: Props) {
    const [startDate, setStartDate] = useState(filters.start_date ?? '');
    const [endDate, setEndDate] = useState(filters.end_date ?? '');

    const handleFilter = () => {
        router.get(
            '/laporan',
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
        router.get('/laporan');
    };

    const formatDate = (date: string) => {
        if (!date) return '-';

        const dateOnly = String(date).slice(0, 10);
        const parts = dateOnly.split('-');

        if (parts.length !== 3) return '-';

        const [year, month, day] = parts;

        if (!year || !month || !day) return '-';

        return `${day}-${month}-${year}`;
    };

    return (
        <>
            <Head title="Laporan Pendaftaran Pasien" />

            <div className="min-h-screen bg-slate-100 px-4 py-8 text-slate-900 sm:px-6 lg:px-8">
                <div className="mx-auto max-w-7xl">
                    {/* Header */}
                    <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between print:hidden">
                        <div>
                            <p className="text-sm font-bold tracking-wider text-[#1E3A5F] uppercase">
                                Terapi Ori
                            </p>

                            <h1 className="mt-1 text-3xl font-bold text-slate-900">
                                Laporan Pendaftaran
                            </h1>

                            <p className="mt-2 text-sm text-slate-600">
                                Rekap data pendaftaran pasien Terapi Ori.
                            </p>
                        </div>

                        <div className="flex flex-wrap gap-2">
                            <button
                                type="button"
                                onClick={() => router.visit('/dashboard')}
                                className="rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-[#1E3A5F] shadow-sm transition hover:border-[#1E3A5F] hover:bg-slate-100"
                            >
                                Kembali
                            </button>

                            <button
                                type="button"
                                onClick={() => window.print()}
                                className="rounded-lg bg-[#1E3A5F] px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#294D78]"
                            >
                                Cetak / Simpan PDF
                            </button>
                        </div>
                    </div>

                    {/* Print Header */}
                    <div className="mb-6 hidden text-center print:block">
                        <h1 className="text-2xl font-bold text-black">
                            TERAPI ORI
                        </h1>

                        <p className="mt-1 text-sm text-black">
                            Laporan Pendaftaran Pasien
                        </p>

                        <p className="mt-1 text-sm text-black">
                            Periode:{' '}
                            {startDate
                                ? formatDate(startDate)
                                : 'Semua tanggal'}
                            {' - '}
                            {endDate ? formatDate(endDate) : 'Semua tanggal'}
                        </p>
                    </div>

                    {/* Filter */}
                    <div className="mb-6 rounded-2xl border border-slate-200 bg-white p-6 text-slate-900 shadow-sm print:hidden">
                        <h2 className="mb-4 text-lg font-bold text-slate-900">
                            Filter Periode Laporan
                        </h2>

                        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                            <div>
                                <label className="mb-2 block text-sm font-semibold text-slate-700">
                                    Tanggal Mulai
                                </label>

                                <input
                                    type="date"
                                    value={startDate}
                                    onChange={(e) =>
                                        setStartDate(e.target.value)
                                    }
                                    className="w-full rounded-lg border border-slate-300 bg-white px-4 py-3 text-sm text-slate-900 transition outline-none focus:border-[#1E3A5F] focus:ring-2 focus:ring-[#1E3A5F]/15"
                                />
                            </div>

                            <div>
                                <label className="mb-2 block text-sm font-semibold text-slate-700">
                                    Tanggal Akhir
                                </label>

                                <input
                                    type="date"
                                    value={endDate}
                                    min={startDate || undefined}
                                    onChange={(e) => setEndDate(e.target.value)}
                                    className="w-full rounded-lg border border-slate-300 bg-white px-4 py-3 text-sm text-slate-900 transition outline-none focus:border-[#1E3A5F] focus:ring-2 focus:ring-[#1E3A5F]/15"
                                />
                            </div>

                            <div className="flex items-end gap-2">
                                <button
                                    type="button"
                                    onClick={handleFilter}
                                    className="flex-1 rounded-lg bg-[#1E3A5F] px-4 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-[#294D78]"
                                >
                                    Terapkan
                                </button>

                                <button
                                    type="button"
                                    onClick={handleReset}
                                    className="rounded-lg border border-slate-300 bg-white px-4 py-3 text-sm font-semibold text-[#1E3A5F] shadow-sm transition hover:border-[#1E3A5F] hover:bg-slate-100"
                                >
                                    Reset
                                </button>
                            </div>
                        </div>
                    </div>

                    {/* Total Pasien */}
                    <div className="mb-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                        <p className="text-sm font-semibold text-[#1E3A5F]">
                            Total Kunjungan
                        </p>

                        <p className="mt-2 text-3xl font-bold text-slate-900">
                            {totalPatients}
                        </p>

                        <p className="mt-1 text-sm text-slate-600">
                            Jumlah seluruh kunjungan sesuai periode yang
                            dipilih.
                        </p>
                    </div>

                    {/* Table */}
                    <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
                        <div className="border-b border-slate-200 px-6 py-5">
                            <h2 className="text-lg font-bold text-slate-900">
                                Data Pendaftaran Pasien
                            </h2>

                            <p className="mt-1 text-sm text-slate-600">
                                Daftar seluruh pasien berdasarkan filter yang
                                dipilih.
                            </p>
                        </div>

                        <div className="overflow-x-auto">
                            <table className="w-full min-w-[850px] text-left text-sm text-slate-800">
                                <thead className="bg-slate-100 text-xs text-slate-700 uppercase">
                                    <tr>
                                        <th className="px-5 py-4">No.</th>
                                        <th className="px-5 py-4">
                                            Nomor Antrean
                                        </th>
                                        <th className="px-5 py-4">
                                            Nama Pasien
                                        </th>
                                        <th className="px-5 py-4">WhatsApp</th>
                                        <th className="px-5 py-4">Tanggal</th>
                                        <th className="px-5 py-4">Jam</th>
                                        <th className="px-5 py-4">Status</th>
                                    </tr>
                                </thead>

                                <tbody className="divide-y divide-slate-200 bg-white">
                                    {patients.length > 0 ? (
                                        patients.map((patient, index) => (
                                            <tr
                                                key={patient.id}
                                                className="bg-white text-slate-800 transition hover:bg-slate-50"
                                            >
                                                <td className="px-5 py-4 text-slate-700">
                                                    {index + 1}
                                                </td>

                                                <td className="px-5 py-4 font-bold text-[#1E3A5F]">
                                                    {patient.queue_number ??
                                                        '-'}
                                                </td>

                                                <td className="px-5 py-4 font-semibold text-slate-900">
                                                    {patient.name}
                                                </td>

                                                <td className="px-5 py-4 text-slate-700">
                                                    {patient.whatsapp}
                                                </td>

                                                <td className="px-5 py-4 text-slate-700">
                                                    {formatDate(
                                                        patient.appointment_date,
                                                    )}
                                                </td>

                                                <td className="px-5 py-4 text-slate-700">
                                                    {patient.appointment_time?.slice(
                                                        0,
                                                        5,
                                                    ) ?? '-'}
                                                </td>

                                                <td className="px-5 py-4">
                                                    <span className="inline-flex rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-700">
                                                        {patient.status}
                                                    </span>
                                                </td>
                                            </tr>
                                        ))
                                    ) : (
                                        <tr>
                                            <td
                                                colSpan={7}
                                                className="bg-white px-5 py-12 text-center text-slate-600"
                                            >
                                                Belum ada data pendaftaran
                                                pasien pada periode ini.
                                            </td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        </div>

                        <div className="border-t border-slate-200 bg-white px-6 py-4 text-sm text-slate-600">
                            Menampilkan {totalPatients} data kunjungan.
                        </div>
                    </div>

                    {/* Print Footer */}
                    <div className="print-footer mt-4 hidden text-right text-sm text-black print:block">
                        <p>
                            Dicetak pada:{' '}
                            {new Date().toLocaleDateString('id-ID')}
                        </p>
                        <p className="mt-2 font-bold">Admin Terapi Ori</p>
                    </div>
                </div>
            </div>

            <style>{`
                @media print {
                    @page {
                        size: landscape;
                        margin: 15mm;
                    }

                    body {
                        background: white !important;
                        color: black !important;
                    }

                    body * {
                        visibility: visible;
                    }

                    .min-h-screen {
                        min-height: auto !important;
                    }

                    table {
                        width: 100% !important;
                    }

                    tr {
                        break-inside: avoid;
                        page-break-inside: avoid;
                    }

                    .print-footer {
                        margin-top: 4px !important;
                        padding-top: 0 !important;
                        break-inside: avoid;
                        page-break-inside: avoid;
                    }

                    .print-footer p {
                        margin-top: 2px !important;
                    }
                }
            `}</style>
        </>
    );
}
