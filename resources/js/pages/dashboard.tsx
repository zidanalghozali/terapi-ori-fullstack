import { useMemo, useState } from 'react';
import type { ReactNode } from 'react';
import { Head, Link, router } from '@inertiajs/react';
import { dashboard } from '@/routes';

interface Patient {
    id: number;
    name: string;
}

interface Payment {
    id: number;
    status: string;
    receipt_number: string | null;
}

interface Appointment {
    id: number;
    patient_id: number;
    patient: Patient;
    payment?: Payment | null;
    queue_number: string | null;
    appointment_date: string | null;
    appointment_time: string | null;
    status: string;
}

interface WeeklyChartItem {
    date: string;
    label: string;
    revenue: number;
    waiting: number;
    inProgress: number;
    completed: number;
    absent: number;
    cancelled: number;
}

interface DashboardProps {
    statistics: {
        totalPatients: number;
        todayPatients: number;
        waitingPatients: number;
        completedPatients: number;
    };
    latestAppointments: Appointment[];
    weeklyChart: WeeklyChartItem[];
}

type IconName =
    | 'users'
    | 'calendar'
    | 'clock'
    | 'check'
    | 'wallet'
    | 'activity'
    | 'bell'
    | 'search'
    | 'refresh'
    | 'sun'
    | 'moon'
    | 'alert'
    | 'clipboard'
    | 'arrow'
    | 'chart';

function Icon({
    name,
    className = 'h-5 w-5',
}: {
    name: IconName;
    className?: string;
}) {
    const icons: Record<IconName, ReactNode> = {
        users: (
            <>
                <path d="M16 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                <circle cx="10" cy="7" r="4" />
                <path d="M20 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75" />
            </>
        ),
        calendar: (
            <>
                <rect x="3" y="5" width="18" height="16" rx="2" />
                <path d="M16 3v4M8 3v4M3 11h18" />
            </>
        ),
        clock: (
            <>
                <circle cx="12" cy="12" r="9" />
                <path d="M12 7v5l3 2" />
            </>
        ),
        check: <path d="m5 12 4 4L19 6" />,
        wallet: (
            <>
                <rect x="3" y="5" width="18" height="15" rx="2" />
                <path d="M3 9h18M16 14h2" />
            </>
        ),
        activity: <path d="M3 12h4l3-8 4 16 3-8h4" />,
        bell: (
            <>
                <path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9" />
                <path d="M10 21h4" />
            </>
        ),
        search: (
            <>
                <circle cx="11" cy="11" r="7" />
                <path d="m20 20-4-4" />
            </>
        ),
        refresh: (
            <>
                <path d="M20 7v5h-5M4 17v-5h5" />
                <path d="M5.5 9A7 7 0 0 1 18 6l2 6M4 12l2 6a7 7 0 0 0 12.5-3" />
            </>
        ),
        sun: (
            <>
                <circle cx="12" cy="12" r="4" />
                <path d="M12 2v2m0 16v2M4.93 4.93l1.42 1.42m11.3 11.3 1.42 1.42M2 12h2m16 0h2M4.93 19.07l1.42-1.42m11.3-11.3 1.42-1.42" />
            </>
        ),
        moon: <path d="M20.9 13A9 9 0 0 1 11 3.1 9 9 0 1 0 20.9 13Z" />,
        alert: (
            <>
                <path d="m10.3 3.9-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.7-3.1l-8-14a2 2 0 0 0-3.4 0Z" />
                <path d="M12 9v4m0 4h.01" />
            </>
        ),
        clipboard: (
            <>
                <rect x="5" y="4" width="14" height="17" rx="2" />
                <path d="M9 4V3h6v1M9 10h6M9 14h6M9 18h3" />
            </>
        ),
        arrow: <path d="M5 12h14m-7-7 7 7-7 7" />,
        chart: (
            <>
                <path d="M3 3v18h18" />
                <path d="m7 14 4-4 4 4 6-7" />
            </>
        ),
    };

    return (
        <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
            className={className}
            aria-hidden="true"
        >
            {icons[name]}
        </svg>
    );
}

function formatDate(value: string | null | undefined): string {
    if (!value) return '—';

    const date = new Date(`${String(value).slice(0, 10)}T00:00:00`);

    if (Number.isNaN(date.getTime())) return '—';

    return new Intl.DateTimeFormat('id-ID', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
    }).format(date);
}

function formatTime(value: string | null | undefined): string {
    if (!value) return '—';

    const match = String(value).match(/^(\d{1,2}):(\d{2})/);

    if (!match) return '—';

    return `${match[1].padStart(2, '0')}:${match[2]}`;
}

function getLocalDateKey(): string {
    const date = new Date();
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');

    return `${year}-${month}-${day}`;
}

function updateAppointmentStatus(appointmentId: number, status: string): void {
    router.patch(
        `/appointments/${appointmentId}/status`,
        { status },
        { preserveScroll: true },
    );
}

function getStatusStyle(status: string): string {
    switch (status) {
        case 'Selesai':
            return 'bg-emerald-50 text-emerald-700 ring-emerald-600/20';
        case 'Sedang Dilayani':
            return 'bg-blue-50 text-blue-700 ring-blue-600/20';
        case 'Tidak Hadir':
            return 'bg-orange-50 text-orange-700 ring-orange-600/20';
        case 'Dibatalkan':
            return 'bg-red-50 text-red-700 ring-red-600/20';
        default:
            return 'bg-amber-50 text-amber-700 ring-amber-600/20';
    }
}

export default function Dashboard({
    statistics,
    latestAppointments,
    weeklyChart,
}: DashboardProps) {
    const [search, setSearch] = useState('');
    const [filterDate, setFilterDate] = useState('');
    const [filterStatus, setFilterStatus] = useState('Semua');

    const appointments = latestAppointments ?? [];
    const chartData = weeklyChart ?? [];

    const todayKey = getLocalDateKey();

    const today = new Intl.DateTimeFormat('id-ID', {
        weekday: 'long',
        day: 'numeric',
        month: 'long',
        year: 'numeric',
    }).format(new Date());

    const todayAppointments = appointments.filter(
        (appointment) =>
            String(appointment.appointment_date ?? '').slice(0, 10) ===
            todayKey,
    );

    const waitingNotifications = todayAppointments.filter(
        (appointment) => appointment.status === 'Menunggu',
    );

    const absentNotifications = todayAppointments.filter(
        (appointment) => appointment.status === 'Tidak Hadir',
    );

    const unpaidNotifications = appointments.filter(
        (appointment) =>
            appointment.status === 'Selesai' && !appointment.payment,
    );

    const totalNotifications =
        waitingNotifications.length +
        absentNotifications.length +
        unpaidNotifications.length;

    const filteredAppointments = useMemo(() => {
        return appointments.filter((appointment) => {
            const keyword = search.trim().toLowerCase();
            const patientName = appointment.patient?.name ?? '';
            const queueNumber = appointment.queue_number ?? '';

            const matchesSearch =
                patientName.toLowerCase().includes(keyword) ||
                queueNumber.toLowerCase().includes(keyword);

            const matchesDate =
                !filterDate ||
                String(appointment.appointment_date ?? '').slice(0, 10) ===
                    filterDate;

            const matchesStatus =
                filterStatus === 'Semua' || appointment.status === filterStatus;

            return matchesSearch && matchesDate && matchesStatus;
        });
    }, [appointments, search, filterDate, filterStatus]);

    const resetFilters = () => {
        setSearch('');
        setFilterDate('');
        setFilterStatus('Semua');
    };

    const statisticCards = [
        {
            title: 'Total Pasien',
            value: statistics?.totalPatients ?? 0,
            description: 'Seluruh pasien terdaftar',
            icon: 'users' as const,
            color: 'bg-blue-50 text-blue-700',
            accent: 'border-l-blue-600',
        },
        {
            title: 'Pendaftaran Hari Ini',
            value: statistics?.todayPatients ?? 0,
            description: 'Jadwal pertemuan hari ini',
            icon: 'calendar' as const,
            color: 'bg-indigo-50 text-indigo-700',
            accent: 'border-l-indigo-600',
        },
        {
            title: 'Antrean Menunggu',
            value: statistics?.waitingPatients ?? 0,
            description: 'Antrean menunggu hari ini',
            icon: 'clock' as const,
            color: 'bg-amber-50 text-amber-700',
            accent: 'border-l-amber-500',
        },
        {
            title: 'Pertemuan Selesai',
            value: statistics?.completedPatients ?? 0,
            description: 'Pertemuan selesai hari ini',
            icon: 'check' as const,
            color: 'bg-emerald-50 text-emerald-700',
            accent: 'border-l-emerald-600',
        },
    ];

    const maxRevenue = Math.max(...chartData.map((item) => item.revenue), 1);

    const maxVisits = Math.max(
        ...chartData.map(
            (item) =>
                item.waiting +
                item.inProgress +
                item.completed +
                item.absent +
                item.cancelled,
        ),
        1,
    );

    const totalWeeklyRevenue = chartData.reduce(
        (total, item) => total + item.revenue,
        0,
    );

    const totalWeeklyVisits = chartData.reduce(
        (total, item) =>
            total +
            item.waiting +
            item.inProgress +
            item.completed +
            item.absent +
            item.cancelled,
        0,
    );

    // Kelas warna ditulis langsung agar tidak ada pemilihan theme dinamis.
    const notificationGroups = [
        {
            title: 'Antrean Menunggu',
            description: 'Pasien yang masih menunggu pelayanan hari ini.',
            icon: 'clock' as const,
            iconClass: 'bg-amber-50 text-amber-700',
            countClass: 'bg-amber-100 text-amber-800',
            borderClass: 'border-amber-100',
            items: waitingNotifications,
            emptyText: 'Tidak ada antrean yang menunggu.',
        },
        {
            title: 'Pasien Tidak Hadir',
            description: 'Pasien yang tercatat tidak hadir hari ini.',
            icon: 'alert' as const,
            iconClass: 'bg-orange-50 text-orange-700',
            countClass: 'bg-orange-100 text-orange-800',
            borderClass: 'border-orange-100',
            items: absentNotifications,
            emptyText: 'Tidak ada pasien yang tercatat tidak hadir.',
        },
        {
            title: 'Pembayaran Perlu Dicatat',
            description: 'Pertemuan selesai yang belum memiliki pembayaran.',
            icon: 'wallet' as const,
            iconClass: 'bg-blue-50 text-blue-700',
            countClass: 'bg-blue-100 text-blue-800',
            borderClass: 'border-blue-100',
            items: unpaidNotifications,
            emptyText: 'Tidak ada pembayaran yang perlu dicatat.',
        },
    ];

    return (
        <>
            <Head title="Dashboard Admin - Terapi Ori" />

            <div className="min-h-screen bg-[#F5F7FB] text-slate-800">
                <main className="mx-auto max-w-[1600px] space-y-7 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
                    {/* Header */}
                    <section className="flex flex-col justify-between gap-5 lg:flex-row lg:items-center">
                        <div>
                            <div className="mb-2 flex items-center gap-2 text-xs font-semibold tracking-[0.16em] text-[#527092] uppercase">
                                <span className="h-2 w-2 rounded-full bg-emerald-500" />
                                Sistem Informasi Terapi Ori
                            </div>

                            <h1 className="text-2xl font-bold tracking-tight text-[#173653] sm:text-3xl">
                                Dashboard Admin
                            </h1>

                            <p className="mt-2 text-sm text-slate-500">
                                Selamat datang kembali. Berikut ringkasan
                                aktivitas klinik Anda.
                            </p>
                        </div>

                        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                            <div className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-white px-4 py-3 shadow-sm">
                                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-[#1E4770]">
                                    <Icon name="calendar" />
                                </div>

                                <div>
                                    <p className="text-[11px] font-semibold tracking-wider text-slate-400 uppercase">
                                        Hari ini
                                    </p>
                                    <p className="mt-0.5 text-sm font-semibold text-slate-800">
                                        {today}
                                    </p>
                                </div>
                            </div>

                            <Link
                                href="/laporan"
                                className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#173653] px-5 py-3.5 text-sm font-semibold text-white shadow-lg shadow-[#173653]/15 transition hover:-translate-y-0.5 hover:bg-[#234D75] focus:ring-2 focus:ring-[#173653]/30 focus:ring-offset-2 focus:outline-none"
                            >
                                <Icon name="chart" className="h-4 w-4" />
                                Laporan Pendaftaran
                                <Icon name="arrow" className="h-4 w-4" />
                            </Link>
                        </div>
                    </section>

                    {/* Statistik */}
                    <section>
                        <div className="mb-4">
                            <h2 className="text-lg font-bold text-[#173653]">
                                Ringkasan Aktivitas
                            </h2>
                            <p className="mt-1 text-sm text-slate-500">
                                Informasi pasien dan pertemuan klinik.
                            </p>
                        </div>

                        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                            {statisticCards.map((card) => (
                                <div
                                    key={card.title}
                                    className={`group rounded-2xl border border-l-4 border-slate-200 ${card.accent} bg-white p-5 shadow-sm transition duration-200 hover:-translate-y-1 hover:shadow-lg hover:shadow-slate-200/60`}
                                >
                                    <div className="flex items-center justify-between">
                                        <p className="text-sm font-medium text-slate-500">
                                            {card.title}
                                        </p>
                                        <div
                                            className={`flex h-11 w-11 items-center justify-center rounded-xl ${card.color}`}
                                        >
                                            <Icon name={card.icon} />
                                        </div>
                                    </div>

                                    <p className="mt-5 text-3xl font-bold tracking-tight text-[#173653]">
                                        {card.value.toLocaleString('id-ID')}
                                    </p>

                                    <p className="mt-1.5 text-xs text-slate-400">
                                        {card.description}
                                    </p>
                                </div>
                            ))}
                        </div>
                    </section>

                    {/* Ringkasan Keuangan */}
                    <section className="grid gap-4 lg:grid-cols-2">
                        <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-[#173653] to-[#28547C] p-6 text-white shadow-lg shadow-[#173653]/15">
                            <div className="absolute -top-10 -right-8 h-44 w-44 rounded-full border-[24px] border-white/5" />
                            <div className="absolute right-24 -bottom-16 h-36 w-36 rounded-full bg-white/5" />

                            <div className="relative flex items-start justify-between">
                                <div>
                                    <p className="text-sm font-medium text-blue-100">
                                        Total Pendapatan 7 Hari
                                    </p>
                                    <h3 className="mt-3 text-3xl font-bold tracking-tight">
                                        Rp{' '}
                                        {totalWeeklyRevenue.toLocaleString(
                                            'id-ID',
                                        )}
                                    </h3>
                                    <p className="mt-2 text-xs text-blue-100/80">
                                        Berdasarkan pembayaran yang tercatat
                                    </p>
                                </div>

                                <div className="rounded-xl bg-white/15 p-3">
                                    <Icon name="wallet" className="h-7 w-7" />
                                </div>
                            </div>
                        </div>

                        <div className="relative overflow-hidden rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                            <div className="flex items-start justify-between">
                                <div>
                                    <p className="text-sm font-medium text-slate-500">
                                        Total Pertemuan 7 Hari
                                    </p>
                                    <h3 className="mt-3 text-3xl font-bold tracking-tight text-[#173653]">
                                        {totalWeeklyVisits.toLocaleString(
                                            'id-ID',
                                        )}
                                        <span className="ml-2 text-base font-medium text-slate-400">
                                            Pertemuan
                                        </span>
                                    </h3>
                                    <p className="mt-2 text-xs text-slate-400">
                                        Seluruh status pertemuan
                                    </p>
                                </div>

                                <div className="rounded-xl bg-indigo-50 p-3 text-indigo-700">
                                    <Icon name="activity" className="h-7 w-7" />
                                </div>
                            </div>
                        </div>
                    </section>

                    {/* Notifikasi */}
                    <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
                        <div className="flex flex-col justify-between gap-4 border-b border-slate-100 p-5 sm:flex-row sm:items-center sm:p-6">
                            <div>
                                <div className="flex flex-wrap items-center gap-3">
                                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-[#1E4770]">
                                        <Icon name="bell" />
                                    </div>

                                    <h2 className="text-lg font-bold text-[#173653]">
                                        Pusat Notifikasi
                                    </h2>

                                    <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-bold text-[#1E4770]">
                                        {totalNotifications} notifikasi
                                    </span>
                                </div>

                                <p className="mt-3 text-sm text-slate-500">
                                    Pantau antrean, ketidakhadiran, dan
                                    pembayaran pasien.
                                </p>
                            </div>

                            <div className="flex items-center gap-2 rounded-xl bg-slate-50 px-4 py-3 text-xs font-semibold text-slate-600">
                                <Icon
                                    name="calendar"
                                    className="h-4 w-4 text-[#527092]"
                                />
                                {today}
                            </div>
                        </div>

                        <div className="grid gap-4 p-5 sm:grid-cols-2 lg:grid-cols-3 lg:p-6">
                            {notificationGroups.map((group) => (
                                <div
                                    key={group.title}
                                    className={`overflow-hidden rounded-2xl border bg-white ${group.borderClass}`}
                                >
                                    <div className="flex items-center justify-between gap-3 p-4">
                                        <div className="flex min-w-0 items-center gap-3">
                                            <div
                                                className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${group.iconClass}`}
                                            >
                                                <Icon name={group.icon} />
                                            </div>

                                            <h3 className="text-sm font-bold text-slate-800">
                                                {group.title}
                                            </h3>
                                        </div>

                                        <span
                                            className={`flex h-8 min-w-8 items-center justify-center rounded-full px-2 text-xs font-bold ${group.countClass}`}
                                        >
                                            {group.items.length}
                                        </span>
                                    </div>

                                    <div className="px-4 pb-3">
                                        <p className="text-xs leading-relaxed text-slate-500">
                                            {group.description}
                                        </p>
                                    </div>

                                    <div className="space-y-2 border-t border-slate-100 bg-slate-50/60 p-3">
                                        {group.items.length > 0 ? (
                                            <>
                                                {group.items
                                                    .slice(0, 4)
                                                    .map((appointment) => (
                                                        <div
                                                            key={appointment.id}
                                                            className="flex items-center justify-between gap-3 rounded-xl border border-slate-100 bg-white p-3 transition hover:border-blue-100 hover:shadow-sm"
                                                        >
                                                            <div className="min-w-0">
                                                                <p className="truncate text-sm font-semibold text-slate-800">
                                                                    {appointment
                                                                        .patient
                                                                        ?.name ??
                                                                        'Pasien tidak ditemukan'}
                                                                </p>
                                                                <p className="mt-1 text-xs text-slate-500">
                                                                    Antrean{' '}
                                                                    {appointment.queue_number ||
                                                                        '—'}
                                                                </p>
                                                                <p className="mt-1 text-[11px] text-slate-400">
                                                                    {formatDate(
                                                                        appointment.appointment_date,
                                                                    )}{' '}
                                                                    ·{' '}
                                                                    {formatTime(
                                                                        appointment.appointment_time,
                                                                    )}
                                                                </p>
                                                            </div>

                                                            <Link
                                                                href={`/patients/${appointment.patient_id}`}
                                                                className="shrink-0 rounded-lg px-2.5 py-2 text-xs font-bold text-[#1E4770] transition hover:bg-blue-50"
                                                            >
                                                                Detail
                                                            </Link>
                                                        </div>
                                                    ))}

                                                {group.items.length > 4 && (
                                                    <p className="py-2 text-center text-xs text-slate-500">
                                                        Dan{' '}
                                                        {group.items.length - 4}{' '}
                                                        data lainnya.
                                                    </p>
                                                )}
                                            </>
                                        ) : (
                                            <div className="flex min-h-24 flex-col items-center justify-center py-4 text-center">
                                                <div className="flex h-9 w-9 items-center justify-center rounded-full bg-emerald-50 text-emerald-600">
                                                    <Icon name="check" />
                                                </div>
                                                <p className="mt-2 text-xs font-medium text-slate-500">
                                                    {group.emptyText}
                                                </p>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            ))}
                        </div>

                        {totalNotifications === 0 && (
                            <div className="border-t border-emerald-100 bg-emerald-50/60 px-5 py-4 text-center text-sm font-medium text-emerald-700">
                                Semua informasi penting sudah tertangani. Tidak
                                ada notifikasi baru.
                            </div>
                        )}
                    </section>

                    {/* Grafik */}
                    <section className="grid gap-5 xl:grid-cols-2">
                        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
                            <div className="flex items-start justify-between gap-3">
                                <div>
                                    <h2 className="text-base font-bold text-[#173653]">
                                        Grafik Pendapatan
                                    </h2>
                                    <p className="mt-1 text-xs text-slate-500">
                                        Pendapatan selama 7 hari terakhir
                                    </p>
                                </div>

                                <div className="rounded-xl bg-emerald-50 p-2.5 text-emerald-700">
                                    <Icon name="chart" />
                                </div>
                            </div>

                            <div className="mt-8 flex h-56 items-end justify-between gap-2 sm:gap-4">
                                {chartData.map((item) => (
                                    <div
                                        key={item.date}
                                        className="flex h-full min-w-0 flex-1 flex-col items-center justify-end gap-2"
                                    >
                                        <span className="text-center text-[10px] font-semibold text-slate-500">
                                            {item.revenue > 0
                                                ? `${Math.round(item.revenue / 1000)} rb`
                                                : '0'}
                                        </span>

                                        <div className="flex h-40 w-full items-end justify-center rounded-t-lg bg-slate-50">
                                            <div
                                                title={`Rp ${item.revenue.toLocaleString('id-ID')}`}
                                                className="w-full max-w-12 rounded-t-lg bg-gradient-to-t from-[#173653] to-[#4B82B4] transition-all duration-500 hover:from-[#234D75] hover:to-blue-400"
                                                style={{
                                                    height:
                                                        item.revenue > 0
                                                            ? `${Math.max((item.revenue / maxRevenue) * 100, 3)}%`
                                                            : '2px',
                                                }}
                                            />
                                        </div>

                                        <span className="text-[10px] font-medium whitespace-nowrap text-slate-400">
                                            {item.label}
                                        </span>
                                    </div>
                                ))}
                            </div>
                        </div>

                        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
                            <div className="flex items-start justify-between gap-3">
                                <div>
                                    <h2 className="text-base font-bold text-[#173653]">
                                        Grafik Status Pertemuan
                                    </h2>
                                    <p className="mt-1 text-xs text-slate-500">
                                        Jumlah pertemuan berdasarkan status
                                    </p>
                                </div>

                                <div className="rounded-xl bg-blue-50 p-2.5 text-blue-700">
                                    <Icon name="activity" />
                                </div>
                            </div>

                            <div className="mt-8 flex h-56 items-end justify-between gap-2 sm:gap-4">
                                {chartData.map((item) => {
                                    const total =
                                        item.waiting +
                                        item.inProgress +
                                        item.completed +
                                        item.absent +
                                        item.cancelled;

                                    const segments = [
                                        {
                                            value: item.waiting,
                                            color: 'bg-amber-400',
                                        },
                                        {
                                            value: item.inProgress,
                                            color: 'bg-blue-500',
                                        },
                                        {
                                            value: item.completed,
                                            color: 'bg-emerald-500',
                                        },
                                        {
                                            value: item.absent,
                                            color: 'bg-orange-500',
                                        },
                                        {
                                            value: item.cancelled,
                                            color: 'bg-slate-400',
                                        },
                                    ];

                                    return (
                                        <div
                                            key={item.date}
                                            className="flex h-full min-w-0 flex-1 flex-col items-center justify-end gap-2"
                                        >
                                            <span className="text-xs font-semibold text-slate-600">
                                                {total}
                                            </span>

                                            <div className="flex h-40 w-full max-w-12 flex-col-reverse overflow-hidden rounded-t-lg bg-slate-50">
                                                {segments.map(
                                                    (segment, index) => (
                                                        <div
                                                            key={index}
                                                            className={`${segment.color} transition-all duration-500`}
                                                            style={{
                                                                height:
                                                                    total > 0
                                                                        ? `${(segment.value / maxVisits) * 100}%`
                                                                        : '0%',
                                                            }}
                                                            title={`${segment.value} pertemuan`}
                                                        />
                                                    ),
                                                )}
                                            </div>

                                            <span className="text-[10px] font-medium whitespace-nowrap text-slate-400">
                                                {item.label}
                                            </span>
                                        </div>
                                    );
                                })}
                            </div>

                            <div className="mt-6 flex flex-wrap gap-x-4 gap-y-2 border-t border-slate-100 pt-4 text-[11px] text-slate-500">
                                {[
                                    {
                                        label: 'Menunggu',
                                        color: 'bg-amber-400',
                                    },
                                    { label: 'Dilayani', color: 'bg-blue-500' },
                                    {
                                        label: 'Selesai',
                                        color: 'bg-emerald-500',
                                    },
                                    {
                                        label: 'Tidak Hadir',
                                        color: 'bg-orange-500',
                                    },
                                    {
                                        label: 'Dibatalkan',
                                        color: 'bg-slate-400',
                                    },
                                ].map((item) => (
                                    <span
                                        key={item.label}
                                        className="flex items-center gap-1.5"
                                    >
                                        <span
                                            className={`h-2.5 w-2.5 rounded-sm ${item.color}`}
                                        />
                                        {item.label}
                                    </span>
                                ))}
                            </div>
                        </div>
                    </section>

                    {/* Manajemen Antrean */}
                    <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
                        <div className="flex flex-col justify-between gap-3 border-b border-slate-100 p-5 sm:flex-row sm:items-center sm:p-6">
                            <div>
                                <div className="flex items-center gap-2">
                                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-[#1E4770]">
                                        <Icon name="clipboard" />
                                    </div>

                                    <h2 className="text-lg font-bold text-[#173653]">
                                        Manajemen Antrean Pasien
                                    </h2>
                                </div>

                                <p className="mt-3 text-sm text-slate-500">
                                    Cari pasien, saring jadwal, dan perbarui
                                    status pertemuan.
                                </p>
                            </div>

                            <div className="rounded-xl bg-slate-50 px-4 py-2.5 text-xs font-semibold text-slate-600">
                                {filteredAppointments.length} dari{' '}
                                {appointments.length} jadwal
                            </div>
                        </div>

                        {/* Filter */}
                        <div className="grid gap-4 border-b border-slate-100 bg-[#F8FAFD] p-5 sm:grid-cols-2 lg:grid-cols-4 lg:p-6">
                            <div className="lg:col-span-2">
                                <label className="mb-2 block text-xs font-bold tracking-wider text-slate-500 uppercase">
                                    Cari Pasien
                                </label>

                                <div className="relative">
                                    <Icon
                                        name="search"
                                        className="absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400"
                                    />

                                    <input
                                        type="text"
                                        value={search}
                                        onChange={(event) =>
                                            setSearch(event.target.value)
                                        }
                                        placeholder="Nama pasien atau nomor antrean..."
                                        className="w-full rounded-xl border border-slate-200 bg-white py-3 pr-4 pl-10 text-sm text-slate-800 transition outline-none placeholder:text-slate-400 focus:border-[#527DA6] focus:ring-4 focus:ring-blue-50"
                                    />
                                </div>
                            </div>

                            <div>
                                <label className="mb-2 block text-xs font-bold tracking-wider text-slate-500 uppercase">
                                    Filter Tanggal
                                </label>

                                <input
                                    type="date"
                                    value={filterDate}
                                    onChange={(event) =>
                                        setFilterDate(event.target.value)
                                    }
                                    className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-3 text-sm text-slate-700 transition outline-none focus:border-[#527DA6] focus:ring-4 focus:ring-blue-50"
                                />
                            </div>

                            <div>
                                <label className="mb-2 block text-xs font-bold tracking-wider text-slate-500 uppercase">
                                    Filter Status
                                </label>

                                <select
                                    value={filterStatus}
                                    onChange={(event) =>
                                        setFilterStatus(event.target.value)
                                    }
                                    className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-3 text-sm text-slate-700 transition outline-none focus:border-[#527DA6] focus:ring-4 focus:ring-blue-50"
                                >
                                    <option value="Semua">Semua Status</option>
                                    <option value="Menunggu">Menunggu</option>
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

                            <div className="flex items-center sm:col-span-2 lg:col-span-4">
                                <button
                                    type="button"
                                    onClick={resetFilters}
                                    className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-semibold text-[#1E4770] transition hover:border-blue-200 hover:bg-blue-50"
                                >
                                    <Icon name="refresh" className="h-4 w-4" />
                                    Reset Filter
                                </button>
                            </div>
                        </div>

                        <div className="flex flex-wrap items-center justify-between gap-2 px-5 py-4 sm:px-6">
                            <p className="text-sm text-slate-500">
                                Menampilkan{' '}
                                <span className="font-bold text-slate-800">
                                    {filteredAppointments.length}
                                </span>{' '}
                                dari{' '}
                                <span className="font-bold text-slate-800">
                                    {appointments.length}
                                </span>{' '}
                                jadwal pertemuan.
                            </p>
                        </div>

                        {/* Tabel */}
                        {filteredAppointments.length > 0 ? (
                            <div className="overflow-x-auto">
                                <table className="w-full min-w-[1100px] text-left text-sm">
                                    <thead className="bg-[#F8FAFD] text-[11px] tracking-wider text-slate-500 uppercase">
                                        <tr>
                                            <th className="px-6 py-4 font-bold">
                                                Antrean
                                            </th>
                                            <th className="px-6 py-4 font-bold">
                                                Nama Pasien
                                            </th>
                                            <th className="px-6 py-4 font-bold">
                                                Tanggal
                                            </th>
                                            <th className="px-6 py-4 font-bold">
                                                Jam
                                            </th>
                                            <th className="px-6 py-4 font-bold">
                                                Status
                                            </th>
                                            <th className="px-6 py-4 font-bold">
                                                Ubah Status
                                            </th>
                                            <th className="px-6 py-4 text-right font-bold">
                                                Detail
                                            </th>
                                        </tr>
                                    </thead>

                                    <tbody className="divide-y divide-slate-100">
                                        {filteredAppointments.map(
                                            (appointment) => {
                                                const isPaid = Boolean(
                                                    appointment.payment,
                                                );
                                                const currentStatus =
                                                    appointment.status ||
                                                    'Menunggu';

                                                const statusOptions =
                                                    currentStatus === 'Menunggu'
                                                        ? [
                                                              'Menunggu',
                                                              'Sedang Dilayani',
                                                              'Tidak Hadir',
                                                              'Dibatalkan',
                                                          ]
                                                        : currentStatus ===
                                                            'Sedang Dilayani'
                                                          ? [
                                                                'Sedang Dilayani',
                                                                'Selesai',
                                                                'Dibatalkan',
                                                            ]
                                                          : [];

                                                return (
                                                    <tr
                                                        key={appointment.id}
                                                        className="transition hover:bg-blue-50/40"
                                                    >
                                                        <td className="px-6 py-4">
                                                            <span className="font-semibold text-[#173653]">
                                                                {appointment.queue_number ||
                                                                    '—'}
                                                            </span>
                                                        </td>

                                                        <td className="px-6 py-4">
                                                            <span className="font-medium text-slate-800">
                                                                {appointment
                                                                    .patient
                                                                    ?.name ??
                                                                    'Pasien tidak ditemukan'}
                                                            </span>
                                                        </td>

                                                        <td className="px-6 py-4">
                                                            {formatDate(
                                                                appointment.appointment_date,
                                                            )}
                                                        </td>

                                                        <td className="px-6 py-4">
                                                            {formatTime(
                                                                appointment.appointment_time,
                                                            )}
                                                        </td>

                                                        <td className="px-6 py-4">
                                                            <span
                                                                className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ring-1 ring-inset ${getStatusStyle(currentStatus)}`}
                                                            >
                                                                {currentStatus}
                                                            </span>
                                                        </td>

                                                        <td className="px-6 py-4">
                                                            {isPaid ? (
                                                                <span className="text-xs font-medium text-slate-400">
                                                                    Status
                                                                    terkunci
                                                                </span>
                                                            ) : statusOptions.length ===
                                                              0 ? (
                                                                <span className="text-xs font-medium text-slate-400">
                                                                    Status final
                                                                </span>
                                                            ) : (
                                                                <select
                                                                    value={
                                                                        currentStatus
                                                                    }
                                                                    onChange={(
                                                                        event,
                                                                    ) =>
                                                                        updateAppointmentStatus(
                                                                            appointment.id,
                                                                            event
                                                                                .target
                                                                                .value,
                                                                        )
                                                                    }
                                                                    className="w-44 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 transition outline-none focus:border-[#527DA6] focus:ring-2 focus:ring-blue-50"
                                                                >
                                                                    {statusOptions.map(
                                                                        (
                                                                            status,
                                                                        ) => (
                                                                            <option
                                                                                key={
                                                                                    status
                                                                                }
                                                                                value={
                                                                                    status
                                                                                }
                                                                            >
                                                                                {
                                                                                    status
                                                                                }
                                                                            </option>
                                                                        ),
                                                                    )}
                                                                </select>
                                                            )}
                                                        </td>

                                                        <td className="px-6 py-4 text-right">
                                                            <Link
                                                                href={`/patients/${appointment.patient_id}`}
                                                                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-bold text-[#1E4770] transition hover:border-blue-200 hover:bg-blue-50"
                                                            >
                                                                Detail
                                                                <Icon
                                                                    name="arrow"
                                                                    className="h-3.5 w-3.5"
                                                                />
                                                            </Link>
                                                        </td>
                                                    </tr>
                                                );
                                            },
                                        )}
                                    </tbody>
                                </table>
                            </div>
                        ) : (
                            <div className="px-6 py-16 text-center">
                                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-100 text-slate-400">
                                    <Icon
                                        name="clipboard"
                                        className="h-7 w-7"
                                    />
                                </div>

                                <h3 className="mt-4 font-bold text-slate-800">
                                    Tidak Ada Data Pertemuan
                                </h3>

                                <p className="mt-2 text-sm text-slate-500">
                                    Coba ubah kata kunci atau filter pencarian.
                                </p>
                            </div>
                        )}
                    </section>

                    {/* Jadwal Operasional */}
                    <section>
                        <div className="mb-4">
                            <h2 className="text-lg font-bold text-[#173653]">
                                Jadwal Operasional
                            </h2>
                            <p className="mt-1 text-sm text-slate-500">
                                Waktu pelayanan resmi Terapi Ori.
                            </p>
                        </div>

                        <div className="grid gap-4 md:grid-cols-2">
                            <div className="relative overflow-hidden rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                                <div className="absolute -top-8 -right-8 h-32 w-32 rounded-full bg-amber-50" />

                                <div className="relative flex items-center gap-3">
                                    <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-amber-50 text-amber-600">
                                        <Icon name="sun" className="h-6 w-6" />
                                    </div>

                                    <div>
                                        <h3 className="font-bold text-[#173653]">
                                            Sesi Pertama
                                        </h3>
                                        <p className="mt-0.5 text-xs text-slate-500">
                                            Senin – Minggu
                                        </p>
                                    </div>
                                </div>

                                <p className="relative mt-6 text-3xl font-bold tracking-tight text-[#173653]">
                                    16.00 – 17.30
                                </p>

                                <div className="relative mt-3 flex flex-wrap gap-2">
                                    <span className="rounded-lg bg-amber-50 px-3 py-1.5 text-xs font-semibold text-amber-800">
                                        6 pasien
                                    </span>
                                    <span className="rounded-lg bg-slate-100 px-3 py-1.5 text-xs font-semibold text-slate-600">
                                        15 menit per pasien
                                    </span>
                                </div>
                            </div>

                            <div className="relative overflow-hidden rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                                <div className="absolute -top-8 -right-8 h-32 w-32 rounded-full bg-indigo-50" />

                                <div className="relative flex items-center gap-3">
                                    <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-indigo-50 text-indigo-700">
                                        <Icon name="moon" className="h-6 w-6" />
                                    </div>

                                    <div>
                                        <h3 className="font-bold text-[#173653]">
                                            Sesi Kedua
                                        </h3>
                                        <p className="mt-0.5 text-xs text-slate-500">
                                            Senin – Minggu
                                        </p>
                                    </div>
                                </div>

                                <p className="relative mt-6 text-3xl font-bold tracking-tight text-[#173653]">
                                    20.00 – 22.00
                                </p>

                                <div className="relative mt-3 flex flex-wrap gap-2">
                                    <span className="rounded-lg bg-indigo-50 px-3 py-1.5 text-xs font-semibold text-indigo-800">
                                        8 pasien
                                    </span>
                                    <span className="rounded-lg bg-slate-100 px-3 py-1.5 text-xs font-semibold text-slate-600">
                                        15 menit per pasien
                                    </span>
                                </div>
                            </div>
                        </div>
                    </section>

                    {/* Footer */}
                    <footer className="border-t border-slate-200 py-5 text-center text-xs text-slate-400">
                        © {new Date().getFullYear()} Terapi Ori. Sistem
                        Informasi Klinik.
                    </footer>
                </main>
            </div>
        </>
    );
}

Dashboard.layout = {
    breadcrumbs: [
        {
            title: 'Dashboard',
            href: dashboard(),
        },
    ],
};
