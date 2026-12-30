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
            <section className="relative overflow-hidden bg-gradient-to-br from-[#0F263D] via-[#173653] to-[#28547C] text-white">
                <img
                    src="/images/terapi-ori-poster.jpg"
                    alt=""
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-10 mix-blend-luminosity"
                />
                <div className="pointer-events-none absolute -top-24 -right-24 h-80 w-80 rounded-full bg-sky-400/20 blur-3xl" />
                <div className="pointer-events-none absolute -bottom-24 -left-24 h-80 w-80 rounded-full bg-blue-300/10 blur-3xl" />

                <div className="relative mx-auto grid max-w-7xl items-center gap-10 px-4 py-14 sm:px-6 sm:py-20 md:grid-cols-2 md:gap-12 md:py-24">
                    <div>
                        <span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-1.5 text-xs font-semibold text-blue-100 backdrop-blur-xs sm:text-sm">
                            <Sparkles className="size-3.5 text-sky-300" />
                            Layanan Terapi Listrik · Est. 2010
                        </span>

                        <h1 className="mt-5 text-3xl leading-tight font-extrabold tracking-tight text-white sm:mt-6 sm:text-4xl md:text-5xl">
                            Pelayanan Terapi dengan{' '}
                            <span className="text-sky-300">
                                Sistem Pendaftaran Online
                            </span>
                        </h1>

                        <p className="mt-5 max-w-xl text-sm leading-7 text-blue-100/90 sm:mt-6 sm:text-base sm:leading-8">
                            Terapi Ori menyediakan layanan terapi dengan sistem
                            pendaftaran dan penjadwalan terstruktur agar pasien
                            dapat memilih waktu kunjungan sebelum datang.
                        </p>

                        <div className="mt-7 flex flex-col gap-3 sm:mt-8 sm:flex-row sm:flex-wrap sm:gap-3.5">
                            <Link
                                href="/pendaftaran"
                                className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-white px-6 py-3.5 text-center text-sm font-bold text-[#173653] shadow-lg shadow-slate-950/20 transition hover:-translate-y-0.5 hover:bg-blue-50 sm:w-auto sm:text-base"
                            >
                                Daftar Sekarang
                                <ArrowRight className="size-4" />
                            </Link>

                            <Link
                                href="/jadwal"
                                className="inline-flex w-full items-center justify-center rounded-xl border border-white/25 bg-white/10 px-6 py-3.5 text-center text-sm font-semibold text-white backdrop-blur-xs transition hover:bg-white/20 sm:w-auto sm:text-base"
                            >
                                Lihat Jadwal
                            </Link>
                        </div>

                        <p className="mt-4 text-sm text-blue-100/90">
                            {user ? 'Sudah masuk ke akun Anda?' : 'Sudah pernah mendaftar?'}{' '}
                            <Link
                                href={loginHref}
                                className="inline-flex items-center gap-1 font-bold text-white underline decoration-sky-300/80 underline-offset-4 transition hover:text-sky-200"
                            >
                                <LogIn className="size-4" />
                                {user ? 'Buka Dashboard' : 'Login di sini'}
                            </Link>
                        </p>

                        <div className="mt-8 flex flex-wrap items-center gap-5 border-t border-white/15 pt-6 text-xs font-medium text-blue-100 sm:text-sm">
                            <span className="flex items-center gap-2">
                                <CalendarCheck2 className="size-4 text-sky-300" />
                                Buka Senin – Minggu
                            </span>
                            <span className="flex items-center gap-2">
                                <ShieldCheck className="size-4 text-sky-300" />
                                Antrean Terjadwal & Rapi
                            </span>
                        </div>
                    </div>

                    {/* HERO INFORMATION CARD */}
                    <div className="relative min-w-0">
                        <div className="relative rounded-3xl border border-white/15 bg-white/10 p-6 text-white shadow-2xl backdrop-blur-md sm:p-8">
                            <div className="mb-6 overflow-hidden rounded-2xl border border-white/20 bg-white p-3 shadow-md">
                                <img
                                    src="/images/terapi-ori-logo.jpg"
                                    alt="Terapi Ori - The Best Healthy Solution"
                                    className="mx-auto max-h-40 w-full rounded-xl object-contain"
                                />
                            </div>

                            <p className="text-xs font-semibold tracking-wider text-sky-200 sm:text-sm">
                                INFORMASI LAYANAN
                            </p>

                            <h2 className="mt-2 text-2xl font-bold sm:text-3xl">
                                Satu Layanan, Jadwal Lebih Teratur.
                            </h2>

                            <p className="mt-3 text-sm leading-7 text-blue-100 sm:text-base">
                                Pasien dapat melakukan pendaftaran dan memilih
                                jadwal kunjungan sesuai slot yang tersedia.
                            </p>

                            <div className="mt-6 grid grid-cols-2 gap-3 sm:gap-4">
                                <div className="rounded-2xl border border-white/15 bg-white/10 p-3.5 sm:p-4">
                                    <p className="text-2xl font-bold sm:text-3xl">
                                        15
                                    </p>
                                    <p className="mt-1 text-xs text-blue-100 sm:text-sm">
                                        Menit per slot
                                    </p>
                                </div>

                                <div className="rounded-2xl border border-white/15 bg-white/10 p-3.5 sm:p-4">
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

                    <div className="overflow-hidden rounded-3xl border border-slate-200/80 bg-white p-4 shadow-sm transition hover:shadow-md sm:p-6">
                        <div className="overflow-hidden rounded-2xl border border-slate-100 bg-[#F8FAFD]">
                            <img
                                src="/images/terapi-ori-poster.jpg"
                                alt="Terapi Ori - Layanan Terapi Kesehatan"
                                className="mx-auto max-h-[420px] w-full object-contain"
                            />
                        </div>

                        <div className="mt-5 px-2 pb-2">
                            <div className="flex items-center gap-2.5">
                                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#173653] text-white">
                                    <HeartPulse className="size-5" />
                                </div>
                                <h3 className="text-lg font-bold text-[#173653] sm:text-xl">
                                    Pelayanan Terorganisir
                                </h3>
                            </div>

                            <p className="mt-3 text-sm leading-7 text-slate-600">
                                Sistem informasi berbasis web membantu proses
                                pendaftaran, penjadwalan, dan pengelolaan antrean
                                pasien menjadi lebih terstruktur.
                            </p>
                        </div>
                    </div>
                </div>
            </section>

            {/* VIDEO PENGENALAN */}
            <section className="mx-auto max-w-7xl px-4 pb-14 sm:px-6 sm:pb-20">
                <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
                    <div className="mb-6 flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
                        <div>
                            <span className="text-xs font-bold tracking-widest text-[#315D80] uppercase sm:text-sm">
                                Video Layanan
                            </span>
                            <h2 className="mt-2 text-2xl font-bold text-[#173653] sm:text-3xl">
                                Mengenal Terapi Ori Lebih Dekat
                            </h2>
                        </div>
                        <p className="text-sm text-slate-500">
                            Putar video untuk melihat gambaran layanan Terapi Ori.
                        </p>
                    </div>

                    <div className="overflow-hidden rounded-2xl border border-slate-200 bg-[#0F263D]">
                        <video
                            controls
                            playsInline
                            preload="metadata"
                            poster="/images/terapi-ori-logo.jpg"
                            className="mx-auto max-h-[520px] w-full object-contain"
                        >
                            <source
                                src="/videos/terapi-ori-video.mp4"
                                type="video/mp4"
                            />
                            Browser Anda tidak mendukung pemutaran video HTML5.
                        </video>
                    </div>
                </div>
            </section>

            {/* CARA KERJA */}
            <section className="mx-auto max-w-7xl px-4 pb-14 sm:px-6 sm:pb-20">
                <div className="mb-8 text-center">
                    <span className="text-xs font-bold tracking-widest text-[#315D80] uppercase sm:text-sm">
                        Alur Layanan
                    </span>
                    <h2 className="mt-2 text-2xl font-bold text-[#173653] sm:text-3xl">
                        Bagaimana Terapi Ori Bekerja?
                    </h2>
                </div>

                <div className="grid gap-5 md:grid-cols-3">
                    <div className="relative overflow-hidden rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-7">
                        <span className="pointer-events-none absolute top-4 right-5 text-5xl font-black text-slate-100">
                            01
                        </span>
                        <span className="inline-flex rounded-full bg-blue-50 px-3 py-1 text-xs font-bold text-[#173653]">
                            TAHAP 01
                        </span>
                        <h3 className="mt-4 text-lg font-bold text-[#173653]">
                            Daftar & Pilih Jadwal
                        </h3>
                        <p className="mt-2 text-sm leading-6 text-slate-600">
                            Buat akun pasien, pilih tanggal dan jam kunjungan
                            yang tersedia, lalu dapatkan nomor antrean otomatis.
                        </p>
                    </div>

                    <div className="relative overflow-hidden rounded-3xl border border-blue-200 bg-[#EFF5FB] p-6 shadow-sm sm:p-7">
                        <span className="pointer-events-none absolute top-4 right-5 text-5xl font-black text-blue-200/70">
                            02
                        </span>
                        <span className="inline-flex rounded-full bg-white px-3 py-1 text-xs font-bold text-[#173653]">
                            TAHAP 02
                        </span>
                        <h3 className="mt-4 text-lg font-bold text-[#173653]">
                            Datang Sesuai Antrean
                        </h3>
                        <p className="mt-2 text-sm leading-6 text-slate-600">
                            Pantau status kunjungan dari dashboard pasien dan
                            datang sesuai jam sesi yang telah dipilih.
                        </p>
                    </div>

                    <div className="relative overflow-hidden rounded-3xl bg-[#173653] p-6 text-white shadow-md sm:p-7">
                        <span className="pointer-events-none absolute top-4 right-5 text-5xl font-black text-white/10">
                            03
                        </span>
                        <span className="inline-flex rounded-full bg-white/15 px-3 py-1 text-xs font-bold text-sky-200">
                            TAHAP 03
                        </span>
                        <h3 className="mt-4 text-lg font-bold text-white">
                            Pembayaran & Kuitansi
                        </h3>
                        <p className="mt-2 text-sm leading-6 text-blue-100">
                            Setelah sesi selesai, selesaikan pembayaran melalui
                            Tunai, QRIS, atau Transfer Bank dan unduh kuitansi.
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
