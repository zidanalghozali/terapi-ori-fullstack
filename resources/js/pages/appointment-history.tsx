import { Head, Link, router } from '@inertiajs/react';
import {
    CheckCircle2,
    ClipboardList,
    RotateCcw,
    Search,
    UserX,
    Wallet,
    XCircle,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { useEffect, useState } from 'react';

interface Patient {
    id: number;
    name: string;
    whatsapp: string;
}

interface Payment {
    id: number;
    receipt_number: string | null;
    amount: number;
    method: string;
    status: string;
    paid_at: string | null;
}

interface Appointment {
    id: number;
    patient_id: number;
    appointment_date: string;
    appointment_time: string;
    queue_number: string | null;
    status: string;
    patient: Patient;
    payment: Payment | null;
}

interface PaginationLink {
    url: string | null;
    label: string;
    active: boolean;
}

interface PaginatedAppointments {
    data: Appointment[];
    current_page: number;
    last_page: number;
    total: number;
    links: PaginationLink[];
    from: number | null;
    to: number | null;
}

interface Statistics {
    totalVisits: number;
    completedVisits: number;
    absentVisits: number;
    cancelledVisits: number;
    totalRevenue: number;
}

interface Filters {
    search: string;
    status: string;
    start_date: string;
    end_date: string;
}

interface Props {
    appointments: PaginatedAppointments;
    statistics: Statistics;
    filters: Filters;
}

function formatDate(date: string | null) {
    if (!date) return '-';

    return new Date(`${date.slice(0, 10)}T00:00:00`).toLocaleDateString(
        'id-ID',
        {
            day: 'numeric',
            month: 'long',
            year: 'numeric',
        },
    );
}

function formatTime(time: string | null) {
    return time ? time.slice(0, 5) + ' WIB' : '-';
}

function formatCurrency(amount: number) {
    return new Intl.NumberFormat('id-ID', {
        style: 'currency',
        currency: 'IDR',
        maximumFractionDigits: 0,
    }).format(amount);
}

function statusColor(status: string) {
    switch (status) {
        case 'Selesai':
            return 'bg-green-100 text-green-700';
        case 'Dibatalkan':
        case 'Tidak Hadir':
            return 'bg-red-100 text-red-700';
        case 'Sedang Dilayani':
            return 'bg-blue-100 text-blue-700';
        default:
            return 'bg-amber-100 text-amber-700';
    }
}

function paymentColor(payment: Payment | null) {
    if (!payment) {
        return 'bg-amber-100 text-amber-700';
    }

    return payment.status === 'Lunas'
        ? 'bg-green-100 text-green-700'
        : 'bg-red-100 text-red-700';
}

function StatCard({
    title,
    value,
    description,
    icon: Icon,
    iconClass = 'bg-blue-50 text-[#173653]',
    accentClass = 'border-l-[#173653]',
}: {
    title: string;
    value: string | number;
    description: string;
    icon: LucideIcon;
    iconClass?: string;
    accentClass?: string;
}) {
    return (
        <div
            className={`rounded-2xl border border-l-4 border-slate-200 ${accentClass} bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md`}
        >
            <div className="flex items-start justify-between gap-3">
                <div>
                    <p className="text-sm font-medium text-slate-500">
                        {title}
                    </p>

                    <h3 className="mt-3 text-2xl font-bold tracking-tight text-[#173653]">
                        {value}
                    </h3>

                    <p className="mt-2 text-xs text-slate-400">{description}</p>
                </div>

                <div
                    className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${iconClass}`}
                >
                    <Icon className="size-5" />
                </div>
            </div>
        </div>
    );
}

export default function AppointmentHistory({
    appointments,
    statistics,
    filters,
}: Props) {
    const [search, setSearch] = useState(filters.search || '');
    const [status, setStatus] = useState(filters.status || 'Semua');
    const [startDate, setStartDate] = useState(filters.start_date || '');
    const [endDate, setEndDate] = useState(filters.end_date || '');

    useEffect(() => {
        setSearch(filters.search || '');
        setStatus(filters.status || 'Semua');
        setStartDate(filters.start_date || '');
        setEndDate(filters.end_date || '');
    }, [filters]);

    function applyFilters(event: React.FormEvent<HTMLFormElement>) {
        event.preventDefault();

        router.get(
            '/riwayat-kunjungan',
            {
                search,
                status,
                start_date: startDate,
                end_date: endDate,
            },
            {
                preserveState: true,
                preserveScroll: true,
                replace: true,
            },
        );
    }

    function resetFilters() {
        setSearch('');
        setStatus('Semua');
        setStartDate('');
        setEndDate('');

        router.get(
            '/riwayat-kunjungan',
            {},
            {
                preserveState: false,
                preserveScroll: true,
            },
        );
    }

    return (
        <>
            <Head title="Riwayat Kunjungan Pasien - Terapi Ori" />

            <div className="min-h-screen bg-[#F5F7FB] px-4 py-6 sm:px-8 sm:py-8">
                <div className="mx-auto max-w-7xl">
                    {/* Header */}
                    <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
                        <div>
                            <p className="text-sm font-medium text-blue-600">
                                Manajemen Pasien
                            </p>

                            <h1 className="mt-1 text-2xl font-bold text-slate-800 sm:text-3xl">
                                Riwayat Kunjungan Pasien
                            </h1>

                            <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-500">
                                Pantau seluruh riwayat pertemuan, status
                                kunjungan, dan pembayaran pasien Terapi Ori.
                            </p>
                        </div>

                        <Link
                            href="/dashboard"
                            className="rounded-xl border border-slate-200 bg-white px-5 py-3 text-sm font-semibold text-slate-700 shadow-sm transition hover:bg-slate-100"
                        >
                            ← Kembali ke Dashboard
                        </Link>
                    </div>

                    {/* Statistik */}
                    <div className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
                        <StatCard
                            title="Total Kunjungan"
                            value={statistics.totalVisits}
                            description="Seluruh jadwal pertemuan"
                            icon={ClipboardList}
                            iconClass="bg-blue-50 text-blue-700"
                            accentClass="border-l-blue-600"
                        />

                        <StatCard
                            title="Kunjungan Selesai"
                            value={statistics.completedVisits}
                            description="Pertemuan telah selesai"
                            icon={CheckCircle2}
                            iconClass="bg-emerald-50 text-emerald-700"
                            accentClass="border-l-emerald-600"
                        />

                        <StatCard
                            title="Tidak Hadir"
                            value={statistics.absentVisits}
                            description="Pasien tidak hadir"
                            icon={UserX}
                            iconClass="bg-orange-50 text-orange-700"
                            accentClass="border-l-orange-500"
                        />

                        <StatCard
                            title="Dibatalkan"
                            value={statistics.cancelledVisits}
                            description="Jadwal dibatalkan"
                            icon={XCircle}
                            iconClass="bg-red-50 text-red-700"
                            accentClass="border-l-red-500"
                        />

                        <StatCard
                            title="Total Pendapatan"
                            value={formatCurrency(statistics.totalRevenue)}
                            description="Pembayaran berstatus lunas"
                            icon={Wallet}
                            iconClass="bg-indigo-50 text-indigo-700"
                            accentClass="border-l-indigo-600"
                        />
                    </div>

                    {/* Filter */}
                    <div className="mb-6 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
                        <div className="mb-5">
                            <h2 className="text-lg font-bold text-slate-800">
                                Pencarian dan Filter
                            </h2>

                            <p className="mt-1 text-sm text-slate-500">
                                Cari kunjungan berdasarkan nama pasien, nomor
                                antrean, status, atau tanggal.
                            </p>
                        </div>

                        <form onSubmit={applyFilters}>
                            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                                <div className="lg:col-span-2">
                                    <label className="mb-2 block text-sm font-semibold text-slate-700">
                                        Nama Pasien / Nomor Antrean
                                    </label>

                                    <input
                                        type="text"
                                        value={search}
                                        onChange={(event) =>
                                            setSearch(event.target.value)
                                        }
                                        placeholder="Masukkan nama atau nomor antrean..."
                                        className="w-full rounded-lg border border-slate-300 px-4 py-3 text-sm text-slate-800 transition outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                                    />
                                </div>

                                <div>
                                    <label className="mb-2 block text-sm font-semibold text-slate-700">
                                        Status Pertemuan
                                    </label>

                                    <select
                                        value={status}
                                        onChange={(event) =>
                                            setStatus(event.target.value)
                                        }
                                        className="w-full rounded-lg border border-slate-300 bg-white px-4 py-3 text-sm text-slate-800 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                                    >
                                        <option value="Semua">
                                            Semua Status
                                        </option>
                                        <option value="Menunggu">
                                            Menunggu
                                        </option>
                                        <option value="Sedang Dilayani">
                                            Sedang Dilayani
                                        </option>
                                        <option value="Selesai">Selesai</option>
                                        <option value="Tidak Hadir">
                                            Tidak Hadir
                                        </option>
                                        <option value="Dibatalkan">
                                            Dibatalkan
                                        </option>
                                    </select>
                                </div>

                                <div>
                                    <label className="mb-2 block text-sm font-semibold text-slate-700">
                                        Dari Tanggal
                                    </label>

                                    <input
                                        type="date"
                                        value={startDate}
                                        onChange={(event) =>
                                            setStartDate(event.target.value)
                                        }
                                        className="w-full rounded-lg border border-slate-300 px-4 py-3 text-sm text-slate-800 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                                    />
                                </div>

                                <div>
                                    <label className="mb-2 block text-sm font-semibold text-slate-700">
                                        Sampai Tanggal
                                    </label>

                                    <input
                                        type="date"
                                        value={endDate}
                                        min={startDate || undefined}
                                        onChange={(event) =>
                                            setEndDate(event.target.value)
                                        }
                                        className="w-full rounded-lg border border-slate-300 px-4 py-3 text-sm text-slate-800 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                                    />
                                </div>
                            </div>

                            <div className="mt-5 flex flex-wrap gap-3">
                                <button
                                    type="submit"
                                    className="inline-flex items-center gap-2 rounded-xl bg-[#173653] px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#234D75]"
                                >
                                    <Search className="size-4" />
                                    Terapkan Filter
                                </button>

                                <button
                                    type="button"
                                    onClick={resetFilters}
                                    className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-5 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-100"
                                >
                                    <RotateCcw className="size-4" />
                                    Reset Filter
                                </button>
                            </div>
                        </form>
                    </div>

                    {/* Tabel riwayat */}
                    <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
                        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-5 py-5 sm:px-6">
                            <div>
                                <h2 className="text-lg font-bold text-slate-800">
                                    Daftar Riwayat Kunjungan
                                </h2>

                                <p className="mt-1 text-sm text-slate-500">
                                    Menampilkan {appointments.from ?? 0}–
                                    {appointments.to ?? 0} dari{' '}
                                    {appointments.total} kunjungan
                                </p>
                            </div>

                            <span className="rounded-full bg-blue-50 px-4 py-2 text-xs font-semibold text-blue-700">
                                {appointments.total} Data
                            </span>
                        </div>

                        {appointments.data.length > 0 ? (
                            <>
                                {/* Tampilan desktop */}
                                <div className="hidden overflow-x-auto lg:block">
                                    <table className="w-full min-w-[1100px] text-left">
                                        <thead className="bg-slate-50">
                                            <tr className="text-xs font-bold tracking-wider text-slate-500 uppercase">
                                                <th className="px-5 py-4">
                                                    Pasien
                                                </th>
                                                <th className="px-5 py-4">
                                                    Kunjungan
                                                </th>
                                                <th className="px-5 py-4">
                                                    Antrean
                                                </th>
                                                <th className="px-5 py-4">
                                                    Status
                                                </th>
                                                <th className="px-5 py-4">
                                                    Pembayaran
                                                </th>
                                                <th className="px-5 py-4">
                                                    Kuitansi
                                                </th>
                                                <th className="px-5 py-4">
                                                    Aksi
                                                </th>
                                            </tr>
                                        </thead>

                                        <tbody className="divide-y divide-slate-100">
                                            {appointments.data.map(
                                                (appointment) => (
                                                    <tr
                                                        key={appointment.id}
                                                        className="transition hover:bg-slate-50"
                                                    >
                                                        <td className="px-5 py-4">
                                                            <p className="font-semibold text-slate-800">
                                                                {appointment
                                                                    .patient
                                                                    ?.name ||
                                                                    'Pasien tidak ditemukan'}
                                                            </p>

                                                            <p className="mt-1 text-xs text-slate-500">
                                                                {appointment
                                                                    .patient
                                                                    ?.whatsapp ||
                                                                    '-'}
                                                            </p>
                                                        </td>

                                                        <td className="px-5 py-4">
                                                            <p className="text-sm font-medium text-slate-800">
                                                                {formatDate(
                                                                    appointment.appointment_date,
                                                                )}
                                                            </p>

                                                            <p className="mt-1 text-xs text-slate-500">
                                                                {formatTime(
                                                                    appointment.appointment_time,
                                                                )}
                                                            </p>
                                                        </td>

                                                        <td className="px-5 py-4">
                                                            <span className="rounded-lg bg-slate-100 px-3 py-1.5 text-sm font-bold text-slate-700">
                                                                {appointment.queue_number ||
                                                                    '-'}
                                                            </span>
                                                        </td>

                                                        <td className="px-5 py-4">
                                                            <span
                                                                className={`inline-block rounded-full px-3 py-1.5 text-xs font-semibold ${statusColor(appointment.status)}`}
                                                            >
                                                                {
                                                                    appointment.status
                                                                }
                                                            </span>
                                                        </td>

                                                        <td className="px-5 py-4">
                                                            {appointment.payment ? (
                                                                <>
                                                                    <p className="text-sm font-semibold text-slate-800">
                                                                        {formatCurrency(
                                                                            appointment
                                                                                .payment
                                                                                .amount,
                                                                        )}
                                                                    </p>

                                                                    <span
                                                                        className={`mt-1 inline-block rounded-full px-2.5 py-1 text-xs font-semibold ${paymentColor(appointment.payment)}`}
                                                                    >
                                                                        {
                                                                            appointment
                                                                                .payment
                                                                                .status
                                                                        }
                                                                    </span>

                                                                    <p className="mt-1 text-xs text-slate-500">
                                                                        {
                                                                            appointment
                                                                                .payment
                                                                                .method
                                                                        }
                                                                    </p>
                                                                </>
                                                            ) : (
                                                                <span
                                                                    className={`rounded-full px-3 py-1.5 text-xs font-semibold ${paymentColor(null)}`}
                                                                >
                                                                    Belum
                                                                    dibayar
                                                                </span>
                                                            )}
                                                        </td>

                                                        <td className="px-5 py-4">
                                                            {appointment.payment
                                                                ?.receipt_number ? (
                                                                <div>
                                                                    <p className="text-xs font-semibold text-slate-700">
                                                                        {
                                                                            appointment
                                                                                .payment
                                                                                .receipt_number
                                                                        }
                                                                    </p>

                                                                    {appointment
                                                                        .payment
                                                                        .status ===
                                                                        'Lunas' && (
                                                                        <a
                                                                            href={`/payments/${appointment.payment.id}/receipt`}
                                                                            target="_blank"
                                                                            rel="noreferrer"
                                                                            className="mt-2 inline-block text-xs font-semibold text-blue-700 hover:underline"
                                                                        >
                                                                            Lihat
                                                                            kuitansi
                                                                            ↗
                                                                        </a>
                                                                    )}
                                                                </div>
                                                            ) : (
                                                                <span className="text-xs text-slate-400">
                                                                    -
                                                                </span>
                                                            )}
                                                        </td>

                                                        <td className="px-5 py-4">
                                                            <Link
                                                                href={`/patients/${appointment.patient_id}`}
                                                                className="inline-block rounded-lg bg-blue-50 px-3 py-2 text-xs font-semibold text-blue-700 transition hover:bg-blue-100"
                                                            >
                                                                Detail Pasien
                                                            </Link>
                                                        </td>
                                                    </tr>
                                                ),
                                            )}
                                        </tbody>
                                    </table>
                                </div>

                                {/* Tampilan mobile */}
                                <div className="space-y-4 p-4 lg:hidden">
                                    {appointments.data.map((appointment) => (
                                        <div
                                            key={appointment.id}
                                            className="rounded-xl border border-slate-200 p-4"
                                        >
                                            <div className="flex flex-wrap items-start justify-between gap-3">
                                                <div>
                                                    <h3 className="font-bold text-slate-800">
                                                        {appointment.patient
                                                            ?.name ||
                                                            'Pasien tidak ditemukan'}
                                                    </h3>

                                                    <p className="mt-1 text-xs text-slate-500">
                                                        {appointment.patient
                                                            ?.whatsapp || '-'}
                                                    </p>
                                                </div>

                                                <span
                                                    className={`rounded-full px-3 py-1 text-xs font-semibold ${statusColor(appointment.status)}`}
                                                >
                                                    {appointment.status}
                                                </span>
                                            </div>

                                            <div className="mt-4 grid grid-cols-2 gap-4 border-t border-slate-100 pt-4">
                                                <div>
                                                    <p className="text-xs text-slate-500">
                                                        Tanggal
                                                    </p>

                                                    <p className="mt-1 text-sm font-semibold text-slate-800">
                                                        {formatDate(
                                                            appointment.appointment_date,
                                                        )}
                                                    </p>
                                                </div>

                                                <div>
                                                    <p className="text-xs text-slate-500">
                                                        Jam
                                                    </p>

                                                    <p className="mt-1 text-sm font-semibold text-slate-800">
                                                        {formatTime(
                                                            appointment.appointment_time,
                                                        )}
                                                    </p>
                                                </div>

                                                <div>
                                                    <p className="text-xs text-slate-500">
                                                        Nomor Antrean
                                                    </p>

                                                    <p className="mt-1 text-sm font-semibold text-slate-800">
                                                        {appointment.queue_number ||
                                                            '-'}
                                                    </p>
                                                </div>

                                                <div>
                                                    <p className="text-xs text-slate-500">
                                                        Pembayaran
                                                    </p>

                                                    <p className="mt-1 text-sm font-semibold text-slate-800">
                                                        {appointment.payment
                                                            ? formatCurrency(
                                                                  appointment
                                                                      .payment
                                                                      .amount,
                                                              )
                                                            : 'Belum dibayar'}
                                                    </p>

                                                    {appointment.payment && (
                                                        <span
                                                            className={`mt-1 inline-block rounded-full px-2 py-1 text-xs font-semibold ${paymentColor(appointment.payment)}`}
                                                        >
                                                            {
                                                                appointment
                                                                    .payment
                                                                    .status
                                                            }
                                                        </span>
                                                    )}
                                                </div>
                                            </div>

                                            <div className="mt-4 border-t border-slate-100 pt-4">
                                                {appointment.payment
                                                    ?.receipt_number && (
                                                    <p className="mb-3 text-xs text-slate-600">
                                                        Kuitansi:{' '}
                                                        <span className="font-semibold">
                                                            {
                                                                appointment
                                                                    .payment
                                                                    .receipt_number
                                                            }
                                                        </span>
                                                    </p>
                                                )}

                                                <div className="flex flex-wrap gap-2">
                                                    <Link
                                                        href={`/patients/${appointment.patient_id}`}
                                                        className="rounded-lg bg-blue-50 px-4 py-2 text-xs font-semibold text-blue-700 hover:bg-blue-100"
                                                    >
                                                        Detail Pasien
                                                    </Link>

                                                    {appointment.payment
                                                        ?.status ===
                                                        'Lunas' && (
                                                        <a
                                                            href={`/payments/${appointment.payment.id}/receipt`}
                                                            target="_blank"
                                                            rel="noreferrer"
                                                            className="rounded-lg bg-green-50 px-4 py-2 text-xs font-semibold text-green-700 hover:bg-green-100"
                                                        >
                                                            Cetak Kuitansi
                                                        </a>
                                                    )}
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </>
                        ) : (
                            <div className="px-5 py-16 text-center">
                                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-100 text-slate-400">
                                    <ClipboardList className="size-7" />
                                </div>

                                <h3 className="mt-4 text-lg font-bold text-[#173653]">
                                    Riwayat Tidak Ditemukan
                                </h3>

                                <p className="mt-2 text-sm text-slate-500">
                                    Belum ada kunjungan yang sesuai dengan
                                    pencarian atau filter yang dipilih.
                                </p>

                                <button
                                    type="button"
                                    onClick={resetFilters}
                                    className="mt-5 inline-flex items-center gap-2 rounded-xl bg-[#173653] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#234D75]"
                                >
                                    <RotateCcw className="size-4" />
                                    Reset Pencarian
                                </button>
                            </div>
                        )}

                        {/* Pagination */}
                        {appointments.last_page > 1 && (
                            <div className="flex flex-wrap items-center justify-between gap-4 border-t border-slate-100 px-5 py-5 sm:px-6">
                                <p className="text-xs text-slate-500">
                                    Halaman {appointments.current_page} dari{' '}
                                    {appointments.last_page}
                                </p>

                                <div className="flex flex-wrap gap-2">
                                    {appointments.links.map((link, index) => (
                                        <button
                                            key={index}
                                            type="button"
                                            disabled={!link.url}
                                            onClick={() => {
                                                if (link.url) {
                                                    router.visit(link.url, {
                                                        preserveScroll: true,
                                                        preserveState: true,
                                                    });
                                                }
                                            }}
                                            className={`min-w-9 rounded-lg border px-3 py-2 text-sm font-medium transition ${
                                                link.active
                                                    ? 'border-[#1E3A5F] bg-[#1E3A5F] text-white'
                                                    : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-100'
                                            } disabled:cursor-not-allowed disabled:opacity-40`}
                                            dangerouslySetInnerHTML={{
                                                __html: link.label,
                                            }}
                                        />
                                    ))}
                                </div>
                            </div>
                        )}
                    </div>

                    <div className="mt-6 text-center text-xs text-slate-400">
                        © {new Date().getFullYear()} Terapi Ori. Sistem
                        Informasi Pendaftaran dan Manajemen Pasien.
                    </div>
                </div>
            </div>
        </>
    );
}
