import { Head, Link, useForm, usePage } from '@inertiajs/react';
import { login } from '@/routes';
import { useEffect, useState } from 'react';
import {
    CalendarDays,
    CheckCircle2,
    Clock3,
    HeartPulse,
    Menu,
    ShieldCheck,
    UserRound,
    X,
} from 'lucide-react';

interface ScheduleResponse {
    availableTimes: string[];
    message: string;
}

interface PageProps {
    auth: {
        user: {
            id: number;
            name: string;
            email: string;
            role: string;
        } | null;
    };
    patientProfile: {
        name: string;
        whatsapp: string;
        gender: string;
        birth_date: string;
        address: string;
    } | null;
}

export default function Pendaftaran() {
    const { auth, patientProfile } = usePage().props as unknown as PageProps;

    const isPatientLoggedIn =
        Boolean(auth.user) && auth.user?.role !== 'admin';

    const [successMessage, setSuccessMessage] = useState('');
    const [availableTimes, setAvailableTimes] = useState<string[]>([]);
    const [loadingSchedule, setLoadingSchedule] = useState(false);
    const [scheduleMessage, setScheduleMessage] = useState(
        'Silakan pilih tanggal kunjungan terlebih dahulu.',
    );
    const [menuTerbuka, setMenuTerbuka] = useState(false);

    const form = useForm({
        complaint: '',
        appointment_date: '',
        appointment_time: '',
        consent: false,
    });

    const today = new Date();

    const minimumDate = [
        today.getFullYear(),
        String(today.getMonth() + 1).padStart(2, '0'),
        String(today.getDate()).padStart(2, '0'),
    ].join('-');

    const sessionOne = [
        '16:00',
        '16:15',
        '16:30',
        '16:45',
        '17:00',
        '17:15',
    ];

    const sessionTwo = [
        '20:00',
        '20:15',
        '20:30',
        '20:45',
        '21:00',
        '21:15',
        '21:30',
        '21:45',
    ];

    const inputClass =
        'w-full min-w-0 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-800 placeholder:text-slate-400 outline-none transition focus:border-[#173653] focus:ring-2 focus:ring-[#173653]/10 disabled:bg-slate-50 sm:text-sm';

    const labelClass =
        'mb-2 block text-sm font-semibold text-slate-700';

    useEffect(() => {
        const selectedDate = form.data.appointment_date;

        if (!selectedDate) {
            setAvailableTimes([]);
            setScheduleMessage(
                'Silakan pilih tanggal kunjungan terlebih dahulu.',
            );
            setLoadingSchedule(false);
            return;
        }

        const controller = new AbortController();

        async function checkSchedule() {
            setLoadingSchedule(true);
            setAvailableTimes([]);
            setScheduleMessage('Sedang memeriksa jadwal...');

            try {
                const response = await fetch(
                    `/jadwal/tersedia?date=${encodeURIComponent(selectedDate)}`,
                    {
                        headers: {
                            Accept: 'application/json',
                        },
                        signal: controller.signal,
                    },
                );

                if (!response.ok) {
                    throw new Error('Gagal mengambil jadwal.');
                }

                const result: ScheduleResponse = await response.json();

                setAvailableTimes(result.availableTimes);
                setScheduleMessage(result.message);
            } catch (error) {
                if (error instanceof Error && error.name === 'AbortError') {
                    return;
                }

                setAvailableTimes([]);
                setScheduleMessage(
                    'Tidak dapat memeriksa jadwal. Silakan coba kembali.',
                );
            } finally {
                if (!controller.signal.aborted) {
                    setLoadingSchedule(false);
                }
            }
        }

        checkSchedule();

        return () => controller.abort();
    }, [form.data.appointment_date]);

    function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
        e.preventDefault();
        setSuccessMessage('');

        form.post('/pendaftaran', {
            onSuccess: () => {
                setSuccessMessage(
                    'Pendaftaran berhasil! Jadwal kunjungan dan nomor antrean sudah tersimpan.',
                );

                form.reset(
                    'complaint',
                    'appointment_date',
                    'appointment_time',
                    'consent',
                );
            },
        });
    }

    const dashboardUrl = auth.user
        ? isPatientLoggedIn
            ? '/dashboard-pasien'
            : '/dashboard'
        : login();

    const dashboardLabel = auth.user
        ? isPatientLoggedIn
            ? 'Dashboard Pasien'
            : 'Dashboard Admin'
        : 'Login Admin / Pasien';

    return (
        <>
            <Head title="Pendaftaran Kunjungan - Terapi Ori" />

            <div className="min-h-screen overflow-x-hidden bg-[#F5F7FB] text-slate-800">
                <header className="sticky top-0 z-50 border-b border-slate-200/80 bg-white/95 shadow-sm backdrop-blur">
                    <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6">
                        <Link
                            href="/"
                            className="flex items-center gap-3"
                            onClick={() => setMenuTerbuka(false)}
                        >
                            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#173653] text-lg font-bold text-white shadow-sm">
                                TO
                            </div>

                            <div>
                                <h1 className="text-lg font-bold tracking-tight text-[#173653]">
                                    Terapi Ori
                                </h1>
                                <p className="text-xs text-slate-500">
                                    Layanan Terapi Profesional
                                </p>
                            </div>
                        </Link>

                        <nav className="hidden items-center gap-8 text-sm font-medium md:flex">
                            <Link href="/" className="text-slate-600 transition hover:text-[#173653]">
                                Beranda
                            </Link>
                            <Link href="/tentang-kami" className="text-slate-600 transition hover:text-[#173653]">
                                Tentang Kami
                            </Link>
                            <Link href="/jadwal" className="text-slate-600 transition hover:text-[#173653]">
                                Jadwal
                            </Link>
                            <Link href="/pendaftaran" className="font-semibold text-[#173653]">
                                Pendaftaran
                            </Link>
                        </nav>

                        <Link
                            href={dashboardUrl}
                            className="hidden items-center rounded-xl bg-[#173653] px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#102A42] md:inline-flex"
                        >
                            {dashboardLabel}
                        </Link>

                        <button
                            type="button"
                            onClick={() => setMenuTerbuka(!menuTerbuka)}
                            aria-label={menuTerbuka ? 'Tutup menu' : 'Buka menu'}
                            aria-expanded={menuTerbuka}
                            className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 text-[#173653] transition hover:bg-slate-50 md:hidden"
                        >
                            {menuTerbuka ? (
                                <X className="size-5" />
                            ) : (
                                <Menu className="size-5" />
                            )}
                        </button>
                    </div>

                    {menuTerbuka && (
                        <nav className="border-t border-slate-200 bg-white px-4 py-4 shadow-lg md:hidden">
                            <div className="flex flex-col gap-1">
                                <Link href="/" onClick={() => setMenuTerbuka(false)} className="rounded-xl px-4 py-3 text-sm font-medium text-slate-600 transition hover:bg-slate-50">
                                    Beranda
                                </Link>
                                <Link href="/tentang-kami" onClick={() => setMenuTerbuka(false)} className="rounded-xl px-4 py-3 text-sm font-medium text-slate-600 transition hover:bg-slate-50">
                                    Tentang Kami
                                </Link>
                                <Link href="/jadwal" onClick={() => setMenuTerbuka(false)} className="rounded-xl px-4 py-3 text-sm font-medium text-slate-600 transition hover:bg-slate-50">
                                    Jadwal
                                </Link>
                                <Link href="/pendaftaran" onClick={() => setMenuTerbuka(false)} className="rounded-xl bg-[#173653]/5 px-4 py-3 text-sm font-semibold text-[#173653]">
                                    Pendaftaran
                                </Link>
                                <Link
                                    href={dashboardUrl}
                                    onClick={() => setMenuTerbuka(false)}
                                    className="mt-2 rounded-xl bg-[#173653] px-4 py-3 text-center text-sm font-semibold text-white transition hover:bg-[#102A42]"
                                >
                                    {dashboardLabel}
                                </Link>
                            </div>
                        </nav>
                    )}
                </header>

                <main className="px-4 py-8 sm:px-6 sm:py-10">
                    <div className="mx-auto max-w-4xl">
                        <div className="mb-8 rounded-2xl bg-[#173653] px-6 py-8 text-white shadow-sm sm:px-9 sm:py-10">
                            <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
                                <div>
                                    <div className="mb-3 inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1.5 text-xs font-semibold text-blue-100">
                                        <HeartPulse className="size-4" />
                                        Layanan Terapi Ori
                                    </div>

                                    <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
                                        Pendaftaran Kunjungan
                                    </h1>

                                    <p className="mt-3 max-w-xl text-sm leading-6 text-blue-100 sm:text-base">
                                        Silakan periksa informasi profil Anda,
                                        lalu pilih tanggal dan waktu kunjungan
                                        yang tersedia.
                                    </p>
                                </div>

                                <div className="hidden h-20 w-20 shrink-0 items-center justify-center rounded-2xl bg-white/10 sm:flex">
                                    <CalendarDays className="size-10 text-white" />
                                </div>
                            </div>
                        </div>

                        <div className="mb-6 grid gap-4 sm:grid-cols-3">
                            <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
                                <div className="mb-3 flex size-10 items-center justify-center rounded-xl bg-blue-50 text-[#173653]">
                                    <CalendarDays className="size-5" />
                                </div>
                                <p className="text-sm font-semibold text-slate-800">
                                    Setiap Hari
                                </p>
                                <p className="mt-1 text-xs text-slate-500">
                                    Senin sampai Minggu
                                </p>
                            </div>

                            <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
                                <div className="mb-3 flex size-10 items-center justify-center rounded-xl bg-blue-50 text-[#173653]">
                                    <Clock3 className="size-5" />
                                </div>
                                <p className="text-sm font-semibold text-slate-800">
                                    Dua Sesi
                                </p>
                                <p className="mt-1 text-xs text-slate-500">
                                    16.00–17.30 dan 20.00–22.00
                                </p>
                            </div>

                            <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
                                <div className="mb-3 flex size-10 items-center justify-center rounded-xl bg-blue-50 text-[#173653]">
                                    <ShieldCheck className="size-5" />
                                </div>
                                <p className="text-sm font-semibold text-slate-800">
                                    Data Terjaga
                                </p>
                                <p className="mt-1 text-xs text-slate-500">
                                    Informasi pasien dikelola dengan baik
                                </p>
                            </div>
                        </div>

                        {successMessage && (
                            <div
                                role="status"
                                className="mb-6 rounded-2xl border border-green-200 bg-green-50 p-4 text-sm leading-6 text-green-800"
                            >
                                <div className="flex items-start gap-3">
                                    <CheckCircle2 className="mt-0.5 size-5 shrink-0" />
                                    <p>{successMessage}</p>
                                </div>
                            </div>
                        )}

                        <form onSubmit={handleSubmit} className="space-y-6">
                            <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
                                <div className="flex items-center gap-3 border-b border-slate-100 px-5 py-5 sm:px-7">
                                    <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-[#173653]/5 text-[#173653]">
                                        <UserRound className="size-5" />
                                    </div>
                                    <div>
                                        <h2 className="font-bold text-[#173653]">
                                            01. Informasi Pasien
                                        </h2>
                                        <p className="mt-1 text-xs text-slate-500">
                                            Diambil otomatis dari profil akun Anda
                                        </p>
                                    </div>
                                </div>

                                <div className="space-y-5 p-5 sm:p-7">
                                    {patientProfile ? (
                                        <>
                                            <div className="rounded-xl border border-blue-100 bg-blue-50/70 p-4 text-sm leading-6 text-blue-900">
                                                <p className="font-semibold">
                                                    Profil pasien terhubung
                                                </p>
                                                <p className="mt-1">
                                                    Identitas berikut menggunakan
                                                    data profil akun Anda. Untuk
                                                    melakukan perubahan, silakan
                                                    kunjungi halaman Profil Saya.
                                                </p>
                                                <Link
                                                    href="/profil-pasien"
                                                    className="mt-2 inline-block font-semibold text-[#173653] underline underline-offset-2"
                                                >
                                                    Ubah Profil Saya
                                                </Link>
                                            </div>

                                            <div className="grid gap-4 sm:grid-cols-2">
                                                <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
                                                    <p className="text-xs font-medium text-slate-500">
                                                        Nama Lengkap
                                                    </p>
                                                    <p className="mt-1 break-words text-sm font-semibold text-slate-800">
                                                        {patientProfile.name}
                                                    </p>
                                                </div>

                                                <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
                                                    <p className="text-xs font-medium text-slate-500">
                                                        Nomor WhatsApp
                                                    </p>
                                                    <p className="mt-1 break-words text-sm font-semibold text-slate-800">
                                                        {patientProfile.whatsapp}
                                                    </p>
                                                </div>

                                                <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
                                                    <p className="text-xs font-medium text-slate-500">
                                                        Jenis Kelamin
                                                    </p>
                                                    <p className="mt-1 text-sm font-semibold text-slate-800">
                                                        {patientProfile.gender}
                                                    </p>
                                                </div>

                                                <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
                                                    <p className="text-xs font-medium text-slate-500">
                                                        Tanggal Lahir
                                                    </p>
                                                    <p className="mt-1 text-sm font-semibold text-slate-800">
                                                        {patientProfile.birth_date
                                                            ? new Date(`${patientProfile.birth_date.substring(0, 10)}T00:00:00`).toLocaleDateString('id-ID', {
                                                                day: 'numeric',
                                                                month: 'long',
                                                                year: 'numeric',
                                                            })
                                                            : '-'}
                                                    </p>
                                                </div>

                                                <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 sm:col-span-2">
                                                    <p className="text-xs font-medium text-slate-500">
                                                        Alamat
                                                    </p>
                                                    <p className="mt-1 break-words text-sm font-semibold text-slate-800">
                                                        {patientProfile.address || '-'}
                                                    </p>
                                                </div>
                                            </div>
                                        </>
                                    ) : (
                                        <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm leading-6 text-amber-800">
                                            Profil pasien belum tersedia.
                                            Silakan lengkapi atau periksa profil
                                            akun Anda sebelum mendaftar.
                                            <Link
                                                href="/profil-pasien"
                                                className="mt-2 block font-semibold underline underline-offset-2"
                                            >
                                                Buka Profil Saya
                                            </Link>
                                        </div>
                                    )}
                                </div>
                            </section>

                            <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
                                <div className="flex items-center gap-3 border-b border-slate-100 px-5 py-5 sm:px-7">
                                    <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-[#173653]/5 text-[#173653]">
                                        <HeartPulse className="size-5" />
                                    </div>
                                    <div>
                                        <h2 className="font-bold text-[#173653]">
                                            02. Keluhan Pasien
                                        </h2>
                                        <p className="mt-1 text-xs text-slate-500">
                                            Sampaikan keluhan atau kondisi Anda
                                        </p>
                                    </div>
                                </div>

                                <div className="p-5 sm:p-7">
                                    <label className={labelClass}>
                                        Keluhan atau Kondisi yang Ingin Dikonsultasikan
                                    </label>
                                    <textarea
                                        value={form.data.complaint}
                                        onChange={e => form.setData('complaint', e.target.value)}
                                        rows={4}
                                        className={inputClass}
                                        placeholder="Ceritakan secara singkat keluhan atau kondisi yang ingin dikonsultasikan (opsional)"
                                    />
                                    {form.errors.complaint && (
                                        <p className="mt-1.5 text-sm text-red-600">
                                            {form.errors.complaint}
                                        </p>
                                    )}
                                </div>
                            </section>

                            <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
                                <div className="flex items-center gap-3 border-b border-slate-100 px-5 py-5 sm:px-7">
                                    <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-[#173653]/5 text-[#173653]">
                                        <CalendarDays className="size-5" />
                                    </div>
                                    <div>
                                        <h2 className="font-bold text-[#173653]">
                                            03. Jadwal Kunjungan
                                        </h2>
                                        <p className="mt-1 text-xs text-slate-500">
                                            Pilih tanggal dan waktu yang tersedia
                                        </p>
                                    </div>
                                </div>

                                <div className="space-y-5 p-5 sm:p-7">
                                    <div>
                                        <label className={labelClass}>
                                            Tanggal Kunjungan
                                        </label>
                                        <input
                                            type="date"
                                            min={minimumDate}
                                            value={form.data.appointment_date}
                                            onChange={e => {
                                                form.setData('appointment_date', e.target.value);
                                                form.setData('appointment_time', '');
                                            }}
                                            className={inputClass}
                                            required
                                        />
                                        {form.errors.appointment_date && (
                                            <p className="mt-1.5 text-sm text-red-600">
                                                {form.errors.appointment_date}
                                            </p>
                                        )}
                                    </div>

                                    <div>
                                        <label className={labelClass}>
                                            Pilih Jam Kunjungan
                                        </label>
                                        <select
                                            value={form.data.appointment_time}
                                            onChange={e => form.setData('appointment_time', e.target.value)}
                                            className={inputClass}
                                            disabled={
                                                loadingSchedule ||
                                                !form.data.appointment_date ||
                                                availableTimes.length === 0
                                            }
                                            required
                                        >
                                            <option value="">
                                                {loadingSchedule
                                                    ? 'Memeriksa jadwal...'
                                                    : 'Pilih jam kunjungan'}
                                            </option>

                                            <optgroup label="Sesi 1 — 16.00 sampai 17.30">
                                                {sessionOne
                                                    .filter(time => availableTimes.includes(time))
                                                    .map(time => (
                                                        <option key={time} value={time}>
                                                            {time}
                                                        </option>
                                                    ))}
                                            </optgroup>

                                            <optgroup label="Sesi 2 — 20.00 sampai 22.00">
                                                {sessionTwo
                                                    .filter(time => availableTimes.includes(time))
                                                    .map(time => (
                                                        <option key={time} value={time}>
                                                            {time}
                                                        </option>
                                                    ))}
                                            </optgroup>
                                        </select>

                                        <div className="mt-3 rounded-xl border border-slate-100 bg-slate-50 p-4">
                                            <div className="flex items-start gap-2.5">
                                                <Clock3 className="mt-0.5 size-4 shrink-0 text-[#173653]" />
                                                <p className={`text-sm leading-6 ${
                                                    availableTimes.length === 0 && !loadingSchedule
                                                        ? 'text-amber-700'
                                                        : 'text-slate-600'
                                                }`}>
                                                    {scheduleMessage}
                                                </p>
                                            </div>
                                        </div>

                                        {form.errors.appointment_time && (
                                            <p className="mt-1.5 text-sm text-red-600">
                                                {form.errors.appointment_time}
                                            </p>
                                        )}

                                        <p className="mt-3 text-xs leading-6 text-slate-500">
                                            Durasi setiap kunjungan sekitar 15 menit.
                                            Jadwal tersedia setiap hari, Senin–Minggu.
                                        </p>
                                    </div>
                                </div>
                            </section>

                            <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
                                <div className="flex items-center gap-3 border-b border-slate-100 px-5 py-5 sm:px-7">
                                    <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-[#173653]/5 text-[#173653]">
                                        <ShieldCheck className="size-5" />
                                    </div>
                                    <div>
                                        <h2 className="font-bold text-[#173653]">
                                            04. Persetujuan
                                        </h2>
                                        <p className="mt-1 text-xs text-slate-500">
                                            Konfirmasi pendaftaran kunjungan
                                        </p>
                                    </div>
                                </div>

                                <div className="p-5 sm:p-7">
                                    <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-slate-100 bg-slate-50 p-4 text-sm leading-6 text-slate-700 transition hover:border-slate-200">
                                        <input
                                            type="checkbox"
                                            checked={form.data.consent}
                                            onChange={e => form.setData('consent', e.target.checked)}
                                            className="mt-1 size-4 shrink-0 accent-[#173653]"
                                            required
                                        />
                                        <span>
                                            Saya menyatakan bahwa informasi
                                            pendaftaran yang saya berikan benar
                                            dan bersedia dihubungi oleh pihak
                                            Terapi Ori terkait jadwal kunjungan.
                                        </span>
                                    </label>

                                    {form.errors.consent && (
                                        <p className="mt-2 text-sm text-red-600">
                                            {form.errors.consent}
                                        </p>
                                    )}
                                </div>
                            </section>

                            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7">
                                <button
                                    type="submit"
                                    disabled={
                                        form.processing ||
                                        loadingSchedule ||
                                        !patientProfile ||
                                        !availableTimes.includes(form.data.appointment_time)
                                    }
                                    className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#173653] px-6 py-3.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#102A42] disabled:cursor-not-allowed disabled:opacity-50 sm:py-4 sm:text-base"
                                >
                                    {form.processing
                                        ? 'Mengirim Pendaftaran...'
                                        : loadingSchedule
                                            ? 'Memeriksa Jadwal...'
                                            : 'Daftar Sekarang'}
                                </button>

                                <p className="mt-4 text-center text-xs leading-5 text-slate-400">
                                    Pastikan tanggal dan waktu kunjungan
                                    sudah benar sebelum mengirim pendaftaran.
                                </p>
                            </div>
                        </form>
                    </div>
                </main>

                <footer className="border-t border-slate-200 bg-white">
                    <div className="mx-auto flex max-w-7xl flex-col gap-2 px-4 py-7 text-center sm:px-6 sm:py-8 md:flex-row md:items-center md:justify-between md:text-left">
                        <p className="font-bold text-[#173653]">
                            Terapi Ori
                        </p>
                        <p className="text-xs leading-6 text-slate-500 sm:text-sm">
                            © {new Date().getFullYear()} Terapi Ori. Seluruh hak cipta dilindungi.
                        </p>
                    </div>
                </footer>
            </div>
        </>
    );
}
