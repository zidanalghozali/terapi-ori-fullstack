import { useState } from 'react';
import { Head, Link } from '@inertiajs/react';
import {
    ArrowRight,
    CalendarDays,
    CheckCircle2,
    Clock,
    Menu,
    Sun,
    Moon,
    Users,
    X,
} from 'lucide-react';
import { login } from '@/routes';

export default function Jadwal() {
    const [menuTerbuka, setMenuTerbuka] = useState(false);

    const navClass =
        'rounded-lg px-4 py-2.5 text-sm font-medium transition-colors hover:bg-slate-100 hover:text-[#173653]';

    const ketentuan = [
        'Setiap slot pelayanan memiliki durasi 15 menit.',
        'Pasien dapat memilih tanggal kunjungan dari Senin sampai Minggu.',
        'Jumlah slot tersedia sebanyak 14 pasien setiap hari.',
        'Jadwal yang sudah terisi tidak dapat dipilih kembali oleh pasien lain.',
        'Pasien disarankan datang sesuai waktu yang telah dipilih.',
    ];

    return (
        <>
            <Head title="Jadwal Operasional - Terapi Ori" />

            <div className="min-h-screen overflow-x-hidden bg-[#F5F7FB] text-slate-800">
                {/* NAVBAR */}
                <header className="sticky top-0 z-50 border-b border-slate-200/80 bg-white/95 shadow-sm backdrop-blur">
                    <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6">
                        <Link
                            href="/"
                            onClick={() => setMenuTerbuka(false)}
                            className="flex items-center gap-3"
                        >
                            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#173653] text-lg font-bold text-white shadow-sm">
                                TO
                            </div>

                            <div>
                                <h1 className="text-lg font-bold tracking-tight text-[#173653]">
                                    Terapi Ori
                                </h1>
                                <p className="text-xs text-slate-500">
                                    Layanan Terapi
                                </p>
                            </div>
                        </Link>

                        <nav className="hidden items-center gap-2 md:flex">
                            <Link href="/" className={navClass}>
                                Beranda
                            </Link>

                            <Link
                                href="/tentang-kami"
                                className={navClass}
                            >
                                Tentang Kami
                            </Link>

                            <Link
                                href="/jadwal"
                                className="rounded-lg bg-slate-100 px-4 py-2.5 text-sm font-semibold text-[#173653]"
                            >
                                Jadwal
                            </Link>

                            <Link
                                href="/pendaftaran"
                                className={navClass}
                            >
                                Pendaftaran
                            </Link>
                        </nav>

                        <div className="hidden md:block">
                            <Link
                                href={login()}
                                className="inline-flex items-center justify-center rounded-xl bg-[#173653] px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#244968]"
                            >
                                Login Admin / Pasien
                            </Link>
                        </div>

                        <button
                            type="button"
                            onClick={() => setMenuTerbuka(!menuTerbuka)}
                            aria-label={
                                menuTerbuka ? 'Tutup menu' : 'Buka menu'
                            }
                            aria-expanded={menuTerbuka}
                            aria-controls="mobile-navigation"
                            className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 text-[#173653] transition hover:bg-slate-100 md:hidden"
                        >
                            {menuTerbuka ? (
                                <X size={22} />
                            ) : (
                                <Menu size={22} />
                            )}
                        </button>
                    </div>

                    {menuTerbuka && (
                        <nav
                            id="mobile-navigation"
                            className="border-t border-slate-200 bg-white px-4 py-4 shadow-lg md:hidden"
                        >
                            <div className="flex flex-col gap-1">
                                <Link
                                    href="/"
                                    onClick={() => setMenuTerbuka(false)}
                                    className={navClass}
                                >
                                    Beranda
                                </Link>

                                <Link
                                    href="/tentang-kami"
                                    onClick={() => setMenuTerbuka(false)}
                                    className={navClass}
                                >
                                    Tentang Kami
                                </Link>

                                <Link
                                    href="/jadwal"
                                    onClick={() => setMenuTerbuka(false)}
                                    className="rounded-lg bg-slate-100 px-4 py-2.5 text-sm font-semibold text-[#173653]"
                                >
                                    Jadwal
                                </Link>

                                <Link
                                    href="/pendaftaran"
                                    onClick={() => setMenuTerbuka(false)}
                                    className={navClass}
                                >
                                    Pendaftaran
                                </Link>

                                <Link
                                    href={login()}
                                    onClick={() => setMenuTerbuka(false)}
                                    className="mt-2 inline-flex items-center justify-center rounded-xl bg-[#173653] px-4 py-3 text-sm font-semibold text-white transition hover:bg-[#244968]"
                                >
                                    Login Admin / Pasien
                                </Link>
                            </div>
                        </nav>
                    )}
                </header>

                <main>
                    {/* HERO */}
                    <section className="bg-gradient-to-br from-[#173653] to-[#244968] px-4 py-16 text-white sm:px-6 sm:py-20 md:py-24">
                        <div className="mx-auto max-w-5xl text-center">
                            <span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-2 text-xs font-semibold text-slate-100 sm:text-sm">
                                <CalendarDays size={15} />
                                Informasi Waktu Pelayanan
                            </span>

                            <h2 className="mt-6 text-3xl font-bold leading-tight tracking-tight sm:text-4xl md:text-5xl">
                                Jadwal Operasional
                            </h2>

                            <p className="mx-auto mt-5 max-w-3xl text-sm leading-7 text-slate-200 sm:text-base sm:leading-8 md:text-lg">
                                Ketahui waktu pelayanan Terapi Ori dan pilih
                                jadwal kunjungan yang sesuai dengan kebutuhan
                                Anda.
                            </p>
                        </div>
                    </section>

                    {/* HARI OPERASIONAL */}
                    <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 sm:py-16">
                        <div className="rounded-2xl border border-slate-200/80 bg-white p-6 text-center shadow-sm sm:p-10 md:p-12">
                            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-[#173653] text-white shadow-sm">
                                <CalendarDays size={30} />
                            </div>

                            <h2 className="mt-5 text-xl font-bold text-[#173653] sm:text-2xl">
                                Pelayanan Setiap Hari
                            </h2>

                            <p className="mt-3 text-base font-semibold text-[#173653] sm:text-lg">
                                Senin – Minggu
                            </p>

                            <p className="mt-2 text-sm leading-6 text-slate-500 sm:text-base">
                                Tidak ada hari libur rutin dalam jadwal
                                operasional.
                            </p>

                            <div className="mt-6 inline-flex items-center gap-2 rounded-full bg-slate-100 px-4 py-2 text-xs font-semibold text-[#173653] sm:text-sm">
                                <CheckCircle2 size={16} />
                                7 hari dalam seminggu
                            </div>
                        </div>
                    </section>

                    {/* SESI PELAYANAN */}
                    <section className="border-y border-slate-200/70 bg-white px-4 py-14 sm:px-6 sm:py-16">
                        <div className="mx-auto max-w-7xl">
                            <div className="text-center">
                                <span className="text-xs font-bold uppercase tracking-widest text-[#173653] sm:text-sm">
                                    Waktu Kunjungan
                                </span>

                                <h2 className="mt-3 text-2xl font-bold tracking-tight text-[#173653] sm:text-3xl md:text-4xl">
                                    Pilihan Sesi Terapi
                                </h2>

                                <p className="mt-4 text-sm text-slate-600 sm:text-base">
                                    Tersedia dua sesi pelayanan setiap hari.
                                </p>
                            </div>

                            <div className="mx-auto mt-9 grid max-w-5xl gap-5 sm:mt-12 md:grid-cols-2">
                                {/* SESI PERTAMA */}
                                <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm">
                                    <div className="bg-[#173653] p-6 text-white sm:p-7">
                                        <div className="flex items-center gap-3">
                                            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-white/10">
                                                <Sun size={23} />
                                            </div>

                                            <div>
                                                <p className="text-xs font-semibold tracking-wider text-slate-200">
                                                    SESI PERTAMA
                                                </p>
                                                <p className="mt-1 text-sm text-slate-200">
                                                    Sore hari
                                                </p>
                                            </div>
                                        </div>

                                        <h3 className="mt-6 text-3xl font-bold tracking-tight sm:text-4xl">
                                            16.00 – 17.30
                                        </h3>
                                    </div>

                                    <div className="space-y-4 p-6 sm:p-7">
                                        <div className="flex items-center justify-between gap-3 border-b border-slate-100 pb-4">
                                            <span className="flex items-center gap-2 text-sm text-slate-600 sm:text-base">
                                                <Users size={17} />
                                                Jumlah slot
                                            </span>
                                            <span className="text-sm font-bold text-[#173653] sm:text-base">
                                                6 pasien
                                            </span>
                                        </div>

                                        <div className="flex items-center justify-between gap-3 border-b border-slate-100 pb-4">
                                            <span className="flex items-center gap-2 text-sm text-slate-600 sm:text-base">
                                                <Clock size={17} />
                                                Durasi per slot
                                            </span>
                                            <span className="text-sm font-bold text-[#173653] sm:text-base">
                                                15 menit
                                            </span>
                                        </div>

                                        <div className="flex items-center justify-between gap-3">
                                            <span className="text-sm text-slate-600 sm:text-base">
                                                Waktu mulai
                                            </span>
                                            <span className="text-sm font-bold text-[#173653] sm:text-base">
                                                16.00
                                            </span>
                                        </div>
                                    </div>
                                </div>

                                {/* SESI KEDUA */}
                                <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm">
                                    <div className="bg-[#244968] p-6 text-white sm:p-7">
                                        <div className="flex items-center gap-3">
                                            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-white/10">
                                                <Moon size={23} />
                                            </div>

                                            <div>
                                                <p className="text-xs font-semibold tracking-wider text-slate-200">
                                                    SESI KEDUA
                                                </p>
                                                <p className="mt-1 text-sm text-slate-200">
                                                    Malam hari
                                                </p>
                                            </div>
                                        </div>

                                        <h3 className="mt-6 text-3xl font-bold tracking-tight sm:text-4xl">
                                            20.00 – 22.00
                                        </h3>
                                    </div>

                                    <div className="space-y-4 p-6 sm:p-7">
                                        <div className="flex items-center justify-between gap-3 border-b border-slate-100 pb-4">
                                            <span className="flex items-center gap-2 text-sm text-slate-600 sm:text-base">
                                                <Users size={17} />
                                                Jumlah slot
                                            </span>
                                            <span className="text-sm font-bold text-[#173653] sm:text-base">
                                                8 pasien
                                            </span>
                                        </div>

                                        <div className="flex items-center justify-between gap-3 border-b border-slate-100 pb-4">
                                            <span className="flex items-center gap-2 text-sm text-slate-600 sm:text-base">
                                                <Clock size={17} />
                                                Durasi per slot
                                            </span>
                                            <span className="text-sm font-bold text-[#173653] sm:text-base">
                                                15 menit
                                            </span>
                                        </div>

                                        <div className="flex items-center justify-between gap-3">
                                            <span className="text-sm text-slate-600 sm:text-base">
                                                Waktu mulai
                                            </span>
                                            <span className="text-sm font-bold text-[#173653] sm:text-base">
                                                20.00
                                            </span>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <div className="mx-auto mt-6 flex max-w-5xl items-center justify-center gap-2 rounded-xl border border-slate-200 bg-[#F5F7FB] px-4 py-4 text-center text-sm text-slate-600">
                                <Users size={18} className="shrink-0 text-[#173653]" />
                                Total kapasitas pelayanan: <strong className="text-[#173653]">14 pasien per hari</strong>
                            </div>
                        </div>
                    </section>

                    {/* KETENTUAN JADWAL */}
                    <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 sm:py-16">
                        <div className="mx-auto max-w-4xl">
                            <div className="text-center">
                                <span className="text-xs font-bold uppercase tracking-widest text-[#173653] sm:text-sm">
                                    Informasi Antrean
                                </span>

                                <h2 className="mt-3 text-2xl font-bold tracking-tight text-[#173653] sm:text-3xl">
                                    Ketentuan Jadwal
                                </h2>

                                <p className="mx-auto mt-4 max-w-2xl text-sm leading-7 text-slate-600 sm:text-base">
                                    Perhatikan informasi berikut sebelum
                                    memilih jadwal kunjungan.
                                </p>
                            </div>

                            <div className="mt-8 space-y-3 sm:mt-10 sm:space-y-4">
                                {ketentuan.map((item, index) => (
                                    <div
                                        key={index}
                                        className="flex items-start gap-3 rounded-xl border border-slate-200/80 bg-white p-4 shadow-sm sm:gap-4 sm:p-5"
                                    >
                                        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#173653] text-sm font-bold text-white">
                                            {index + 1}
                                        </div>

                                        <p className="pt-1 text-sm leading-6 text-slate-600 sm:text-base sm:leading-7">
                                            {item}
                                        </p>
                                    </div>
                                ))}
                            </div>

                            <p className="mt-6 text-center text-xs leading-6 text-slate-500 sm:text-sm">
                                Ketersediaan jadwal dapat berubah sesuai
                                jumlah pendaftaran dan pengaturan admin.
                            </p>
                        </div>
                    </section>

                    {/* CTA */}
                    <section className="px-4 pb-14 sm:px-6 sm:pb-16">
                        <div className="mx-auto max-w-5xl rounded-2xl bg-gradient-to-br from-[#173653] to-[#244968] px-5 py-10 text-center text-white shadow-sm sm:px-10 sm:py-12 md:px-16">
                            <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">
                                Sudah Menentukan Waktu Kunjungan?
                            </h2>

                            <p className="mx-auto mt-4 max-w-2xl text-sm leading-7 text-slate-200 sm:text-base">
                                Silakan lanjutkan ke halaman pendaftaran
                                untuk memilih tanggal dan slot waktu yang
                                masih tersedia.
                            </p>

                            <Link
                                href="/pendaftaran"
                                className="mt-7 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-white px-7 py-3.5 text-sm font-semibold text-[#173653] transition hover:bg-slate-100 sm:mt-8 sm:w-auto sm:text-base"
                            >
                                Daftar Sekarang
                                <ArrowRight size={17} />
                            </Link>
                        </div>
                    </section>
                </main>

                {/* FOOTER */}
                <footer className="border-t border-slate-200 bg-white">
                    <div className="mx-auto flex max-w-7xl flex-col gap-3 px-4 py-7 sm:px-6 sm:py-8 md:flex-row md:items-center md:justify-between">
                        <div>
                            <p className="font-bold text-[#173653]">
                                Terapi Ori
                            </p>
                            <p className="mt-1 text-xs text-slate-500">
                                Layanan Terapi
                            </p>
                        </div>

                        <p className="text-xs leading-6 text-slate-500 sm:text-sm">
                            © {new Date().getFullYear()} Terapi Ori. Seluruh
                            hak cipta dilindungi.
                        </p>
                    </div>
                </footer>
            </div>
        </>
    );
}
