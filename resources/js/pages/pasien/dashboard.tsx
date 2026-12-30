import { Head, Link } from '@inertiajs/react';
import {
    MidtransPaymentBox,
    PatientPaymentAction,
} from '@/components/midtrans-payment-box';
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
    qr_code_url?: string | null;
    payment_url?: string | null;
    va_bank?: string | null;
    va_number?: string | null;
    midtrans_order_id?: string | null;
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

function formatDate(date: string | null) {
    if (!date) return '—';

    const parsed = parseDate(date);

    if (!parsed) return '—';

    return parsed.toLocaleDateString('id-ID', {
        day: '2-digit',
        month: 'short',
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
            return 'bg-amber-50 text-amber-700 ring-amber-600/20';
        case 'Sedang Dilayani':
            return 'bg-blue-50 text-blue-700 ring-blue-600/20';
        case 'Selesai':
            return 'bg-emerald-50 text-emerald-700 ring-emerald-600/20';
        case 'Tidak Hadir':
            return 'bg-orange-50 text-orange-700 ring-orange-600/20';
        case 'Dibatalkan':
            return 'bg-red-50 text-red-700 ring-red-600/20';
        default:
            return 'bg-slate-100 text-slate-600 ring-slate-500/20';
    }
}

export default function PatientDashboard({ patient, appointments }: Props) {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const currentDate = new Intl.DateTimeFormat('id-ID', {
        weekday: 'long',
        day: 'numeric',
        month: 'long',
        year: 'numeric',
    }).format(new Date());

    const completedAppointments = appointments.filter(
        (appointment) => appointment.status === 'Selesai',
    );

    const upcomingAppointments = appointments
        .filter((appointment) => {
            const appointmentDate = parseDate(appointment.appointment_date);

            return (
                appointmentDate !== null &&
                appointmentDate >= today &&
                ['Menunggu', 'Sedang Dilayani'].includes(appointment.status)
            );
        })
        .sort((a, b) => {
            const dateA = `${getDateOnly(a.appointment_date)} ${a.appointment_time}`;
            const dateB = `${getDateOnly(b.appointment_date)} ${b.appointment_time}`;

            return dateA.localeCompare(dateB);
        });

    const unpaidAppointments = completedAppointments.filter(
        (appointment) =>
            !appointment.payment || appointment.payment.status !== 'Lunas',
    );

    const recentAppointments = appointments.slice(0, 3);
    const nextAppointment = upcomingAppointments[0];

    const statisticCards = [
        {
            title: 'Total Kunjungan',
            value: appointments.length,
            description: 'Seluruh kunjungan Anda',
            icon: CalendarDays,
            color: 'bg-blue-50 text-blue-700',
            accent: 'border-l-blue-600',
            label: 'Keseluruhan',
        },
        {
            title: 'Kunjungan Selesai',
            value: completedAppointments.length,
            description: 'Pertemuan yang telah selesai',
            icon: CheckCircle2,
            color: 'bg-emerald-50 text-emerald-700',
            accent: 'border-l-emerald-600',
            label: 'Berhasil',
        },
        {
            title: 'Jadwal Mendatang',
            value: upcomingAppointments.length,
            description: 'Kunjungan yang sudah terjadwal',
            icon: Clock3,
            color: 'bg-amber-50 text-amber-700',
            accent: 'border-l-amber-500',
            label: 'Terjadwal',
        },
        {
            title: 'Pembayaran Belum Dicatat',
            value: unpaidAppointments.length,
            description: 'Pertemuan selesai tanpa catatan pembayaran',
            icon: CreditCard,
            color: 'bg-orange-50 text-orange-700',
            accent: 'border-l-orange-500',
            label: 'Perlu diperhatikan',
        },
    ];

    return (
        <>
            <Head title="Dashboard Pasien - Terapi Ori" />

            <div className="min-h-screen bg-[#F5F7FB] text-slate-800">
                <main className="mx-auto max-w-[1600px] space-y-7 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
                    {/* Header Banner */}
                    <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#0F263D] via-[#173653] to-[#28547C] p-6 text-white shadow-lg shadow-[#173653]/15 sm:p-8">
                        <div className="pointer-events-none absolute -top-16 -right-16 h-56 w-56 rounded-full bg-sky-400/15 blur-3xl" />

                        <div className="relative flex flex-col justify-between gap-5 lg:flex-row lg:items-center">
                            <div className="flex items-start gap-4">
                                <div className="hidden h-14 w-20 shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-white/20 bg-white p-1 shadow-sm sm:flex">
                                    <img
                                        src="/images/terapi-ori-logo.jpg"
                                        alt="Logo Terapi Ori"
                                        className="h-full w-full rounded-xl object-cover"
                                    />
                                </div>

                                <div>
                                    <span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1 text-[11px] font-semibold tracking-wider text-sky-200 uppercase">
                                        <span className="h-2 w-2 rounded-full bg-emerald-400" />
                                        Portal Pasien Terapi Ori
                                    </span>

                                    <h1 className="mt-2.5 text-2xl font-bold tracking-tight text-white sm:text-3xl">
                                        Selamat Datang,{' '}
                                        <span className="text-sky-300">
                                            {patient.name}
                                        </span>
                                    </h1>

                                    <p className="mt-1.5 text-sm text-blue-100/90">
                                        Pantau jadwal kunjungan, nomor antrean,
                                        dan status pembayaran terapi Anda.
                                    </p>
                                </div>
                            </div>

                            <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                                <div className="flex items-center gap-3 rounded-2xl border border-white/15 bg-white/10 px-4 py-3 backdrop-blur-xs">
                                    <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/15 text-sky-200">
                                        <CalendarDays size={19} />
                                    </div>

                                    <div>
                                        <p className="text-[10px] font-semibold tracking-wider text-blue-200 uppercase">
                                            Hari ini
                                        </p>
                                        <p className="mt-0.5 text-xs font-semibold text-white sm:text-sm">
                                            {currentDate}
                                        </p>
                                    </div>
                                </div>

                                <Link
                                    href="/pendaftaran"
                                    className="inline-flex items-center justify-center gap-2 rounded-xl bg-white px-5 py-3.5 text-sm font-bold text-[#173653] shadow-sm transition hover:-translate-y-0.5 hover:bg-blue-50"
                                >
                                    <CalendarPlus size={17} />
                                    Buat Kunjungan Baru
                                    <ArrowRight size={16} />
                                </Link>
                            </div>
                        </div>
                    </section>

                    {/* Ringkasan */}
                    <section>
                        <div className="mb-4">
                            <h2 className="text-lg font-bold text-[#173653]">
                                Ringkasan Kunjungan
                            </h2>
                            <p className="mt-1 text-sm text-slate-500">
                                Informasi aktivitas dan perkembangan kunjungan
                                Anda.
                            </p>
                        </div>

                        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                            {statisticCards.map((card) => {
                                const Icon = card.icon;

                                return (
                                    <div
                                        key={card.title}
                                        className={`group rounded-2xl border border-l-4 border-slate-200 ${card.accent} bg-white p-5 shadow-sm transition duration-200 hover:-translate-y-1 hover:shadow-lg hover:shadow-slate-200/60`}
                                    >
                                        <div className="flex items-center justify-between gap-2">
                                            <p className="text-sm font-medium text-slate-500">
                                                {card.title}
                                            </p>

                                            <div
                                                className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${card.color}`}
                                            >
                                                <Icon size={21} />
                                            </div>
                                        </div>

                                        <p className="mt-5 text-3xl font-bold tracking-tight text-[#173653]">
                                            {card.value.toLocaleString('id-ID')}
                                        </p>

                                        <p className="mt-1.5 text-xs text-slate-400">
                                            {card.description}
                                        </p>
                                    </div>
                                );
                            })}
                        </div>
                    </section>

                    {/* Jadwal Mendatang */}
                    <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
                        <div className="flex flex-col justify-between gap-3 border-b border-slate-100 p-5 sm:flex-row sm:items-center sm:p-6">
                            <div>
                                <div className="flex items-center gap-3">
                                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-[#1E4770]">
                                        <CalendarCheck size={21} />
                                    </div>

                                    <h2 className="text-lg font-bold text-[#173653]">
                                        Jadwal Kunjungan Mendatang
                                    </h2>
                                </div>

                                <p className="mt-3 text-sm text-slate-500">
                                    Informasi jadwal terapi Anda berikutnya.
                                </p>
                            </div>

                            <span className="rounded-xl bg-slate-50 px-4 py-2.5 text-xs font-semibold text-slate-600">
                                {upcomingAppointments.length} jadwal aktif
                            </span>
                        </div>

                        <div className="p-5 sm:p-6">
                            {nextAppointment ? (
                                <div className="flex flex-col gap-5 rounded-2xl border border-blue-100 bg-[#F8FAFD] p-5 sm:flex-row sm:items-center sm:justify-between">
                                    <div className="flex items-start gap-4">
                                        <div className="flex h-16 w-16 shrink-0 flex-col items-center justify-center rounded-xl bg-[#173653] text-white shadow-sm">
                                            <span className="text-2xl leading-none font-bold">
                                                {parseDate(
                                                    nextAppointment.appointment_date,
                                                )?.getDate() ?? '—'}
                                            </span>

                                            <span className="mt-1 text-[10px] font-semibold uppercase">
                                                {parseDate(
                                                    nextAppointment.appointment_date,
                                                )?.toLocaleDateString('id-ID', {
                                                    month: 'short',
                                                }) ?? ''}
                                            </span>
                                        </div>

                                        <div>
                                            <p className="font-bold text-[#173653]">
                                                {formatDate(
                                                    nextAppointment.appointment_date,
                                                )}
                                            </p>

                                            <p className="mt-1 text-sm text-slate-500">
                                                Pukul{' '}
                                                {nextAppointment.appointment_time.slice(
                                                    0,
                                                    5,
                                                )}{' '}
                                                WIB
                                            </p>

                                            <p className="mt-2 text-sm font-semibold text-[#1E4770]">
                                                Nomor antrean:{' '}
                                                {nextAppointment.queue_number ??
                                                    '—'}
                                            </p>
                                        </div>
                                    </div>

                                    <span
                                        className={`inline-flex w-fit items-center rounded-full px-3 py-1.5 text-xs font-semibold ring-1 ring-inset ${statusStyle(nextAppointment.status)}`}
                                    >
                                        {nextAppointment.status}
                                    </span>
                                </div>
                            ) : (
                                <div className="rounded-2xl bg-[#F8FAFD] px-5 py-12 text-center">
                                    <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-50 text-[#527092]">
                                        <CalendarDays size={27} />
                                    </div>

                                    <h3 className="mt-4 font-bold text-[#173653]">
                                        Belum Ada Jadwal Mendatang
                                    </h3>

                                    <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-slate-500">
                                        Anda belum memiliki kunjungan yang
                                        terjadwal. Silakan buat pendaftaran jika
                                        ingin melakukan kunjungan terapi.
                                    </p>

                                    <Link
                                        href="/pendaftaran"
                                        className="mt-5 inline-flex items-center gap-2 rounded-xl bg-[#173653] px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-[#234D75]"
                                    >
                                        <CalendarPlus size={17} />
                                        Daftar Kunjungan
                                    </Link>
                                </div>
                            )}
                        </div>
                    </section>

                    {/* Kunjungan Terbaru */}
                    <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
                        <div className="flex flex-col justify-between gap-3 border-b border-slate-100 p-5 sm:flex-row sm:items-center sm:p-6">
                            <div>
                                <div className="flex items-center gap-3">
                                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-[#1E4770]">
                                        <History size={21} />
                                    </div>

                                    <h2 className="text-lg font-bold text-[#173653]">
                                        Kunjungan Terbaru
                                    </h2>
                                </div>

                                <p className="mt-3 text-sm text-slate-500">
                                    Tiga informasi kunjungan terakhir Anda.
                                </p>
                            </div>

                            <Link
                                href="/dashboard-pasien/riwayat-kunjungan"
                                className="inline-flex items-center gap-2 self-start rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-bold text-[#1E4770] transition hover:border-blue-200 hover:bg-blue-50 sm:self-center"
                            >
                                Lihat Semua
                                <ArrowRight size={15} />
                            </Link>
                        </div>

                        <div className="divide-y divide-slate-100">
                            {recentAppointments.length > 0 ? (
                                recentAppointments.map((appointment) => (
                                    <div
                                        key={appointment.id}
                                        className="p-5 transition hover:bg-blue-50/30 sm:p-6"
                                    >
                                        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                                            <div className="flex items-start gap-3">
                                                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-[#1E4770]">
                                                    <CalendarDays size={21} />
                                                </div>

                                                <div>
                                                    <p className="font-bold text-[#173653]">
                                                        {formatDate(
                                                            appointment.appointment_date,
                                                        )}
                                                    </p>

                                                    <p className="mt-1 text-sm text-slate-500">
                                                        Pukul{' '}
                                                        {appointment.appointment_time.slice(
                                                            0,
                                                            5,
                                                        )}
                                                    </p>

                                                    <p className="mt-1 text-xs font-semibold text-slate-500">
                                                        Nomor antrean:{' '}
                                                        {appointment.queue_number ??
                                                            '—'}
                                                    </p>
                                                </div>
                                            </div>

                                            <span
                                                className={`inline-flex w-fit items-center rounded-full px-3 py-1.5 text-xs font-semibold ring-1 ring-inset ${statusStyle(appointment.status)}`}
                                            >
                                                {appointment.status}
                                            </span>
                                        </div>

                                        <div className="mt-5 rounded-2xl border border-slate-200 bg-[#F8FAFD] p-4 sm:p-5">
                                            <div className="flex items-center gap-2 text-sm font-bold text-[#173653]">
                                                <CreditCard size={17} />
                                                Informasi Pembayaran
                                            </div>

                                            {appointment.payment ? (
                                                <div className="mt-4 space-y-3 text-sm">
                                                    <div className="flex flex-wrap justify-between gap-2">
                                                        <span className="text-slate-500">
                                                            Jumlah pembayaran
                                                        </span>

                                                        <span className="font-bold text-[#173653]">
                                                            {formatCurrency(
                                                                appointment
                                                                    .payment
                                                                    .amount,
                                                            )}
                                                        </span>
                                                    </div>

                                                    <div className="flex flex-wrap justify-between gap-2">
                                                        <span className="text-slate-500">
                                                            Metode pembayaran
                                                        </span>

                                                        <span className="font-semibold text-slate-700">
                                                            {
                                                                appointment
                                                                    .payment
                                                                    .method
                                                            }
                                                        </span>
                                                    </div>

                                                    <div className="flex flex-wrap justify-between gap-2">
                                                        <span className="text-slate-500">
                                                            Status pembayaran
                                                        </span>

                                                        <span
                                                            className={`font-semibold ${
                                                                appointment
                                                                    .payment
                                                                    .status ===
                                                                'Lunas'
                                                                    ? 'text-emerald-700'
                                                                    : appointment
                                                                            .payment
                                                                            .status ===
                                                                        'Belum Dibayar'
                                                                      ? 'text-amber-700'
                                                                      : 'text-red-700'
                                                            }`}
                                                        >
                                                            {
                                                                appointment
                                                                    .payment
                                                                    .status
                                                            }
                                                        </span>
                                                    </div>

                                                    <MidtransPaymentBox
                                                        payment={
                                                            appointment.payment
                                                        }
                                                    />

                                                    <PatientPaymentAction
                                                        appointmentId={
                                                            appointment.id
                                                        }
                                                        appointmentStatus={
                                                            appointment.status
                                                        }
                                                        payment={
                                                            appointment.payment
                                                        }
                                                    />

                                                    {appointment.payment
                                                        .receipt_number && (
                                                        <div className="border-t border-slate-200 pt-4">
                                                            <div className="mb-3 flex flex-wrap justify-between gap-2">
                                                                <span className="text-slate-500">
                                                                    Nomor
                                                                    kuitansi
                                                                </span>

                                                                <span className="font-semibold text-[#173653]">
                                                                    {
                                                                        appointment
                                                                            .payment
                                                                            .receipt_number
                                                                    }
                                                                </span>
                                                            </div>

                                                            <Link
                                                                href={`/payments/${appointment.payment.id}/receipt`}
                                                                className="inline-flex items-center gap-2 rounded-xl bg-[#173653] px-4 py-2.5 text-xs font-semibold text-white shadow-sm transition hover:bg-[#234D75]"
                                                            >
                                                                <ReceiptText
                                                                    size={16}
                                                                />
                                                                Lihat Kuitansi
                                                                <ArrowRight
                                                                    size={14}
                                                                />
                                                            </Link>
                                                        </div>
                                                    )}
                                                </div>
                                            ) : (
                                                <>
                                                    <p className="mt-2 text-sm leading-relaxed text-slate-500">
                                                        {appointment.status ===
                                                        'Selesai'
                                                            ? 'Pembayaran untuk kunjungan ini belum dicatat.'
                                                            : [
                                                                    'Tidak Hadir',
                                                                    'Dibatalkan',
                                                                ].includes(
                                                                    appointment.status,
                                                                )
                                                              ? 'Tidak ada tagihan untuk kunjungan ini.'
                                                              : 'Pembayaran dilakukan setelah kunjungan selesai.'}
                                                    </p>

                                                    <PatientPaymentAction
                                                        appointmentId={
                                                            appointment.id
                                                        }
                                                        appointmentStatus={
                                                            appointment.status
                                                        }
                                                        payment={null}
                                                    />
                                                </>
                                            )}
                                        </div>
                                    </div>
                                ))
                            ) : (
                                <div className="px-5 py-14 text-center">
                                    <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-50 text-[#527092]">
                                        <History size={27} />
                                    </div>

                                    <h3 className="mt-4 font-bold text-[#173653]">
                                        Belum Ada Kunjungan
                                    </h3>

                                    <p className="mt-2 text-sm text-slate-500">
                                        Informasi kunjungan Anda akan
                                        ditampilkan di sini.
                                    </p>

                                    <Link
                                        href="/pendaftaran"
                                        className="mt-5 inline-flex items-center gap-2 rounded-xl bg-[#173653] px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-[#234D75]"
                                    >
                                        <CalendarPlus size={17} />
                                        Buat Pendaftaran
                                    </Link>
                                </div>
                            )}
                        </div>

                        {appointments.length > 3 && (
                            <div className="border-t border-slate-100 bg-[#F8FAFD] p-4 text-center">
                                <Link
                                    href="/dashboard-pasien/riwayat-kunjungan"
                                    className="inline-flex items-center gap-2 text-sm font-bold text-[#1E4770] transition hover:text-[#173653]"
                                >
                                    Lihat Seluruh Riwayat
                                    <ArrowRight size={16} />
                                </Link>
                            </div>
                        )}
                    </section>

                    {/* Informasi Profil */}
                    <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
                        <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
                            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-[#1E4770]">
                                <UserRound size={22} />
                            </div>

                            <div className="flex-1">
                                <h3 className="font-bold text-[#173653]">
                                    Pastikan Data Profil Anda Terbaru
                                </h3>

                                <p className="mt-1 text-sm leading-relaxed text-slate-500">
                                    Pastikan nama, nomor WhatsApp, dan informasi
                                    pribadi Anda selalu benar agar proses
                                    pelayanan berjalan dengan lancar.
                                </p>

                                <Link
                                    href="/profil-pasien"
                                    className="mt-4 inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-bold text-[#1E4770] transition hover:border-blue-200 hover:bg-blue-50"
                                >
                                    <UserRound size={15} />
                                    Periksa Profil Saya
                                    <ArrowRight size={14} />
                                </Link>
                            </div>
                        </div>
                    </section>

                    {/* Informasi Layanan */}
                    <section className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-[#173653] to-[#28547C] p-6 text-white shadow-lg shadow-[#173653]/15 sm:p-7">
                        <div className="absolute -top-10 -right-8 h-44 w-44 rounded-full border-[24px] border-white/5" />
                        <div className="absolute right-24 -bottom-16 h-36 w-36 rounded-full bg-white/5" />

                        <div className="relative flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                            <div className="flex items-start gap-4">
                                <div className="rounded-xl bg-white/15 p-3">
                                    <HeartPulse size={26} />
                                </div>

                                <div>
                                    <h3 className="text-lg font-bold">
                                        Terapi Ori Siap Membantu Anda
                                    </h3>

                                    <p className="mt-2 max-w-xl text-sm leading-relaxed text-blue-100">
                                        Jika membutuhkan bantuan atau informasi
                                        mengenai layanan, silakan kunjungi Pusat
                                        Bantuan.
                                    </p>
                                </div>
                            </div>

                            <Link
                                href="/dashboard-pasien/bantuan"
                                className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-bold text-[#173653] transition hover:bg-blue-50"
                            >
                                Pusat Bantuan
                                <ArrowRight size={16} />
                            </Link>
                        </div>
                    </section>

                    <footer className="border-t border-slate-200 py-5 text-center text-xs text-slate-400">
                        © {new Date().getFullYear()} Terapi Ori. Sistem
                        Informasi Klinik.
                    </footer>
                </main>
            </div>
        </>
    );
}
