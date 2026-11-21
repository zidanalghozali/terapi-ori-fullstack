import { Head, Link, useForm, usePage } from '@inertiajs/react';
import { login } from '@/routes';
import { useEffect, useState } from 'react';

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
    const [scheduleMessage, setScheduleMessage] = useState('');
    const [menuTerbuka, setMenuTerbuka] = useState(false);

    const form = useForm({
        name: patientProfile?.name ?? '',
        whatsapp: patientProfile?.whatsapp ?? '',
        gender: patientProfile?.gender ?? '',
        birth_date: patientProfile?.birth_date
            ? patientProfile.birth_date.substring(0, 10)
            : '',
        address: patientProfile?.address ?? '',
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
        '16:00', '16:15', '16:30',
        '16:45', '17:00', '17:15',
    ];

    const sessionTwo = [
        '20:00', '20:15', '20:30',
        '20:45', '21:00', '21:15',
        '21:30', '21:45',
    ];

    const inputClass =
        'w-full min-w-0 rounded-xl border border-slate-300 bg-white px-3.5 py-3 text-sm text-slate-900 placeholder:text-slate-400 outline-none transition focus:border-[#1E3A5F] focus:ring-2 focus:ring-blue-100 sm:px-4 sm:text-base';

    const labelClass =
        'mb-2 block text-sm font-semibold text-slate-700';

    useEffect(() => {
        const selectedDate = form.data.appointment_date;

        if (!selectedDate) {
            setAvailableTimes([]);
            setScheduleMessage('Silakan pilih tanggal kunjungan terlebih dahulu.');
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
                    }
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
                    'Tidak dapat memeriksa jadwal. Silakan coba kembali.'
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
                    'Pendaftaran berhasil! Data pasien dan jadwal kunjungan sudah tersimpan.'
                );

                form.reset(
                    'complaint',
                    'appointment_date',
                    'appointment_time',
                    'consent'
                );
            },
        });
    }

    return (
        <>
            <Head title="Pendaftaran Pasien - Terapi Ori" />

            <div className="min-h-screen overflow-x-hidden bg-slate-50 text-slate-800">
                <header className="sticky top-0 z-50 border-b border-slate-200 bg-white/95 backdrop-blur">
                    <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6 sm:py-4">
                        <Link
                            href="/"
                            className="flex items-center gap-2.5 sm:gap-3"
                            onClick={() => setMenuTerbuka(false)}
                        >
                            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#1E3A5F] text-base font-bold text-white sm:h-11 sm:w-11 sm:text-lg">
                                TO
                            </div>

                            <div>
                                <h1 className="text-base font-bold text-[#1E3A5F] sm:text-lg">
                                    Terapi Ori
                                </h1>
                                <p className="text-[11px] text-slate-500 sm:text-xs">
                                    Layanan Terapi
                                </p>
                            </div>
                        </Link>

                        <nav className="hidden items-center gap-8 text-sm font-medium md:flex">
                            <Link href="/" className="transition hover:text-[#1E3A5F]">
                                Beranda
                            </Link>
                            <Link href="/tentang-kami" className="transition hover:text-[#1E3A5F]">
                                Tentang Kami
                            </Link>
                            <Link href="/jadwal" className="transition hover:text-[#1E3A5F]">
                                Jadwal
                            </Link>
                            <Link href="/pendaftaran" className="font-bold text-[#1E3A5F]">
                                Pendaftaran
                            </Link>
                        </nav>

                        <Link
                            href={auth.user ? (isPatientLoggedIn ? '/dashboard-pasien' : '/dashboard') : login()}
                            className="hidden rounded-lg bg-[#1E3A5F] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#162D4A] md:inline-flex"
                        >
                            {auth.user
                                ? isPatientLoggedIn
                                    ? 'Dashboard Pasien'
                                    : 'Dashboard Admin'
                                : 'Login Admin / Pasien'}
                        </Link>

                        <button
                            type="button"
                            onClick={() => setMenuTerbuka(!menuTerbuka)}
                            aria-label={menuTerbuka ? 'Tutup menu' : 'Buka menu'}
                            aria-expanded={menuTerbuka}
                            className="flex h-10 w-10 items-center justify-center rounded-lg border border-slate-200 text-[#1E3A5F] transition hover:bg-slate-100 md:hidden"
                        >
                            {menuTerbuka ? (
                                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                    <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                                </svg>
                            ) : (
                                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                    <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h16" />
                                </svg>
                            )}
                        </button>
                    </div>

                    {menuTerbuka && (
                        <nav className="border-t border-slate-200 bg-white px-4 py-4 shadow-lg md:hidden">
                            <div className="flex flex-col gap-1">
                                <Link href="/" onClick={() => setMenuTerbuka(false)} className="rounded-lg px-4 py-3 text-sm font-medium text-slate-700 transition hover:bg-slate-50 hover:text-[#1E3A5F]">
                                    Beranda
                                </Link>
                                <Link href="/tentang-kami" onClick={() => setMenuTerbuka(false)} className="rounded-lg px-4 py-3 text-sm font-medium text-slate-700 transition hover:bg-slate-50 hover:text-[#1E3A5F]">
                                    Tentang Kami
                                </Link>
                                <Link href="/jadwal" onClick={() => setMenuTerbuka(false)} className="rounded-lg px-4 py-3 text-sm font-medium text-slate-700 transition hover:bg-slate-50 hover:text-[#1E3A5F]">
                                    Jadwal
                                </Link>
                                <Link href="/pendaftaran" onClick={() => setMenuTerbuka(false)} className="rounded-lg bg-blue-50 px-4 py-3 text-sm font-bold text-[#1E3A5F]">
                                    Pendaftaran
                                </Link>
                                <Link
                                    href={auth.user ? (isPatientLoggedIn ? '/dashboard-pasien' : '/dashboard') : login()}
                                    onClick={() => setMenuTerbuka(false)}
                                    className="mt-2 rounded-lg bg-[#1E3A5F] px-4 py-3 text-center text-sm font-semibold text-white transition hover:bg-[#162D4A]"
                                >
                                    {auth.user
                                        ? isPatientLoggedIn
                                            ? 'Dashboard Pasien'
                                            : 'Dashboard Admin'
                                        : 'Login Admin / Pasien'}
                                </Link>
                            </div>
                        </nav>
                    )}
                </header>

                <main className="px-4 py-8 sm:px-6 sm:py-10">
                    <div className="mx-auto max-w-3xl">
                        <div className="mb-7 text-center sm:mb-8">
                            <div className="mb-4 inline-flex rounded-2xl bg-blue-50 px-4 py-3 text-2xl sm:px-5 sm:text-3xl">
                                🏥
                            </div>

                            <h1 className="text-2xl font-bold text-slate-900 sm:text-3xl">
                                Pendaftaran Pasien
                            </h1>

                            <p className="mx-auto mt-3 max-w-xl text-sm leading-6 text-slate-600 sm:text-base sm:leading-7">
                                Silakan isi formulir berikut untuk membuat jadwal kunjungan Terapi Ori.
                            </p>
                        </div>

                        {successMessage && (
                            <div role="status" className="mb-6 rounded-xl border border-green-200 bg-green-50 p-4 text-sm leading-6 text-green-800 sm:text-base">
                                <div className="flex items-start gap-3">
                                    <span className="text-lg">✓</span>
                                    <p>{successMessage}</p>
                                </div>
                            </div>
                        )}

                        <form onSubmit={handleSubmit} className="space-y-7 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:space-y-8 sm:p-8">
                            <section>
                                <h2 className="mb-5 border-b border-slate-200 pb-3 text-lg font-bold text-slate-900 sm:text-xl">
                                    01. Data Pasien
                                </h2>

                                {isPatientLoggedIn && (
                                    <div className="mb-5 rounded-xl border border-blue-200 bg-blue-50 p-4 text-sm leading-6 text-blue-900">
                                        <p className="font-semibold">Profil pasien terhubung</p>
                                        <p>Data pribadi diambil dari profil akun Anda. Jika perlu mengubahnya, silakan kunjungi menu Profil Saya.</p>
                                        <Link href="/profil-pasien" className="mt-2 inline-block font-semibold underline">
                                            Ubah Profil Saya
                                        </Link>
                                    </div>
                                )}

                                <div className="space-y-5">
                                    <div>
                                        <label className={labelClass}>Nama Lengkap</label>
                                        <input
                                            type="text"
                                            value={form.data.name}
                                            onChange={e => form.setData('name', e.target.value)}
                                            className={inputClass}
                                            placeholder="Masukkan nama lengkap"
                                            required
                                            readOnly={isPatientLoggedIn}
                                        />
                                        {form.errors.name && <p className="mt-1.5 text-sm text-red-600">{form.errors.name}</p>}
                                    </div>

                                    <div>
                                        <label className={labelClass}>Nomor WhatsApp</label>
                                        <input
                                            type="tel"
                                            inputMode="tel"
                                            value={form.data.whatsapp}
                                            onChange={e => form.setData('whatsapp', e.target.value)}
                                            className={inputClass}
                                            placeholder="Contoh: 081234567890"
                                            required
                                            readOnly={isPatientLoggedIn}
                                        />
                                        {form.errors.whatsapp && <p className="mt-1.5 text-sm text-red-600">{form.errors.whatsapp}</p>}
                                    </div>

                                    <div>
                                        <label className={labelClass}>Jenis Kelamin</label>
                                        <select
                                            value={form.data.gender}
                                            onChange={e => form.setData('gender', e.target.value)}
                                            className={inputClass}
                                            required
                                            disabled={isPatientLoggedIn}
                                        >
                                            <option value="">Pilih jenis kelamin</option>
                                            <option value="Laki-laki">Laki-laki</option>
                                            <option value="Perempuan">Perempuan</option>
                                        </select>
                                        {form.errors.gender && <p className="mt-1.5 text-sm text-red-600">{form.errors.gender}</p>}
                                    </div>

                                    <div>
                                        <label className={labelClass}>Tanggal Lahir</label>
                                        <input
                                            type="date"
                                            value={form.data.birth_date}
                                            onChange={e => form.setData('birth_date', e.target.value)}
                                            max={minimumDate}
                                            className={inputClass}
                                            required
                                            readOnly={isPatientLoggedIn}
                                        />
                                        {form.errors.birth_date && <p className="mt-1.5 text-sm text-red-600">{form.errors.birth_date}</p>}
                                    </div>

                                    <div>
                                        <label className={labelClass}>Alamat Lengkap</label>
                                        <textarea
                                            value={form.data.address}
                                            onChange={e => form.setData('address', e.target.value)}
                                            rows={3}
                                            className={inputClass}
                                            placeholder="Masukkan alamat lengkap"
                                            required
                                            readOnly={isPatientLoggedIn}
                                        />
                                        {form.errors.address && <p className="mt-1.5 text-sm text-red-600">{form.errors.address}</p>}
                                    </div>

                                    <div>
                                        <label className={labelClass}>
                                            Keluhan atau Kondisi yang Ingin Dikonsultasikan
                                        </label>
                                        <textarea
                                            value={form.data.complaint}
                                            onChange={e => form.setData('complaint', e.target.value)}
                                            rows={3}
                                            className={inputClass}
                                            placeholder="Ceritakan secara singkat (opsional)"
                                        />
                                    </div>
                                </div>
                            </section>

                            <section>
                                <h2 className="mb-5 border-b border-slate-200 pb-3 text-lg font-bold text-slate-900 sm:text-xl">
                                    02. Jadwal Kunjungan
                                </h2>

                                <div className="space-y-5">
                                    <div>
                                        <label className={labelClass}>Tanggal Kunjungan</label>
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
                                        {form.errors.appointment_date && <p className="mt-1.5 text-sm text-red-600">{form.errors.appointment_date}</p>}
                                    </div>

                                    <div>
                                        <label className={labelClass}>Pilih Jam Kunjungan</label>
                                        <select
                                            value={form.data.appointment_time}
                                            onChange={e => form.setData('appointment_time', e.target.value)}
                                            className={inputClass}
                                            disabled={loadingSchedule || !form.data.appointment_date || availableTimes.length === 0}
                                            required
                                        >
                                            <option value="">
                                                {loadingSchedule ? 'Memeriksa jadwal...' : 'Pilih jam kunjungan'}
                                            </option>

                                            <optgroup label="Sesi 1 — 16.00 sampai 17.30">
                                                {sessionOne.filter(time => availableTimes.includes(time)).map(time => (
                                                    <option key={time} value={time}>{time}</option>
                                                ))}
                                            </optgroup>

                                            <optgroup label="Sesi 2 — 20.00 sampai 22.00">
                                                {sessionTwo.filter(time => availableTimes.includes(time)).map(time => (
                                                    <option key={time} value={time}>{time}</option>
                                                ))}
                                            </optgroup>
                                        </select>

                                        <div className="mt-2 rounded-lg bg-slate-50 p-3">
                                            <p className={`text-sm leading-6 ${availableTimes.length === 0 && !loadingSchedule ? 'text-amber-700' : 'text-slate-600'}`}>
                                                {scheduleMessage}
                                            </p>
                                        </div>

                                        {form.errors.appointment_time && <p className="mt-1.5 text-sm text-red-600">{form.errors.appointment_time}</p>}

                                        <p className="mt-3 text-xs leading-6 text-slate-500 sm:text-sm">
                                            Durasi setiap kunjungan sekitar 15 menit. Jadwal tersedia setiap hari, Senin–Minggu.
                                        </p>
                                    </div>
                                </div>
                            </section>

                            <section>
                                <h2 className="mb-4 border-b border-slate-200 pb-3 text-lg font-bold text-slate-900 sm:text-xl">
                                    03. Persetujuan
                                </h2>

                                <label className="flex cursor-pointer items-start gap-3 rounded-xl bg-slate-50 p-3 text-sm leading-6 text-slate-700 sm:p-4">
                                    <input
                                        type="checkbox"
                                        checked={form.data.consent}
                                        onChange={e => form.setData('consent', e.target.checked)}
                                        className="mt-1 h-4 w-4 shrink-0 accent-[#1E3A5F]"
                                        required
                                    />
                                    <span>
                                        Saya menyatakan bahwa data yang saya isi benar dan bersedia dihubungi oleh pihak Terapi Ori terkait jadwal kunjungan.
                                    </span>
                                </label>

                                {form.errors.consent && <p className="mt-2 text-sm text-red-600">{form.errors.consent}</p>}
                            </section>

                            <div className="space-y-4 border-t border-slate-100 pt-6">
                                <button
                                    type="submit"
                                    disabled={
                                        form.processing ||
                                        loadingSchedule ||
                                        !availableTimes.includes(form.data.appointment_time)
                                    }
                                    className="w-full rounded-xl bg-[#1E3A5F] px-6 py-3.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#162D4A] disabled:cursor-not-allowed disabled:opacity-50 sm:py-4 sm:text-base"
                                >
                                    {form.processing
                                        ? 'Mengirim Pendaftaran...'
                                        : loadingSchedule
                                            ? 'Memeriksa Jadwal...'
                                            : 'Daftar Sekarang'}
                                </button>

                                <p className="text-center text-xs leading-5 text-slate-400">
                                    Terapi Ori — Sistem Informasi Pendaftaran dan Antrean Pasien
                                </p>
                            </div>
                        </form>
                    </div>
                </main>

                <footer className="border-t border-slate-200 bg-white">
                    <div className="mx-auto flex max-w-7xl flex-col gap-2 px-4 py-7 text-center sm:px-6 sm:py-8 md:flex-row md:items-center md:justify-between md:text-left">
                        <p className="font-bold text-[#162D4A]">Terapi Ori</p>
                        <p className="text-xs leading-6 text-slate-500 sm:text-sm">
                            © {new Date().getFullYear()} Terapi Ori. Seluruh hak cipta dilindungi.
                        </p>
                    </div>
                </footer>
            </div>
        </>
    );
}
