import { Head, Link, router } from '@inertiajs/react';
import {
    CalendarDays,
    ChevronLeft,
    ChevronRight,
    UserRound,
} from 'lucide-react';
import { dashboard } from '@/routes';

interface Appointment {
    id: number;
    patient_id: number;
    patient_name: string;
    queue_number: string | null;
    appointment_date: string;
    appointment_time: string;
    status: string;
}

interface Props {
    month: string;
    appointments: Appointment[];
}

const dayNames = [
    'Senin',
    'Selasa',
    'Rabu',
    'Kamis',
    'Jumat',
    'Sabtu',
    'Minggu',
];

const monthNames = [
    'Januari',
    'Februari',
    'Maret',
    'April',
    'Mei',
    'Juni',
    'Juli',
    'Agustus',
    'September',
    'Oktober',
    'November',
    'Desember',
];

function getStatusStyle(status: string) {
    switch (status) {
        case 'Menunggu':
            return 'border-l-4 border-amber-400 bg-amber-50 text-amber-800';
        case 'Sedang Dilayani':
            return 'border-l-4 border-blue-400 bg-blue-50 text-blue-800';
        case 'Selesai':
            return 'border-l-4 border-green-400 bg-green-50 text-green-800';
        case 'Tidak Hadir':
            return 'border-l-4 border-red-400 bg-red-50 text-red-800';
        case 'Dibatalkan':
            return 'border-l-4 border-gray-400 bg-gray-100 text-gray-700';
        default:
            return 'border-l-4 border-slate-300 bg-slate-50 text-slate-700';
    }
}

export default function AppointmentCalendar({ month, appointments }: Props) {
    const [year, monthNumber] = month.split('-').map(Number);

    const firstDay = new Date(year, monthNumber - 1, 1);
    const totalDays = new Date(year, monthNumber, 0).getDate();

    // Kalender dimulai dari hari Senin
    const startingDay = (firstDay.getDay() + 6) % 7;

    const calendarDays = [
        ...Array.from({ length: startingDay }, () => null),
        ...Array.from({ length: totalDays }, (_, index) => index + 1),
    ];

    // Melengkapi baris terakhir kalender
    while (calendarDays.length % 7 !== 0) {
        calendarDays.push(null);
    }

    const appointmentsByDate = appointments.reduce<
        Record<string, Appointment[]>
    >((result, appointment) => {
        const date = appointment.appointment_date;

        if (!result[date]) {
            result[date] = [];
        }

        result[date].push(appointment);

        return result;
    }, {});

    const currentDate = new Date();
    const today =
        `${currentDate.getFullYear()}-` +
        `${String(currentDate.getMonth() + 1).padStart(2, '0')}-` +
        `${String(currentDate.getDate()).padStart(2, '0')}`;

    function changeMonth(offset: number) {
        const date = new Date(year, monthNumber - 1 + offset, 1);

        const nextMonth =
            `${date.getFullYear()}-` +
            `${String(date.getMonth() + 1).padStart(2, '0')}`;

        router.get(
            '/kalender-jadwal',
            { month: nextMonth },
            {
                preserveState: true,
                preserveScroll: true,
            },
        );
    }

    const statusCounts = {
        Menunggu: appointments.filter((item) => item.status === 'Menunggu')
            .length,
        'Sedang Dilayani': appointments.filter(
            (item) => item.status === 'Sedang Dilayani',
        ).length,
        Selesai: appointments.filter((item) => item.status === 'Selesai')
            .length,
        'Tidak Hadir': appointments.filter(
            (item) => item.status === 'Tidak Hadir',
        ).length,
        Dibatalkan: appointments.filter((item) => item.status === 'Dibatalkan')
            .length,
    };

    return (
        <>
            <Head title="Kalender Jadwal Admin" />

            <div className="min-h-screen space-y-6 bg-slate-50 p-4 text-slate-800 md:p-6">
                {/* Header */}
                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                    <div>
                        <div className="mb-2 flex items-center gap-2 text-sm text-slate-500">
                            <Link
                                href={dashboard()}
                                className="hover:text-blue-600"
                            >
                                Dashboard
                            </Link>
                            <span>/</span>
                            <span className="font-medium text-slate-800">
                                Kalender Jadwal
                            </span>
                        </div>

                        <h1 className="flex items-center gap-2 text-2xl font-bold">
                            <CalendarDays className="size-7 text-blue-600" />
                            Kalender Jadwal
                        </h1>

                        <p className="mt-1 text-sm text-slate-500">
                            Pantau seluruh jadwal pertemuan pasien Terapi Ori.
                        </p>
                    </div>

                    <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-3 shadow-sm">
                        <CalendarDays className="size-5 text-blue-600" />
                        <span className="text-sm font-medium">
                            {appointments.length} Pertemuan
                        </span>
                    </div>
                </div>

                {/* Ringkasan status */}
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
                    {Object.entries(statusCounts).map(([status, count]) => (
                        <div
                            key={status}
                            className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm"
                        >
                            <p className="text-xs text-slate-500">{status}</p>
                            <p className="mt-2 text-2xl font-bold">{count}</p>
                        </div>
                    ))}
                </div>

                {/* Kalender */}
                <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
                    {/* Navigasi bulan */}
                    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 p-4 md:p-5">
                        <div>
                            <h2 className="text-lg font-bold">
                                {monthNames[monthNumber - 1]} {year}
                            </h2>
                            <p className="text-sm text-slate-500">
                                Jadwal pelayanan Senin sampai Minggu
                            </p>
                        </div>

                        <div className="flex items-center gap-2">
                            <button
                                type="button"
                                onClick={() => changeMonth(-1)}
                                className="rounded-lg border border-slate-200 p-2 transition hover:bg-slate-100"
                                aria-label="Bulan sebelumnya"
                            >
                                <ChevronLeft className="size-5" />
                            </button>

                            <button
                                type="button"
                                onClick={() => changeMonth(1)}
                                className="rounded-lg border border-slate-200 p-2 transition hover:bg-slate-100"
                                aria-label="Bulan berikutnya"
                            >
                                <ChevronRight className="size-5" />
                            </button>

                            <button
                                type="button"
                                onClick={() => router.get('/kalender-jadwal')}
                                className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-blue-700"
                            >
                                Hari Ini
                            </button>
                        </div>
                    </div>

                    {/* Nama hari */}
                    <div className="grid grid-cols-7 border-b border-slate-200 bg-slate-50">
                        {dayNames.map((day) => (
                            <div
                                key={day}
                                className="border-r border-slate-200 px-1 py-3 text-center text-xs font-semibold text-slate-600 last:border-r-0 sm:text-sm"
                            >
                                <span className="hidden sm:inline">{day}</span>
                                <span className="sm:hidden">
                                    {day.slice(0, 3)}
                                </span>
                            </div>
                        ))}
                    </div>

                    {/* Isi kalender */}
                    <div className="grid grid-cols-7">
                        {calendarDays.map((day, index) => {
                            if (day === null) {
                                return (
                                    <div
                                        key={`empty-${index}`}
                                        className="min-h-20 border-r border-b border-slate-100 bg-slate-50/50 p-1 sm:min-h-28 sm:p-2"
                                    />
                                );
                            }

                            const dateKey =
                                `${year}-` +
                                `${String(monthNumber).padStart(2, '0')}-` +
                                `${String(day).padStart(2, '0')}`;

                            const dailyAppointments =
                                appointmentsByDate[dateKey] ?? [];

                            const isToday = dateKey === today;

                            return (
                                <div
                                    key={dateKey}
                                    className={`min-h-20 border-r border-b border-slate-100 p-1 sm:min-h-28 sm:p-2 ${
                                        isToday ? 'bg-blue-50/60' : ''
                                    }`}
                                >
                                    <div
                                        className={`mb-2 flex size-7 items-center justify-center rounded-full text-xs font-semibold sm:size-8 sm:text-sm ${
                                            isToday
                                                ? 'bg-blue-600 text-white'
                                                : 'text-slate-700'
                                        }`}
                                    >
                                        {day}
                                    </div>

                                    <div className="space-y-1">
                                        {dailyAppointments
                                            .slice(0, 3)
                                            .map((appointment) => (
                                                <Link
                                                    key={appointment.id}
                                                    href={`/patients/${appointment.patient_id}`}
                                                    title={`${appointment.appointment_time} - ${appointment.queue_number ?? '-'} - ${appointment.patient_name} - ${appointment.status}`}
                                                    className={`block truncate rounded-md p-1 text-[9px] font-medium transition hover:opacity-75 sm:p-2 sm:text-xs ${getStatusStyle(
                                                        appointment.status,
                                                    )}`}
                                                >
                                                    <span className="block truncate">
                                                        {appointment.appointment_time.slice(
                                                            0,
                                                            5,
                                                        )}
                                                        {' · '}
                                                        {appointment.queue_number ??
                                                            '-'}
                                                    </span>
                                                    <span className="block truncate">
                                                        {
                                                            appointment.patient_name
                                                        }
                                                    </span>
                                                </Link>
                                            ))}

                                        {dailyAppointments.length > 3 && (
                                            <p className="px-1 text-[10px] font-semibold text-slate-500 sm:text-xs">
                                                +{dailyAppointments.length - 3}{' '}
                                                lainnya
                                            </p>
                                        )}
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </div>

                {/* Legenda */}
                <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
                    <h3 className="mb-3 text-sm font-bold">
                        Keterangan Status
                    </h3>

                    <div className="flex flex-wrap gap-4 text-xs">
                        {[
                            ['Menunggu', 'bg-amber-400'],
                            ['Sedang Dilayani', 'bg-blue-400'],
                            ['Selesai', 'bg-green-500'],
                            ['Tidak Hadir', 'bg-red-500'],
                            ['Dibatalkan', 'bg-gray-400'],
                        ].map(([status, color]) => (
                            <div
                                key={status}
                                className="flex items-center gap-2"
                            >
                                <span
                                    className={`size-3 rounded-full ${color}`}
                                />
                                <span className="text-slate-600">{status}</span>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Jadwal pada bulan ini */}
                <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
                    <h3 className="mb-4 flex items-center gap-2 font-bold">
                        <UserRound className="size-5 text-blue-600" />
                        Daftar Pertemuan Bulan Ini
                    </h3>

                    {appointments.length === 0 ? (
                        <div className="py-8 text-center text-sm text-slate-500">
                            Belum ada jadwal pertemuan pada bulan ini.
                        </div>
                    ) : (
                        <div className="space-y-3">
                            {appointments.map((appointment) => (
                                <Link
                                    key={appointment.id}
                                    href={`/patients/${appointment.patient_id}`}
                                    className="flex flex-col justify-between gap-3 rounded-lg border border-slate-100 p-3 transition hover:border-blue-200 hover:bg-blue-50/50 sm:flex-row sm:items-center"
                                >
                                    <div>
                                        <p className="font-semibold">
                                            {appointment.patient_name}
                                        </p>
                                        <p className="mt-1 text-xs text-slate-500">
                                            Antrean{' '}
                                            {appointment.queue_number ?? '-'}
                                            {' · '}
                                            {appointment.appointment_date}
                                            {' · '}
                                            {appointment.appointment_time.slice(
                                                0,
                                                5,
                                            )}
                                        </p>
                                    </div>

                                    <span
                                        className={`w-fit rounded-full px-3 py-1 text-xs font-semibold ${getStatusStyle(
                                            appointment.status,
                                        )}`}
                                    >
                                        {appointment.status}
                                    </span>
                                </Link>
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </>
    );
}

AppointmentCalendar.layout = {
    breadcrumbs: [
        {
            title: 'Kalender Jadwal',
            href: '/kalender-jadwal',
        },
    ],
};
