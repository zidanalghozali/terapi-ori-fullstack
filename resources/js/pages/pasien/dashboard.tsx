import { Head, Link } from '@inertiajs/react';
import {
    CalendarDays,
    CalendarPlus,
    CheckCircle2,
    Clock3,
    CreditCard,
    History,
    HeartPulse,
    ReceiptText,
    ArrowRight,
    UserRound,
    CalendarCheck,
} from 'lucide-react';

interface Patient {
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
    return date.includes('T')
        ? date.split('T')[0]
        : date.split(' ')[0];
}

function parseDate(date: string) {
    const [year, month, day] = getDateOnly(date).split('-').map(Number);

    if (!year || !month || !day) return null;

    const parsed = new Date(year, month - 1, day);

    return Number.isNaN(parsed.getTime()) ? null : parsed;
}

function formatDate(date: string | null) {
    if (!date) return '-';

    const parsed = parseDate(date);

    if (!parsed) return '-';

    return parsed.toLocaleDateString('id-ID', {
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

export default function PatientDashboard({ patient, appointments }: Props) {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const completedAppointments = appointments.filter(
        (appointment) => appointment.status === 'Selesai',
    );

    const upcomingAppointments = appointments.filter((appointment) => {
        const appointmentDate = parseDate(appointment.appointment_date);

        return (
            appointmentDate !== null &&
            appointmentDate >= today &&
            ['Menunggu', 'Sedang Dilayani'].includes(appointment.status)
        );
    }).sort((a, b) => {
        const dateA = `${getDateOnly(a.appointment_date)} ${a.appointment_time}`;
        const dateB = `${getDateOnly(b.appointment_date)} ${b.appointment_time}`;

        return dateA.localeCompare(dateB);
    });

    const unpaidAppointments = completedAppointments.filter(
        (appointment) => !appointment.payment,
    );

    const recentAppointments = appointments.slice(0, 3);

    const nextAppointment = upcomingAppointments[0];

    return (
        <>
            <Head title="Dashboard Pasien - Terapi Ori" />

            <div className="mx-auto max-w-7xl space-y-7">

                {/* SAPAAN */}
                <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-blue-700 via-blue-700 to-indigo-800 p-6 text-white shadow-lg sm:p-9">
                    <div className="pointer-events-none absolute -right-12 -top-20 h-64 w-64 rounded-full bg-white/10" />
                    <div className="pointer-events-none absolute -bottom-28 right-36 h-64 w-64 rounded-full bg-blue-400/20" />

                    <div className="relative z-10 max-w-2xl">
                        <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1.5 text-xs font-semibold text-blue-50">
                            <HeartPulse size={15} />
                            Portal Pasien Terapi Ori
                        </div>

                        <p className="text-sm font-medium text-blue-100">
                            Selamat datang,
                        </p>

                        <h1 className="mt-2 text-2xl font-bold tracking-tight sm:text-4xl">
                            {patient.name}
                        </h1>

                        <p className="mt-3 max-w-lg text-sm leading-relaxed text-blue-100 sm:text-base">
                            Pantau jadwal, riwayat kunjungan, dan informasi
                            layanan terapi Anda melalui satu tempat.
                        </p>

                        <Link
                            href="/pendaftaran"
                            className="mt-7 inline-flex items-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-bold text-blue-700 shadow-sm transition hover:bg-blue-50"
                        >
                            <CalendarPlus size={18} />
                            Buat Kunjungan Baru
                            <ArrowRight size={16} />
                        </Link>
                    </div>

                    <div className="absolute bottom-7 right-8 hidden text-white/15 sm:block">
                        <HeartPulse size={125} strokeWidth={1} />
                    </div>
                </section>

                {/* RINGKASAN */}
                <section>
                    <div className="mb-4">
                        <h2 className="text-lg font-bold text-slate-900">
                            Ringkasan Kunjungan
                        </h2>
                        <p className="mt-1 text-sm text-slate-500">
                            Informasi aktivitas kunjungan Anda.
                        </p>
                    </div>

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">

                        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                            <div className="flex items-center justify-between">
                                <div className="rounded-xl bg-blue-50 p-3 text-blue-700">
                                    <CalendarDays size={22} />
                                </div>
                                <span className="text-xs font-medium text-slate-400">
                                    Keseluruhan
                                </span>
                            </div>

                            <p className="mt-5 text-3xl font-bold text-slate-900">
                                {appointments.length}
                            </p>
                            <p className="mt-1 text-sm text-slate-500">
                                Total Kunjungan
                            </p>
                        </div>

                        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                            <div className="flex items-center justify-between">
                                <div className="rounded-xl bg-emerald-50 p-3 text-emerald-700">
                                    <CheckCircle2 size={22} />
                                </div>
                                <span className="text-xs font-medium text-slate-400">
                                    Berhasil
                                </span>
                            </div>

                            <p className="mt-5 text-3xl font-bold text-slate-900">
                                {completedAppointments.length}
                            </p>
                            <p className="mt-1 text-sm text-slate-500">
                                Kunjungan Selesai
                            </p>
                        </div>

                        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                            <div className="flex items-center justify-between">
                                <div className="rounded-xl bg-amber-50 p-3 text-amber-700">
                                    <Clock3 size={22} />
                                </div>
                                <span className="text-xs font-medium text-slate-400">
                                    Terjadwal
                                </span>
                            </div>

                            <p className="mt-5 text-3xl font-bold text-slate-900">
                                {upcomingAppointments.length}
                            </p>
                            <p className="mt-1 text-sm text-slate-500">
                                Kunjungan Mendatang
                            </p>
                        </div>

                        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                            <div className="flex items-center justify-between">
                                <div className="rounded-xl bg-orange-50 p-3 text-orange-700">
                                    <CreditCard size={22} />
                                </div>
                                <span className="text-xs font-medium text-slate-400">
                                    Perlu diperhatikan
                                </span>
                            </div>

                            <p className="mt-5 text-3xl font-bold text-slate-900">
                                {unpaidAppointments.length}
                            </p>
                            <p className="mt-1 text-sm text-slate-500">
                                Pembayaran Belum Dicatat
                            </p>
                        </div>

                    </div>
                </section>

                {/* JADWAL MENDATANG */}
                <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
                    <div className="flex flex-col justify-between gap-3 border-b border-slate-100 p-5 sm:flex-row sm:items-center sm:p-6">
                        <div>
                            <h2 className="text-lg font-bold text-slate-900">
                                Jadwal Kunjungan Mendatang
                            </h2>
                            <p className="mt-1 text-sm text-slate-500">
                                Informasi jadwal terapi Anda berikutnya.
                            </p>
                        </div>

                        <CalendarCheck className="text-blue-600" size={25} />
                    </div>

                    <div className="p-5 sm:p-6">
                        {nextAppointment ? (
                            <div className="flex flex-col gap-5 rounded-2xl border border-blue-100 bg-blue-50/70 p-5 sm:flex-row sm:items-center sm:justify-between">
                                <div className="flex items-start gap-4">
                                    <div className="flex h-14 w-14 shrink-0 flex-col items-center justify-center rounded-xl bg-blue-700 text-white">
                                        <span className="text-xl font-bold leading-none">
                                            {parseDate(nextAppointment.appointment_date)?.getDate() ?? '-'}
                                        </span>
                                        <span className="mt-1 text-[10px] font-semibold uppercase">
                                            {parseDate(nextAppointment.appointment_date)?.toLocaleDateString('id-ID', { month: 'short' }) ?? ''}
                                        </span>
                                    </div>

                                    <div>
                                        <p className="font-bold text-slate-900">
                                            {formatDate(nextAppointment.appointment_date)}
                                        </p>

                                        <p className="mt-1 text-sm text-slate-600">
                                            Pukul {nextAppointment.appointment_time.slice(0, 5)} WIB
                                        </p>

                                        <p className="mt-1 text-sm font-medium text-blue-700">
                                            Antrean: {nextAppointment.queue_number ?? '-'}
                                        </p>
                                    </div>
                                </div>

                                <span className={`inline-flex w-fit items-center rounded-full px-3 py-1.5 text-xs font-bold ring-1 ${statusStyle(nextAppointment.status)}`}>
                                    {nextAppointment.status}
                                </span>
                            </div>
                        ) : (
                            <div className="rounded-2xl bg-slate-50 px-5 py-9 text-center">
                                <CalendarDays className="mx-auto text-slate-300" size={36} />

                                <h3 className="mt-3 font-bold text-slate-800">
                                    Belum Ada Jadwal Mendatang
                                </h3>

                                <p className="mx-auto mt-2 max-w-md text-sm text-slate-500">
                                    Anda belum memiliki kunjungan yang terjadwal.
                                    Silakan buat pendaftaran jika ingin melakukan kunjungan terapi.
                                </p>

                                <Link
                                    href="/pendaftaran"
                                    className="mt-5 inline-flex items-center gap-2 rounded-xl bg-blue-700 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-800"
                                >
                                    <CalendarPlus size={17} />
                                    Daftar Kunjungan
                                </Link>
                            </div>
                        )}
                    </div>
                </section>

                {/* KUNJUNGAN TERBARU */}
                <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
                    <div className="flex flex-col justify-between gap-3 border-b border-slate-100 p-5 sm:flex-row sm:items-center sm:p-6">
                        <div>
                            <h2 className="text-lg font-bold text-slate-900">
                                Kunjungan Terbaru
                            </h2>
                            <p className="mt-1 text-sm text-slate-500">
                                Tiga informasi kunjungan terakhir Anda.
                            </p>
                        </div>

                        <Link
                            href="/dashboard-pasien/riwayat-kunjungan"
                            className="inline-flex items-center gap-2 text-sm font-semibold text-blue-700 hover:text-blue-800"
                        >
                            Lihat Semua
                            <ArrowRight size={16} />
                        </Link>
                    </div>

                    <div className="divide-y divide-slate-100">
                        {recentAppointments.length > 0 ? (
                            recentAppointments.map((appointment) => (
                                <div
                                    key={appointment.id}
                                    className="p-5 transition hover:bg-slate-50/70 sm:p-6"
                                >
                                    <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                                        <div className="flex items-start gap-3">
                                            <div className="rounded-xl bg-slate-100 p-3 text-slate-600">
                                                <CalendarDays size={21} />
                                            </div>

                                            <div>
                                                <p className="font-bold text-slate-900">
                                                    {formatDate(appointment.appointment_date)}
                                                </p>

                                                <p className="mt-1 text-sm text-slate-500">
                                                    Pukul {appointment.appointment_time.slice(0, 5)}
                                                </p>

                                                <p className="mt-1 text-xs font-medium text-slate-500">
                                                    Antrean: {appointment.queue_number ?? '-'}
                                                </p>
                                            </div>
                                        </div>

                                        <span className={`inline-flex w-fit items-center rounded-full px-3 py-1.5 text-xs font-bold ring-1 ${statusStyle(appointment.status)}`}>
                                            {appointment.status}
                                        </span>
                                    </div>

                                    <div className="mt-4 rounded-xl bg-slate-50 p-4">
                                        <div className="flex items-center gap-2 text-sm font-semibold text-slate-700">
                                            <CreditCard size={17} />
                                            Informasi Pembayaran
                                        </div>

                                        {appointment.payment ? (
                                            <div className="mt-3 space-y-2 text-sm text-slate-600">
                                                <div className="flex flex-wrap justify-between gap-2">
                                                    <span>Jumlah pembayaran</span>
                                                    <span className="font-bold text-slate-900">
                                                        {formatCurrency(appointment.payment.amount)}
                                                    </span>
                                                </div>

                                                <div className="flex flex-wrap justify-between gap-2">
                                                    <span>Metode pembayaran</span>
                                                    <span className="font-medium text-slate-800">
                                                        {appointment.payment.method}
                                                    </span>
                                                </div>

                                                <div className="flex flex-wrap justify-between gap-2">
                                                    <span>Status pembayaran</span>
                                                    <span className="font-semibold text-emerald-700">
                                                        {appointment.payment.status}
                                                    </span>
                                                </div>

                                                {appointment.payment.receipt_number && (
                                                    <div className="border-t border-slate-200 pt-3">
                                                        <div className="mb-3 flex flex-wrap justify-between gap-2">
                                                            <span>Nomor kuitansi</span>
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
                                            <p className="mt-2 text-sm leading-relaxed text-slate-500">
                                                {appointment.status === 'Selesai'
                                                    ? 'Pembayaran untuk kunjungan ini belum dicatat.'
                                                    : ['Tidak Hadir', 'Dibatalkan'].includes(appointment.status)
                                                        ? 'Tidak ada tagihan untuk kunjungan ini.'
                                                        : 'Pembayaran dilakukan setelah kunjungan selesai.'}
                                            </p>
                                        )}
                                    </div>
                                </div>
                            ))
                        ) : (
                            <div className="px-5 py-12 text-center">
                                <History className="mx-auto text-slate-300" size={38} />

                                <h3 className="mt-3 font-bold text-slate-800">
                                    Belum Ada Kunjungan
                                </h3>

                                <p className="mt-2 text-sm text-slate-500">
                                    Informasi kunjungan Anda akan ditampilkan di sini.
                                </p>

                                <Link
                                    href="/pendaftaran"
                                    className="mt-5 inline-flex items-center gap-2 rounded-xl bg-blue-700 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-800"
                                >
                                    <CalendarPlus size={17} />
                                    Buat Pendaftaran
                                </Link>
                            </div>
                        )}
                    </div>

                    {appointments.length > 3 && (
                        <div className="border-t border-slate-100 p-4 text-center">
                            <Link
                                href="/dashboard-pasien/riwayat-kunjungan"
                                className="inline-flex items-center gap-2 text-sm font-bold text-blue-700 hover:text-blue-800"
                            >
                                Lihat Seluruh Riwayat
                                <ArrowRight size={16} />
                            </Link>
                        </div>
                    )}
                </section>

                {/* INFORMASI PENTING */}
                <section className="rounded-2xl border border-blue-100 bg-blue-50/70 p-5 sm:p-6">
                    <div className="flex items-start gap-3">
                        <div className="rounded-xl bg-white p-3 text-blue-700 shadow-sm">
                            <UserRound size={21} />
                        </div>

                        <div>
                            <h3 className="font-bold text-slate-900">
                                Pastikan Data Profil Anda Terbaru
                            </h3>

                            <p className="mt-1 text-sm leading-relaxed text-slate-600">
                                Pastikan nama, nomor WhatsApp, dan informasi
                                pribadi Anda selalu benar agar proses pelayanan
                                berjalan dengan lancar.
                            </p>

                            <Link
                                href="/profil-pasien"
                                className="mt-3 inline-flex items-center gap-2 text-sm font-bold text-blue-700 hover:text-blue-800"
                            >
                                Periksa Profil Saya
                                <ArrowRight size={16} />
                            </Link>
                        </div>
                    </div>
                </section>

            </div>
        </>
    );
}
