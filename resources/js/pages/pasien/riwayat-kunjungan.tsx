import { Head, Link } from '@inertiajs/react';
import { useMemo, useState } from 'react';
import {
    CalendarDays,
    Search,
    History,
    CheckCircle2,
    Clock3,
    CreditCard,
    ReceiptText,
    CalendarPlus,
    ArrowLeft,
} from 'lucide-react';

interface Patient {
    name: string;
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
    appointment_date: string;
    appointment_time: string;
    queue_number: string | null;
    status: string;
    payment: Payment | null;
}

interface Props {
    patient: Patient;
    appointments: Appointment[];
}

function getDateOnly(date: string) {
    return date.includes('T') ? date.split('T')[0] : date.split(' ')[0];
}

function parseDate(date: string) {
    const [year, month, day] = getDateOnly(date).split('-').map(Number);

    if (!year || !month || !day) return null;

    const parsed = new Date(year, month - 1, day);

    return Number.isNaN(parsed.getTime()) ? null : parsed;
}

function formatDate(date: string) {
    const parsed = parseDate(date);

    if (!parsed) return '-';

    return parsed.toLocaleDateString('id-ID', {
        weekday: 'long',
        day: 'numeric',
        month: 'long',
        year: 'numeric',
    });
}

function formatCurrency(amount: number) {
    return new Intl.NumberFormat('id-ID', {
        style: 'currency',
        currency: 'IDR',
        maximumFractionDigits: 0,
    }).format(amount);
}

function statusStyle(status: string) {
    switch (status) {
        case 'Menunggu':
            return 'bg-amber-50 text-amber-700 ring-amber-200';
        case 'Sedang Dilayani':
            return 'bg-blue-50 text-blue-700 ring-blue-200';
        case 'Selesai':
            return 'bg-emerald-50 text-emerald-700 ring-emerald-200';
        case 'Tidak Hadir':
            return 'bg-slate-100 text-slate-600 ring-slate-200';
        case 'Dibatalkan':
            return 'bg-red-50 text-red-700 ring-red-200';
        default:
            return 'bg-slate-100 text-slate-600 ring-slate-200';
    }
}

export default function PatientVisitHistory({
    patient,
    appointments,
}: Props) {
    const [selectedStatus, setSelectedStatus] = useState('Semua');
    const [search, setSearch] = useState('');

    const statuses = [
        'Semua',
        'Menunggu',
        'Sedang Dilayani',
        'Selesai',
        'Tidak Hadir',
        'Dibatalkan',
    ];

    const completedCount = appointments.filter(
        (item) => item.status === 'Selesai',
    ).length;

    const waitingCount = appointments.filter(
        (item) => item.status === 'Menunggu' || item.status === 'Sedang Dilayani',
    ).length;

    const filteredAppointments = useMemo(() => {
        const keyword = search.trim().toLowerCase();

        return appointments.filter((appointment) => {
            const matchesStatus =
                selectedStatus === 'Semua' ||
                appointment.status === selectedStatus;

            const matchesSearch =
                !keyword ||
                (appointment.queue_number ?? '').toLowerCase().includes(keyword) ||
                appointment.status.toLowerCase().includes(keyword) ||
                formatDate(appointment.appointment_date).toLowerCase().includes(keyword);

            return matchesStatus && matchesSearch;
        });
    }, [appointments, selectedStatus, search]);

    return (
        <>
            <Head title="Riwayat Kunjungan - Terapi Ori" />

            <div className="mx-auto max-w-7xl space-y-7">

                {/* HEADER HALAMAN */}
                <section>
                    <Link
                        href="/dashboard-pasien"
                        className="mb-4 inline-flex items-center gap-2 text-sm font-semibold text-slate-500 transition hover:text-blue-700"
                    >
                        <ArrowLeft size={17} />
                        Kembali ke Dashboard
                    </Link>

                    <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                        <div>
                            <div className="flex items-center gap-2 text-sm font-semibold text-blue-700">
                                <History size={18} />
                                Aktivitas Pasien
                            </div>

                            <h1 className="mt-2 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
                                Riwayat Kunjungan
                            </h1>

                            <p className="mt-2 text-sm leading-relaxed text-slate-500">
                                Halo, {patient.name}. Berikut seluruh catatan
                                kunjungan terapi Anda.
                            </p>
                        </div>

                        <Link
                            href="/pendaftaran"
                            className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-700 px-5 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-blue-800"
                        >
                            <CalendarPlus size={18} />
                            Daftar Kunjungan
                        </Link>
                    </div>
                </section>

                {/* RINGKASAN */}
                <section className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                        <div className="flex items-center gap-3">
                            <div className="rounded-xl bg-blue-50 p-3 text-blue-700">
                                <CalendarDays size={22} />
                            </div>
                            <div>
                                <p className="text-sm text-slate-500">
                                    Total Kunjungan
                                </p>
                                <p className="text-2xl font-bold text-slate-900">
                                    {appointments.length}
                                </p>
                            </div>
                        </div>
                    </div>

                    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                        <div className="flex items-center gap-3">
                            <div className="rounded-xl bg-emerald-50 p-3 text-emerald-700">
                                <CheckCircle2 size={22} />
                            </div>
                            <div>
                                <p className="text-sm text-slate-500">
                                    Kunjungan Selesai
                                </p>
                                <p className="text-2xl font-bold text-slate-900">
                                    {completedCount}
                                </p>
                            </div>
                        </div>
                    </div>

                    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                        <div className="flex items-center gap-3">
                            <div className="rounded-xl bg-amber-50 p-3 text-amber-700">
                                <Clock3 size={22} />
                            </div>
                            <div>
                                <p className="text-sm text-slate-500">
                                    Menunggu / Dilayani
                                </p>
                                <p className="text-2xl font-bold text-slate-900">
                                    {waitingCount}
                                </p>
                            </div>
                        </div>
                    </div>
                </section>

                {/* DAFTAR RIWAYAT */}
                <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
                    <div className="border-b border-slate-100 p-5 sm:p-6">
                        <h2 className="text-lg font-bold text-slate-900">
                            Seluruh Kunjungan
                        </h2>

                        <p className="mt-1 text-sm text-slate-500">
                            Cari dan lihat detail jadwal serta pembayaran kunjungan.
                        </p>

                        {/* PENCARIAN */}
                        <div className="relative mt-5">
                            <Search
                                size={19}
                                className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                            />

                            <input
                                type="search"
                                value={search}
                                onChange={(event) => setSearch(event.target.value)}
                                placeholder="Cari nomor antrean, tanggal, atau status..."
                                className="h-12 w-full rounded-xl border border-slate-200 bg-slate-50 pl-11 pr-4 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:bg-white focus:ring-2 focus:ring-blue-100"
                            />
                        </div>

                        {/* FILTER STATUS */}
                        <div className="mt-4 flex gap-2 overflow-x-auto pb-2">
                            {statuses.map((status) => (
                                <button
                                    key={status}
                                    type="button"
                                    onClick={() => setSelectedStatus(status)}
                                    className={`shrink-0 rounded-full px-4 py-2 text-xs font-semibold transition ${
                                        selectedStatus === status
                                            ? 'bg-blue-700 text-white'
                                            : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                                    }`}
                                >
                                    {status}
                                </button>
                            ))}
                        </div>
                    </div>

                    <div className="divide-y divide-slate-100">
                        {filteredAppointments.length > 0 ? (
                            filteredAppointments.map((appointment) => (
                                <article
                                    key={appointment.id}
                                    className="p-5 transition hover:bg-slate-50/60 sm:p-6"
                                >
                                    <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
                                        <div className="flex items-start gap-3">
                                            <div className="rounded-xl bg-blue-50 p-3 text-blue-700">
                                                <CalendarDays size={22} />
                                            </div>

                                            <div>
                                                <h3 className="font-bold text-slate-900">
                                                    {formatDate(appointment.appointment_date)}
                                                </h3>

                                                <p className="mt-1 text-sm text-slate-500">
                                                    Pukul {appointment.appointment_time.slice(0, 5)} WIB
                                                </p>

                                                <p className="mt-2 text-sm font-semibold text-blue-700">
                                                    Nomor Antrean: {appointment.queue_number ?? '-'}
                                                </p>
                                            </div>
                                        </div>

                                        <span className={`inline-flex w-fit items-center rounded-full px-3 py-1.5 text-xs font-bold ring-1 ${statusStyle(appointment.status)}`}>
                                            {appointment.status}
                                        </span>
                                    </div>

                                    {/* INFORMASI PEMBAYARAN */}
                                    <div className="mt-5 rounded-xl border border-slate-100 bg-slate-50 p-4">
                                        <div className="flex items-center gap-2 text-sm font-bold text-slate-800">
                                            <CreditCard size={17} />
                                            Informasi Pembayaran
                                        </div>

                                        {appointment.payment ? (
                                            <div className="mt-3 space-y-3 text-sm">
                                                <div className="flex flex-wrap justify-between gap-2">
                                                    <span className="text-slate-500">
                                                        Jumlah
                                                    </span>
                                                    <span className="font-bold text-slate-900">
                                                        {formatCurrency(appointment.payment.amount)}
                                                    </span>
                                                </div>

                                                <div className="flex flex-wrap justify-between gap-2">
                                                    <span className="text-slate-500">
                                                        Metode
                                                    </span>
                                                    <span className="font-medium text-slate-800">
                                                        {appointment.payment.method}
                                                    </span>
                                                </div>

                                                <div className="flex flex-wrap justify-between gap-2">
                                                    <span className="text-slate-500">
                                                        Status Pembayaran
                                                    </span>
                                                    <span className="font-semibold text-emerald-700">
                                                        {appointment.payment.status}
                                                    </span>
                                                </div>

                                                {appointment.payment.receipt_number && (
                                                    <div className="border-t border-slate-200 pt-3">
                                                        <div className="mb-3 flex flex-wrap justify-between gap-2">
                                                            <span className="text-slate-500">
                                                                Nomor Kuitansi
                                                            </span>
                                                            <span className="font-semibold text-slate-800">
                                                                {appointment.payment.receipt_number}
                                                            </span>
                                                        </div>

                                                        <Link
                                                            href={`/payments/${appointment.payment.id}/receipt`}
                                                            className="inline-flex items-center gap-2 rounded-lg bg-blue-700 px-4 py-2.5 text-xs font-bold text-white transition hover:bg-blue-800"
                                                        >
                                                            <ReceiptText size={16} />
                                                            Lihat Kuitansi
                                                        </Link>
                                                    </div>
                                                )}
                                            </div>
                                        ) : (
                                            <p className="mt-3 text-sm leading-relaxed text-slate-500">
                                                {appointment.status === 'Selesai'
                                                    ? 'Pembayaran untuk kunjungan ini belum dicatat.'
                                                    : ['Tidak Hadir', 'Dibatalkan'].includes(appointment.status)
                                                        ? 'Tidak ada tagihan untuk kunjungan ini.'
                                                        : 'Pembayaran dilakukan setelah kunjungan selesai.'}
                                            </p>
                                        )}
                                    </div>
                                </article>
                            ))
                        ) : (
                            <div className="px-5 py-14 text-center">
                                <History className="mx-auto text-slate-300" size={42} />

                                <h3 className="mt-4 font-bold text-slate-800">
                                    {appointments.length === 0
                                        ? 'Belum Ada Riwayat Kunjungan'
                                        : 'Kunjungan Tidak Ditemukan'}
                                </h3>

                                <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-slate-500">
                                    {appointments.length === 0
                                        ? 'Riwayat kunjungan Anda akan ditampilkan di halaman ini setelah melakukan pendaftaran.'
                                        : 'Coba ubah kata kunci pencarian atau pilih filter status lainnya.'}
                                </p>

                                {appointments.length === 0 && (
                                    <Link
                                        href="/pendaftaran"
                                        className="mt-5 inline-flex items-center gap-2 rounded-xl bg-blue-700 px-5 py-3 text-sm font-bold text-white transition hover:bg-blue-800"
                                    >
                                        <CalendarPlus size={17} />
                                        Daftar Kunjungan
                                    </Link>
                                )}
                            </div>
                        )}
                    </div>

                    <div className="border-t border-slate-100 bg-slate-50 px-5 py-4">
                        <p className="text-xs text-slate-500">
                            Menampilkan {filteredAppointments.length} dari {appointments.length} kunjungan.
                        </p>
                    </div>
                </section>
            </div>
        </>
    );
}
