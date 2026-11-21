import { useState } from 'react';
import { Head, Link } from '@inertiajs/react';
import { login } from '@/routes';

export default function TentangKami() {
    const [menuOpen, setMenuOpen] = useState(false);

    const closeMenu = () => setMenuOpen(false);

    const keunggulan = [
        {
            icon: '📝',
            title: 'Pendaftaran Online',
            description:
                'Memudahkan pasien mengisi data pendaftaran melalui website.',
        },
        {
            icon: '🗓️',
            title: 'Penjadwalan Teratur',
            description:
                'Pasien dapat memilih waktu kunjungan berdasarkan slot yang tersedia.',
        },
        {
            icon: '📋',
            title: 'Manajemen Antrean',
            description:
                'Membantu pengelolaan data pasien dan antrean kunjungan secara terpusat.',
        },
    ];

    const alurPelayanan = [
        {
            number: '01',
            title: 'Pendaftaran',
            description:
                'Pasien mengisi formulir pendaftaran melalui website.',
        },
        {
            number: '02',
            title: 'Pemilihan Jadwal',
            description:
                'Pasien memilih tanggal dan waktu kunjungan yang tersedia.',
        },
        {
            number: '03',
            title: 'Kunjungan',
            description:
                'Pasien datang sesuai jadwal untuk mendapatkan pelayanan.',
        },
    ];

    return (
        <>
            <Head title="Tentang Kami - Terapi Ori" />

            <div className="min-h-screen overflow-x-hidden bg-slate-50 text-slate-800">

                {/* NAVBAR */}
                <header className="sticky top-0 z-50 border-b border-slate-200 bg-white/95 backdrop-blur">
                    <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6 sm:py-4">

                        <Link
                            href="/"
                            onClick={closeMenu}
                            className="flex items-center gap-3"
                        >
                            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#1E3A5F] text-lg font-bold text-white sm:h-11 sm:w-11">
                                TO
                            </div>

                            <div>
                                <h1 className="text-base font-bold text-[#1E3A5F] sm:text-lg">
                                    Terapi Ori
                                </h1>
                                <p className="text-xs text-slate-500">
                                    Layanan Terapi
                                </p>
                            </div>
                        </Link>

                        {/* MENU DESKTOP */}
                        <nav className="hidden items-center gap-8 text-sm font-medium md:flex">
                            <Link href="/" className="transition hover:text-[#1E3A5F]">
                                Beranda
                            </Link>

                            <Link
                                href="/tentang-kami"
                                className="font-bold text-[#1E3A5F]"
                            >
                                Tentang Kami
                            </Link>

                            <Link href="/jadwal" className="transition hover:text-[#1E3A5F]">
                                Jadwal
                            </Link>

                            <Link href="/pendaftaran" className="transition hover:text-[#1E3A5F]">
                                Pendaftaran
                            </Link>
                        </nav>

                        {/* LOGIN DESKTOP */}
                        <Link
                            href={login()}
                            className="hidden rounded-lg bg-[#1E3A5F] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#162D4A] md:inline-flex"
                        >
                            Login Admin / Pasien
                        </Link>

                        {/* HAMBURGER MOBILE */}
                        <button
                            type="button"
                            onClick={() => setMenuOpen(!menuOpen)}
                            aria-label={menuOpen ? 'Tutup menu navigasi' : 'Buka menu navigasi'}
                            aria-expanded={menuOpen}
                            aria-controls="mobile-navigation"
                            className="flex h-10 w-10 items-center justify-center rounded-lg border border-slate-200 text-[#1E3A5F] transition hover:bg-slate-100 md:hidden"
                        >
                            {menuOpen ? (
                                <svg
                                    xmlns="http://www.w3.org/2000/svg"
                                    fill="none"
                                    viewBox="0 0 24 24"
                                    strokeWidth={2}
                                    stroke="currentColor"
                                    className="h-6 w-6"
                                >
                                    <path
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        d="M6 18 18 6M6 6l12 12"
                                    />
                                </svg>
                            ) : (
                                <svg
                                    xmlns="http://www.w3.org/2000/svg"
                                    fill="none"
                                    viewBox="0 0 24 24"
                                    strokeWidth={2}
                                    stroke="currentColor"
                                    className="h-6 w-6"
                                >
                                    <path
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        d="M3.75 6.75h16.5M3.75 12h16.5m-16.5 5.25h16.5"
                                    />
                                </svg>
                            )}
                        </button>
                    </div>

                    {/* MENU MOBILE */}
                    {menuOpen && (
                        <nav
                            id="mobile-navigation"
                            className="border-t border-slate-200 bg-white px-4 py-4 shadow-lg md:hidden sm:px-6"
                        >
                            <div className="flex flex-col gap-1 text-sm font-medium">

                                <Link
                                    href="/"
                                    onClick={closeMenu}
                                    className="rounded-lg px-4 py-3 transition hover:bg-slate-100 hover:text-[#1E3A5F]"
                                >
                                    Beranda
                                </Link>

                                <Link
                                    href="/tentang-kami"
                                    onClick={closeMenu}
                                    className="rounded-lg bg-slate-100 px-4 py-3 font-bold text-[#1E3A5F]"
                                >
                                    Tentang Kami
                                </Link>

                                <Link
                                    href="/jadwal"
                                    onClick={closeMenu}
                                    className="rounded-lg px-4 py-3 transition hover:bg-slate-100 hover:text-[#1E3A5F]"
                                >
                                    Jadwal
                                </Link>

                                <Link
                                    href="/pendaftaran"
                                    onClick={closeMenu}
                                    className="rounded-lg px-4 py-3 transition hover:bg-slate-100 hover:text-[#1E3A5F]"
                                >
                                    Pendaftaran
                                </Link>

                                <Link
                                    href={login()}
                                    onClick={closeMenu}
                                    className="mt-2 rounded-lg bg-[#1E3A5F] px-4 py-3 text-center font-semibold text-white transition hover:bg-[#162D4A]"
                                >
                                    Login Admin / Pasien
                                </Link>
                            </div>
                        </nav>
                    )}
                </header>

                <main>

                    {/* HERO */}
                    <section className="bg-gradient-to-br from-[#162D4A] to-[#1E3A5F] px-4 py-14 text-white sm:px-6 sm:py-20 md:py-28">
                        <div className="mx-auto max-w-5xl text-center">

                            <span className="inline-flex rounded-full bg-white/10 px-4 py-2 text-xs font-semibold text-slate-200 sm:text-sm">
                                Mengenal Kami Lebih Dekat
                            </span>

                            <h2 className="mt-5 text-3xl font-extrabold leading-tight sm:mt-6 sm:text-4xl md:text-5xl">
                                Tentang Terapi Ori
                            </h2>

                            <p className="mx-auto mt-5 max-w-3xl text-sm leading-7 text-slate-200 sm:mt-6 sm:text-base sm:leading-8 md:text-lg">
                                Mengenal layanan, sistem pelayanan, dan komitmen
                                Terapi Ori dalam memberikan pengalaman pendaftaran
                                serta penjadwalan terapi yang lebih teratur.
                            </p>
                        </div>
                    </section>

                    {/* PROFIL */}
                    <section className="mx-auto grid max-w-7xl items-center gap-8 px-4 py-14 sm:px-6 sm:py-20 md:grid-cols-2 md:gap-12">

                        <div>
                            <span className="text-xs font-bold uppercase tracking-widest text-[#1E3A5F] sm:text-sm">
                                Profil Kami
                            </span>

                            <h2 className="mt-3 text-2xl font-bold leading-tight text-[#162D4A] sm:text-3xl md:text-4xl">
                                Mengenal Lebih Dekat Layanan Terapi Ori
                            </h2>

                            <p className="mt-5 text-sm leading-7 text-slate-600 sm:mt-6 sm:text-base sm:leading-8">
                                Terapi Ori merupakan layanan terapi yang
                                menggunakan metode aliran listrik secara langsung
                                antara praktisi dan pasien. Pelaksanaan terapi
                                perlu didahului konsultasi untuk mengetahui
                                prosedur, keamanan, serta kesesuaian terapi
                                dengan kondisi pasien.
                            </p>

                            <p className="mt-4 text-sm leading-7 text-slate-600 sm:text-base sm:leading-8">
                                Untuk mendukung pelayanan, Terapi Ori menyediakan
                                sistem informasi berbasis web yang membantu
                                proses pendaftaran pasien, pemilihan jadwal,
                                pengelolaan antrean, dan pencatatan kunjungan.
                            </p>
                        </div>

                        <div className="rounded-3xl bg-white p-6 shadow-xl shadow-slate-900/5 sm:p-8">

                            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#1E3A5F] text-2xl font-bold text-white sm:h-16 sm:w-16">
                                TO
                            </div>

                            <h3 className="mt-5 text-xl font-bold text-[#162D4A] sm:mt-6 sm:text-2xl">
                                Pelayanan Lebih Terorganisir
                            </h3>

                            <p className="mt-4 text-sm leading-7 text-slate-600 sm:text-base sm:leading-8">
                                Sistem digital membantu pasien memperoleh
                                informasi jadwal dan melakukan pendaftaran
                                sebelum datang ke tempat pelayanan.
                            </p>
                        </div>
                    </section>

                    {/* KEUNGGULAN */}
                    <section className="bg-slate-100 px-4 py-14 sm:px-6 sm:py-20">
                        <div className="mx-auto max-w-7xl">

                            <div className="mx-auto max-w-2xl text-center">
                                <span className="text-xs font-bold uppercase tracking-widest text-[#1E3A5F] sm:text-sm">
                                    Keunggulan Sistem
                                </span>

                                <h2 className="mt-3 text-2xl font-bold text-[#162D4A] sm:text-3xl md:text-4xl">
                                    Kemudahan dalam Satu Sistem
                                </h2>

                                <p className="mt-4 text-sm leading-7 text-slate-600 sm:text-base">
                                    Sistem informasi Terapi Ori dirancang untuk
                                    membantu proses pelayanan menjadi lebih
                                    terstruktur.
                                </p>
                            </div>

                            <div className="mt-9 grid gap-4 sm:mt-12 sm:gap-6 md:grid-cols-3">

                                {keunggulan.map((item) => (
                                    <div
                                        key={item.title}
                                        className="rounded-2xl bg-white p-6 shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-lg sm:p-7"
                                    >
                                        <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-50 text-2xl">
                                            {item.icon}
                                        </div>

                                        <h3 className="mt-5 text-lg font-bold text-[#162D4A] sm:text-xl">
                                            {item.title}
                                        </h3>

                                        <p className="mt-3 text-sm leading-7 text-slate-600 sm:text-base">
                                            {item.description}
                                        </p>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </section>

                    {/* ALUR PELAYANAN */}
                    <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 sm:py-20">

                        <div className="text-center">
                            <span className="text-xs font-bold uppercase tracking-widest text-[#1E3A5F] sm:text-sm">
                                Alur Pelayanan
                            </span>

                            <h2 className="mt-3 text-2xl font-bold text-[#162D4A] sm:text-3xl md:text-4xl">
                                Bagaimana Prosesnya?
                            </h2>
                        </div>

                        <div className="mx-auto mt-9 grid max-w-5xl gap-4 sm:mt-12 sm:gap-6 md:grid-cols-3">

                            {alurPelayanan.map((item) => (
                                <div
                                    key={item.number}
                                    className="rounded-2xl border border-slate-200 bg-white p-6 transition duration-300 hover:-translate-y-1 hover:shadow-lg sm:p-7"
                                >
                                    <span className="text-3xl font-extrabold text-[#1E3A5F]">
                                        {item.number}
                                    </span>

                                    <h3 className="mt-4 text-lg font-bold text-[#162D4A] sm:mt-5 sm:text-xl">
                                        {item.title}
                                    </h3>

                                    <p className="mt-3 text-sm leading-7 text-slate-600 sm:text-base">
                                        {item.description}
                                    </p>
                                </div>
                            ))}
                        </div>
                    </section>

                    {/* CTA */}
                    <section className="px-4 pb-14 sm:px-6 sm:pb-20">
                        <div className="mx-auto max-w-5xl rounded-3xl bg-[#162D4A] px-5 py-10 text-center text-white sm:px-8 sm:py-12 md:px-16">

                            <h2 className="text-2xl font-bold sm:text-3xl">
                                Ingin Mengetahui Jadwal Pelayanan?
                            </h2>

                            <p className="mx-auto mt-4 max-w-2xl text-sm leading-7 text-slate-200 sm:text-base">
                                Silakan lihat informasi jadwal operasional atau
                                lanjutkan ke halaman pendaftaran untuk melakukan
                                pemesanan jadwal kunjungan.
                            </p>

                            <div className="mt-7 flex flex-col justify-center gap-3 sm:mt-8 sm:flex-row sm:flex-wrap sm:gap-4">

                                <Link
                                    href="/jadwal"
                                    className="inline-flex w-full items-center justify-center rounded-xl border border-white/40 px-7 py-3.5 text-sm font-semibold text-white transition hover:bg-white/10 sm:w-auto sm:text-base"
                                >
                                    Lihat Jadwal
                                </Link>

                                <Link
                                    href="/pendaftaran"
                                    className="inline-flex w-full items-center justify-center rounded-xl bg-white px-7 py-3.5 text-sm font-semibold text-[#1E3A5F] transition hover:bg-slate-100 sm:w-auto sm:text-base"
                                >
                                    Daftar Sekarang
                                </Link>
                            </div>
                        </div>
                    </section>
                </main>

                {/* FOOTER */}
                <footer className="border-t border-slate-200 bg-white">
                    <div className="mx-auto flex max-w-7xl flex-col gap-3 px-4 py-7 text-center sm:px-6 sm:py-8 md:flex-row md:items-center md:justify-between md:text-left">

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
