import { useState } from 'react';
import { Head, Link } from '@inertiajs/react';
import { login } from '@/routes';

export default function Jadwal() {
    const [menuTerbuka, setMenuTerbuka] = useState(false);

    return (
        <>
            <Head title="Jadwal Operasional - Terapi Ori" />

            <div className="min-h-screen overflow-x-hidden bg-slate-50 text-slate-800">
                {/* Navbar */}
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

                        {/* Navigasi Desktop */}
                        <nav className="hidden items-center gap-8 text-sm font-medium md:flex">
                            <Link href="/" className="transition hover:text-[#1E3A5F]">
                                Beranda
                            </Link>

                            <Link
                                href="/tentang-kami"
                                className="transition hover:text-[#1E3A5F]"
                            >
                                Tentang Kami
                            </Link>

                            <Link
                                href="/jadwal"
                                className="font-bold text-[#1E3A5F]"
                            >
                                Jadwal
                            </Link>

                            <Link
                                href="/pendaftaran"
                                className="transition hover:text-[#1E3A5F]"
                            >
                                Pendaftaran
                            </Link>
                        </nav>

                        {/* Login Desktop */}
                        <Link
                            href={login()}
                            className="hidden rounded-lg bg-[#1E3A5F] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#162D4A] md:inline-flex"
                        >
                            Login Admin / Pasien
                        </Link>

                        {/* Tombol Hamburger Mobile */}
                        <button
                            type="button"
                            onClick={() => setMenuTerbuka(!menuTerbuka)}
                            aria-label={menuTerbuka ? 'Tutup menu' : 'Buka menu'}
                            aria-expanded={menuTerbuka}
                            className="flex h-10 w-10 items-center justify-center rounded-lg border border-slate-200 text-[#1E3A5F] transition hover:bg-slate-100 md:hidden"
                        >
                            {menuTerbuka ? (
                                <svg
                                    xmlns="http://www.w3.org/2000/svg"
                                    className="h-6 w-6"
                                    fill="none"
                                    viewBox="0 0 24 24"
                                    stroke="currentColor"
                                    strokeWidth={2}
                                >
                                    <path
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        d="M6 18L18 6M6 6l12 12"
                                    />
                                </svg>
                            ) : (
                                <svg
                                    xmlns="http://www.w3.org/2000/svg"
                                    className="h-6 w-6"
                                    fill="none"
                                    viewBox="0 0 24 24"
                                    stroke="currentColor"
                                    strokeWidth={2}
                                >
                                    <path
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        d="M4 6h16M4 12h16M4 18h16"
                                    />
                                </svg>
                            )}
                        </button>
                    </div>

                    {/* Navigasi Mobile */}
                    {menuTerbuka && (
                        <nav className="border-t border-slate-200 bg-white px-4 py-4 shadow-lg md:hidden">
                            <div className="flex flex-col gap-1">
                                <Link
                                    href="/"
                                    onClick={() => setMenuTerbuka(false)}
                                    className="rounded-lg px-4 py-3 text-sm font-medium text-slate-700 transition hover:bg-slate-50 hover:text-[#1E3A5F]"
                                >
                                    Beranda
                                </Link>

                                <Link
                                    href="/tentang-kami"
                                    onClick={() => setMenuTerbuka(false)}
                                    className="rounded-lg px-4 py-3 text-sm font-medium text-slate-700 transition hover:bg-slate-50 hover:text-[#1E3A5F]"
                                >
                                    Tentang Kami
                                </Link>

                                <Link
                                    href="/jadwal"
                                    onClick={() => setMenuTerbuka(false)}
                                    className="rounded-lg bg-blue-50 px-4 py-3 text-sm font-bold text-[#1E3A5F]"
                                >
                                    Jadwal
                                </Link>

                                <Link
                                    href="/pendaftaran"
                                    onClick={() => setMenuTerbuka(false)}
                                    className="rounded-lg px-4 py-3 text-sm font-medium text-slate-700 transition hover:bg-slate-50 hover:text-[#1E3A5F]"
                                >
                                    Pendaftaran
                                </Link>

                                <Link
                                    href={login()}
                                    onClick={() => setMenuTerbuka(false)}
                                    className="mt-2 rounded-lg bg-[#1E3A5F] px-4 py-3 text-center text-sm font-semibold text-white transition hover:bg-[#162D4A]"
                                >
                                    Login Admin / Pasien
                                </Link>
                            </div>
                        </nav>
                    )}
                </header>

                <main>
                    {/* Hero */}
                    <section className="bg-gradient-to-br from-[#162D4A] to-[#1E3A5F] px-4 py-14 text-white sm:px-6 sm:py-20 md:py-24">
                        <div className="mx-auto max-w-5xl text-center">
                            <span className="inline-flex rounded-full bg-white/10 px-4 py-2 text-xs font-semibold text-slate-200 sm:text-sm">
                                Informasi Waktu Pelayanan
                            </span>

                            <h2 className="mt-5 text-3xl font-extrabold leading-tight sm:mt-6 sm:text-4xl md:text-5xl">
                                Jadwal Operasional
                            </h2>

                            <p className="mx-auto mt-4 max-w-3xl text-sm leading-7 text-slate-200 sm:mt-6 sm:text-base sm:leading-8 md:text-lg">
                                Ketahui waktu pelayanan Terapi Ori dan pilih
                                jadwal kunjungan yang sesuai dengan kebutuhan Anda.
                            </p>
                        </div>
                    </section>

                    {/* Hari Operasional */}
                    <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16">
                        <div className="rounded-2xl border border-slate-200 bg-white p-6 text-center shadow-sm sm:rounded-3xl sm:p-10 md:p-12">
                            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-50 text-2xl sm:h-16 sm:w-16 sm:text-3xl">
                                📅
                            </div>

                            <h2 className="mt-5 text-xl font-bold text-[#162D4A] sm:text-2xl">
                                Pelayanan Setiap Hari
                            </h2>

                            <p className="mt-3 text-base font-semibold text-[#1E3A5F] sm:text-lg">
                                Senin – Minggu
                            </p>

                            <p className="mt-2 text-sm leading-6 text-slate-500 sm:text-base">
                                Tidak ada hari libur rutin dalam jadwal operasional.
                            </p>
                        </div>
                    </section>

                    {/* Sesi Pelayanan */}
                    <section className="bg-slate-100 px-4 py-14 sm:px-6 sm:py-20">
                        <div className="mx-auto max-w-7xl">
                            <div className="text-center">
                                <span className="text-xs font-bold uppercase tracking-widest text-[#1E3A5F] sm:text-sm">
                                    Waktu Kunjungan
                                </span>

                                <h2 className="mt-3 text-2xl font-bold text-[#162D4A] sm:text-3xl md:text-4xl">
                                    Pilihan Sesi Terapi
                                </h2>

                                <p className="mt-3 text-sm text-slate-600 sm:mt-4 sm:text-base">
                                    Tersedia dua sesi pelayanan setiap hari.
                                </p>
                            </div>

                            <div className="mx-auto mt-8 grid max-w-5xl gap-5 sm:mt-12 sm:gap-8 md:grid-cols-2">
                                {/* Sesi Pertama */}
                                <div className="overflow-hidden rounded-2xl bg-white shadow-sm sm:rounded-3xl">
                                    <div className="bg-[#1E3A5F] p-5 text-white sm:p-7">
                                        <p className="text-xs font-semibold text-slate-200 sm:text-sm">
                                            SESI PERTAMA
                                        </p>

                                        <h3 className="mt-3 text-2xl font-bold sm:text-3xl">
                                            16.00 – 17.30
                                        </h3>

                                        <p className="mt-2 text-sm text-slate-200">
                                            Sore hari
                                        </p>
                                    </div>

                                    <div className="p-5 sm:p-7">
                                        <div className="flex items-center justify-between gap-3 border-b border-slate-100 pb-4">
                                            <span className="text-sm text-slate-600 sm:text-base">
                                                Jumlah slot
                                            </span>
                                            <span className="text-sm font-bold text-[#162D4A] sm:text-base">
                                                6 pasien
                                            </span>
                                        </div>

                                        <div className="mt-4 flex items-center justify-between gap-3 border-b border-slate-100 pb-4">
                                            <span className="text-sm text-slate-600 sm:text-base">
                                                Durasi per slot
                                            </span>
                                            <span className="text-sm font-bold text-[#162D4A] sm:text-base">
                                                15 menit
                                            </span>
                                        </div>

                                        <div className="mt-4 flex items-center justify-between gap-3">
                                            <span className="text-sm text-slate-600 sm:text-base">
                                                Waktu mulai
                                            </span>
                                            <span className="text-sm font-bold text-[#162D4A] sm:text-base">
                                                16.00
                                            </span>
                                        </div>
                                    </div>
                                </div>

                                {/* Sesi Kedua */}
                                <div className="overflow-hidden rounded-2xl bg-white shadow-sm sm:rounded-3xl">
                                    <div className="bg-[#162D4A] p-5 text-white sm:p-7">
                                        <p className="text-xs font-semibold text-slate-200 sm:text-sm">
                                            SESI KEDUA
                                        </p>

                                        <h3 className="mt-3 text-2xl font-bold sm:text-3xl">
                                            20.00 – 22.00
                                        </h3>

                                        <p className="mt-2 text-sm text-slate-200">
                                            Malam hari
                                        </p>
                                    </div>

                                    <div className="p-5 sm:p-7">
                                        <div className="flex items-center justify-between gap-3 border-b border-slate-100 pb-4">
                                            <span className="text-sm text-slate-600 sm:text-base">
                                                Jumlah slot
                                            </span>
                                            <span className="text-sm font-bold text-[#162D4A] sm:text-base">
                                                8 pasien
                                            </span>
                                        </div>

                                        <div className="mt-4 flex items-center justify-between gap-3 border-b border-slate-100 pb-4">
                                            <span className="text-sm text-slate-600 sm:text-base">
                                                Durasi per slot
                                            </span>
                                            <span className="text-sm font-bold text-[#162D4A] sm:text-base">
                                                15 menit
                                            </span>
                                        </div>

                                        <div className="mt-4 flex items-center justify-between gap-3">
                                            <span className="text-sm text-slate-600 sm:text-base">
                                                Waktu mulai
                                            </span>
                                            <span className="text-sm font-bold text-[#162D4A] sm:text-base">
                                                20.00
                                            </span>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </section>

                    {/* Informasi Slot */}
                    <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 sm:py-20">
                        <div className="mx-auto max-w-4xl">
                            <div className="text-center">
                                <span className="text-xs font-bold uppercase tracking-widest text-[#1E3A5F] sm:text-sm">
                                    Informasi Antrean
                                </span>

                                <h2 className="mt-3 text-2xl font-bold text-[#162D4A] sm:text-3xl">
                                    Ketentuan Jadwal
                                </h2>
                            </div>

                            <div className="mt-8 space-y-3 sm:mt-10 sm:space-y-4">
                                {[
                                    'Setiap slot pelayanan memiliki durasi 15 menit.',
                                    'Pasien dapat memilih tanggal kunjungan dari Senin sampai Minggu.',
                                    'Jumlah slot tersedia sebanyak 14 pasien setiap hari.',
                                    'Jadwal yang sudah terisi tidak dapat dipilih kembali oleh pasien lain.',
                                    'Pasien disarankan datang sesuai waktu yang telah dipilih.',
                                ].map((item, index) => (
                                    <div
                                        key={index}
                                        className="flex items-start gap-3 rounded-xl border border-slate-200 bg-white p-4 sm:gap-4 sm:rounded-2xl sm:p-5"
                                    >
                                        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-blue-50 text-sm font-bold text-[#1E3A5F]">
                                            {index + 1}
                                        </div>

                                        <p className="pt-1 text-sm leading-6 text-slate-600 sm:text-base sm:leading-7">
                                            {item}
                                        </p>
                                    </div>
                                ))}
                            </div>

                            <p className="mt-5 text-center text-xs leading-6 text-slate-500 sm:mt-6 sm:text-sm">
                                Ketersediaan jadwal dapat berubah sesuai jumlah
                                pendaftaran dan pengaturan admin.
                            </p>
                        </div>
                    </section>

                    {/* CTA */}
                    <section className="px-4 pb-14 sm:px-6 sm:pb-20">
                        <div className="mx-auto max-w-5xl rounded-2xl bg-[#162D4A] px-5 py-10 text-center text-white sm:rounded-3xl sm:px-10 sm:py-12 md:px-16">
                            <h2 className="text-2xl font-bold sm:text-3xl">
                                Sudah Menentukan Waktu Kunjungan?
                            </h2>

                            <p className="mx-auto mt-4 max-w-2xl text-sm leading-7 text-slate-200 sm:text-base">
                                Silakan lanjutkan ke halaman pendaftaran untuk
                                memilih tanggal dan slot waktu yang masih tersedia.
                            </p>

                            <Link
                                href="/pendaftaran"
                                className="mt-7 inline-flex w-full items-center justify-center rounded-xl bg-white px-7 py-3.5 text-sm font-semibold text-[#1E3A5F] transition hover:bg-slate-100 sm:mt-8 sm:w-auto sm:text-base"
                            >
                                Daftar Sekarang
                            </Link>
                        </div>
                    </section>
                </main>

                {/* Footer */}
                <footer className="border-t border-slate-200 bg-white">
                    <div className="mx-auto flex max-w-7xl flex-col gap-2 px-4 py-7 text-center sm:px-6 sm:py-8 md:flex-row md:items-center md:justify-between md:text-left">
                        <p className="font-bold text-[#162D4A]">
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
