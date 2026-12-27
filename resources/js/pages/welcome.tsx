import { Head, Link, usePage } from '@inertiajs/react';
import {
    ArrowRight,
    CalendarCheck2,
    Clock,
    HeartPulse,
    LogIn,
    ShieldCheck,
    Sparkles,
} from 'lucide-react';
import PublicLayout from '@/layouts/public-layout';
import { login } from '@/routes';

export default function Welcome() {
    const { auth } = usePage().props as unknown as {
        auth?: { user?: { role: string } | null };
    };
    const user = auth?.user ?? null;
    const loginHref = user
        ? user.role === 'admin'
            ? '/dashboard'
            : '/dashboard-pasien'
        : login();

    return (
        <PublicLayout activePath="/">
            <Head title="Terapi Ori - Beranda" />

            {/* HERO */}
            <section className="relative overflow-hidden bg-white">
                <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 py-14 sm:px-6 sm:py-20 md:grid-cols-2 md:gap-12 md:py-24">
                    <div>
                        <span className="inline-flex items-center gap-2 rounded-full border border-[#173653]/15 bg-[#173653]/5 px-4 py-1.5 text-xs font-semibold text-[#173653] sm:text-sm">
                            <Sparkles className="size-3.5" />
                            Selamat Datang di Terapi Ori
                        </span>

                        <h1 className="mt-5 text-3xl leading-tight font-extrabold tracking-tight text-[#173653] sm:mt-6 sm:text-4xl md:text-5xl">
                            Pelayanan Terapi dengan{' '}
                            <span className="bg-gradient-to-r from-[#173653] to-[#3B74A6] bg-clip-text text-transparent">
                                Sistem Pendaftaran Online
                            </span>
                        </h1>

                        <p className="mt-5 max-w-xl text-sm leading-7 text-slate-600 sm:mt-6 sm:text-base sm:leading-8">
                            Terapi Ori menyediakan layanan terapi dengan sistem
                            pendaftaran dan penjadwalan terstruktur agar pasien
                            dapat memilih waktu kunjungan sebelum datang.
                        </p>

                        <div className="mt-7 flex flex-col gap-3 sm:mt-8 sm:flex-row sm:flex-wrap sm:gap-3.5">
                            <Link
                                href="/pendaftaran"
                                className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#173653] px-6 py-3.5 text-center text-sm font-semibold text-white shadow-lg shadow-[#173653]/15 transition hover:-translate-y-0.5 hover:bg-[#244968] sm:w-auto sm:text-base"
                            >
                                Daftar Sekarang
                                <ArrowRight className="size-4" />
                            </Link>

                            <Link
                                href="/jadwal"
                                className="inline-flex w-full items-center justify-center rounded-xl border border-slate-300 bg-white px-6 py-3.5 text-center text-sm font-semibold text-slate-700 transition hover:border-[#173653] hover:bg-[#173653]/5 hover:text-[#173653] sm:w-auto sm:text-base"
                            >
                                Lihat Jadwal
                            </Link>
                        </div>

                        <p className="mt-4 text-sm text-slate-600">
                            {user ? 'Sudah masuk ke akun Anda?' : 'Sudah pernah mendaftar?'}{' '}
                            <Link
                                href={loginHref}
                                className="inline-flex items-center gap-1 font-bold text-[#173653] underline underline-offset-4 transition hover:text-[#2B5882]"
                            >
                                <LogIn className="size-4" />
                                {user ? 'Buka Dashboard' : 'Login di sini'}
                            </Link>
                        </p>

                        <div className="mt-8 flex flex-wrap items-center gap-5 border-t border-slate-100 pt-6 text-xs font-medium text-slate-500 sm:text-sm">
                            <span className="flex items-center gap-2">
                                <CalendarCheck2 className="size-4 text-[#173653]" />
                                Buka Senin – Minggu
                            </span>
                            <span className="flex items-center gap-2">
                                <ShieldCheck className="size-4 text-[#173653]" />
                                Antrean Terjadwal & Rapi
                            </span>
                        </div>
                    </div>

                    {/* HERO INFORMATION CARD */}
                    <div className="relative min-w-0">
                        <div className="absolute -top-8 -right-8 h-44 w-44 rounded-full bg-blue-200/60 blur-3xl" />
                        <div className="absolute -bottom-8 -left-8 h-44 w-44 rounded-full bg-slate-300/70 blur-3xl" />

                        <div className="relative rounded-3xl bg-gradient-to-br from-[#173653] via-[#214669] to-[#315D80] p-6 text-white shadow-2xl shadow-[#173653]/20 sm:p-8 md:p-10">
                            <div className="mb-8 flex h-14 w-14 items-center justify-center rounded-2xl border border-white/15 bg-white/10 shadow-inner sm:mb-10 sm:h-16 sm:w-16">
                                <HeartPulse className="size-7 text-white" />
                            </div>

                            <p className="text-xs font-semibold tracking-wider text-blue-200 sm:text-sm">
                                INFORMASI LAYANAN
                            </p>

                            <h2 className="mt-3 text-2xl font-bold sm:text-3xl">
                                Satu Layanan,
                                <br />
                                Jadwal Lebih Teratur.
                            </h2>

                            <p className="mt-4 text-sm leading-7 text-blue-100 sm:text-base">
                                Pasien dapat melakukan pendaftaran dan memilih
                                jadwal kunjungan sesuai slot yang tersedia.
                            </p>

                            <div className="mt-7 grid grid-cols-2 gap-3 sm:mt-8 sm:gap-4">
                                <div className="rounded-2xl border border-white/15 bg-white/10 p-3.5 backdrop-blur-xs sm:p-4">
                                    <p className="text-2xl font-bold sm:text-3xl">
                                        15
                                    </p>
                                    <p className="mt-1 text-xs text-blue-100 sm:text-sm">
                                        Menit per slot
                                    </p>
                                </div>

                                <div className="rounded-2xl border border-white/15 bg-white/10 p-3.5 backdrop-blur-xs sm:p-4">
                                    <p className="text-2xl font-bold sm:text-3xl">
                                        14
                                    </p>
                                    <p className="mt-1 text-xs text-blue-100 sm:text-sm">
                                        Slot per hari
                                    </p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* TENTANG KAMI */}
            <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 sm:py-20">
                <div className="grid items-center gap-8 md:grid-cols-2 md:gap-10">
                    <div>
                        <span className="text-xs font-bold tracking-widest text-[#315D80] uppercase sm:text-sm">
                            Tentang Kami
                        </span>

                        <h2 className="mt-3 text-2xl font-bold text-[#173653] sm:text-3xl md:text-4xl">
                            Mengenal Terapi Ori
                        </h2>

                        <p className="mt-5 text-sm leading-7 text-slate-600 sm:mt-6 sm:text-base sm:leading-8">
                            Terapi Ori merupakan layanan terapi yang menggunakan
                            metode aliran listrik secara langsung antara
                            praktisi dan pasien. Prosedur, keamanan, dan
                            kesesuaian terapi perlu dikonsultasikan terlebih
                            dahulu dengan praktisi.
                        </p>

                        <Link
                            href="/tentang-kami"
                            className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#173653] px-6 py-3 text-center text-sm font-semibold text-white transition hover:bg-[#244968] sm:mt-7 sm:w-auto sm:text-base"
                        >
                            Selengkapnya Tentang Kami
                            <ArrowRight className="size-4" />
                        </Link>
                    </div>

                    <div className="rounded-3xl border border-slate-200/80 bg-white p-6 shadow-sm transition hover:shadow-md sm:p-8 md:p-12">
                        <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#173653] text-white shadow-sm sm:h-16 sm:w-16">
                            <HeartPulse className="size-7" />
                        </div>

                        <h3 className="mt-5 text-xl font-bold text-[#173653] sm:mt-6 sm:text-2xl">
                            Pelayanan Terorganisir
                        </h3>

                        <p className="mt-4 text-sm leading-7 text-slate-600 sm:text-base sm:leading-8">
                            Sistem informasi berbasis web membantu proses
                            pendaftaran, penjadwalan, dan pengelolaan antrean
                            pasien menjadi lebih terstruktur.
                        </p>
                    </div>
                </div>
            </section>

            {/* JADWAL OPERASIONAL */}
            <section className="border-y border-slate-200 bg-white px-4 py-14 sm:px-6 sm:py-20">
                <div className="mx-auto max-w-7xl">
                    <div className="text-center">
                        <span className="text-xs font-bold tracking-widest text-[#315D80] uppercase sm:text-sm">
                            Waktu Pelayanan
                        </span>

                        <h2 className="mt-3 text-2xl font-bold text-[#173653] sm:text-3xl md:text-4xl">
                            Jadwal Operasional
                        </h2>

                        <p className="mt-4 text-sm leading-7 text-slate-600 sm:text-base">
                            Pelayanan tersedia setiap hari, Senin sampai Minggu.
                        </p>
                    </div>

                    <div className="mx-auto mt-8 grid max-w-3xl gap-4 sm:mt-10 sm:gap-6 md:grid-cols-2">
                        <div className="rounded-2xl border border-slate-200 bg-[#F5F7FB] p-6 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md sm:p-8">
                            <div className="flex size-11 items-center justify-center rounded-xl bg-[#173653]/8 text-[#173653]">
                                <Clock size={22} />
                            </div>

                            <p className="mt-4 text-sm font-semibold text-[#315D80]">
                                Sesi Pertama
                            </p>

                            <p className="mt-2 text-2xl font-bold text-[#173653] sm:text-3xl">
                                16.00 – 17.30
                            </p>

                            <p className="mt-3 text-xs text-slate-500 sm:text-sm">
                                6 slot pasien, masing-masing 15 menit
                            </p>
                        </div>

                        <div className="rounded-2xl border border-slate-200 bg-[#F5F7FB] p-6 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md sm:p-8">
                            <div className="flex size-11 items-center justify-center rounded-xl bg-[#173653]/8 text-[#173653]">
                                <Clock size={22} />
                            </div>

                            <p className="mt-4 text-sm font-semibold text-[#315D80]">
                                Sesi Kedua
                            </p>

                            <p className="mt-2 text-2xl font-bold text-[#173653] sm:text-3xl">
                                20.00 – 22.00
                            </p>

                            <p className="mt-3 text-xs text-slate-500 sm:text-sm">
                                8 slot pasien, masing-masing 15 menit
                            </p>
                        </div>
                    </div>

                    <div className="mt-8 text-center sm:mt-10">
                        <Link
                            href="/jadwal"
                            className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-[#173653] px-6 py-3 text-center text-sm font-semibold text-[#173653] transition hover:bg-[#173653] hover:text-white sm:w-auto sm:text-base"
                        >
                            Lihat Informasi Jadwal Lengkap
                            <ArrowRight className="size-4" />
                        </Link>
                    </div>
                </div>
            </section>

            {/* PENDAFTARAN */}
            <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 sm:py-20">
                <div className="overflow-hidden rounded-3xl bg-gradient-to-br from-[#173653] to-[#315D80] px-5 py-10 text-center text-white shadow-xl shadow-[#173653]/15 sm:px-8 sm:py-12 md:px-16 md:py-16">
                    <h2 className="text-2xl font-bold sm:text-3xl">
                        Ingin Melakukan Pendaftaran?
                    </h2>

                    <p className="mx-auto mt-4 max-w-2xl text-sm leading-7 text-blue-100 sm:text-base sm:leading-8">
                        Pasien dapat melakukan pendaftaran secara online dan
                        memilih jadwal kunjungan yang masih tersedia. Silakan
                        isi formulir pendaftaran sebelum datang ke tempat
                        pelayanan.
                    </p>

                    <Link
                        href="/pendaftaran"
                        className="mt-7 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-white px-7 py-3.5 text-sm font-semibold text-[#173653] shadow-sm transition hover:bg-blue-50 sm:mt-8 sm:w-auto sm:text-base"
                    >
                        Daftar Sekarang
                        <ArrowRight className="size-4" />
                    </Link>
                </div>
            </section>
        </PublicLayout>
    );
}
