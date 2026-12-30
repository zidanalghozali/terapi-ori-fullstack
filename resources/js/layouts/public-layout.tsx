import { Link, usePage } from '@inertiajs/react';
import { ArrowRight, Clock, HeartPulse, Menu, X } from 'lucide-react';
import type { ReactNode } from 'react';
import { useState } from 'react';
import { login } from '@/routes';

interface PublicLayoutProps {
    children: ReactNode;
    activePath?: '/' | '/tentang-kami' | '/jadwal' | '/pendaftaran';
}

interface AuthPageProps {
    auth?: {
        user: {
            id: number;
            name: string;
            email: string;
            role: string;
        } | null;
    };
}

const navLinks: Array<{
    label: string;
    href: '/' | '/tentang-kami' | '/jadwal' | '/pendaftaran';
}> = [
    { label: 'Beranda', href: '/' },
    { label: 'Tentang Kami', href: '/tentang-kami' },
    { label: 'Jadwal', href: '/jadwal' },
    { label: 'Pendaftaran', href: '/pendaftaran' },
];

export default function PublicLayout({
    children,
    activePath = '/',
}: PublicLayoutProps) {
    const [menuOpen, setMenuOpen] = useState(false);
    const { auth } = usePage().props as unknown as AuthPageProps;
    const user = auth?.user ?? null;

    const ctaHref = user
        ? user.role === 'admin'
            ? '/dashboard'
            : '/dashboard-pasien'
        : login();

    const ctaLabel = user ? 'Dashboard' : 'Login';

    const closeMenu = () => setMenuOpen(false);

    return (
        <div className="flex min-h-screen flex-col overflow-x-hidden bg-[#F5F7FB] text-slate-800">
            <header className="sticky top-0 z-50 border-b border-slate-200/80 bg-white/90 shadow-xs backdrop-blur-md">
                <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6">
                    <Link
                        href="/"
                        onClick={closeMenu}
                        className="group flex items-center gap-3"
                    >
                        <div className="flex h-10 w-10 items-center justify-center overflow-hidden rounded-xl border border-slate-200 bg-white p-0.5 shadow-sm transition group-hover:scale-105 sm:h-11 sm:w-11">
                            <img
                                src="/images/terapi-ori-logo.jpg"
                                alt="Logo Terapi Ori"
                                className="h-full w-full rounded-lg object-cover"
                            />
                        </div>

                        <div>
                            <p className="text-base font-bold tracking-tight text-[#173653] sm:text-lg">
                                Terapi Ori
                            </p>
                            <p className="text-[11px] font-medium text-slate-500">
                                Layanan Terapi Profesional
                            </p>
                        </div>
                    </Link>

                    <nav className="hidden items-center gap-1.5 md:flex">
                        {navLinks.map((item) => {
                            const isActive = activePath === item.href;

                            return (
                                <Link
                                    key={item.href}
                                    href={item.href}
                                    className={`rounded-xl px-4 py-2 text-sm transition-colors ${
                                        isActive
                                            ? 'bg-[#173653]/8 font-semibold text-[#173653]'
                                            : 'font-medium text-slate-600 hover:bg-slate-100 hover:text-[#173653]'
                                    }`}
                                >
                                    {item.label}
                                </Link>
                            );
                        })}
                    </nav>

                    <div className="flex items-center gap-2">
                        <Link
                            href={ctaHref}
                            className="inline-flex items-center gap-1.5 rounded-xl bg-[#173653] px-3.5 py-2 text-xs font-semibold text-white shadow-sm transition hover:bg-[#234D75] sm:px-5 sm:py-2.5 sm:text-sm"
                        >
                            {ctaLabel}
                            <ArrowRight className="size-3.5 sm:size-4" />
                        </Link>

                        <button
                            type="button"
                            onClick={() => setMenuOpen(!menuOpen)}
                            aria-label={
                                menuOpen
                                    ? 'Tutup menu navigasi'
                                    : 'Buka menu navigasi'
                            }
                            aria-expanded={menuOpen}
                            aria-controls="mobile-navigation"
                            className="flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 text-[#173653] transition hover:bg-slate-100 sm:h-10 sm:w-10 md:hidden"
                        >
                            {menuOpen ? <X size={20} /> : <Menu size={20} />}
                        </button>
                    </div>
                </div>

                {menuOpen && (
                    <nav
                        id="mobile-navigation"
                        className="border-t border-slate-200 bg-white px-4 py-4 shadow-lg sm:px-6 md:hidden"
                    >
                        <div className="flex flex-col gap-1 text-sm">
                            {navLinks.map((item) => {
                                const isActive = activePath === item.href;

                                return (
                                    <Link
                                        key={item.href}
                                        href={item.href}
                                        onClick={closeMenu}
                                        className={`rounded-xl px-4 py-3 transition ${
                                            isActive
                                                ? 'bg-[#173653]/8 font-semibold text-[#173653]'
                                                : 'font-medium text-slate-600 hover:bg-slate-100 hover:text-[#173653]'
                                        }`}
                                    >
                                        {item.label}
                                    </Link>
                                );
                            })}

                            <Link
                                href={ctaHref}
                                onClick={closeMenu}
                                className="mt-2 inline-flex items-center justify-center gap-2 rounded-xl bg-[#173653] px-4 py-3 text-center font-semibold text-white transition hover:bg-[#234D75]"
                            >
                                {ctaLabel}
                                <ArrowRight className="size-4" />
                            </Link>
                        </div>
                    </nav>
                )}
            </header>

            <main className="flex-1">{children}</main>

            <footer className="border-t border-slate-200 bg-white">
                <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
                    <div className="grid gap-8 md:grid-cols-3 md:items-start">
                        <div>
                            <div className="flex items-center gap-2.5">
                                <div className="flex size-9 items-center justify-center rounded-xl bg-[#173653] text-white">
                                    <HeartPulse className="size-4" />
                                </div>
                                <span className="text-base font-bold text-[#173653]">
                                    Terapi Ori
                                </span>
                            </div>
                            <p className="mt-3 max-w-xs text-xs leading-6 text-slate-500 sm:text-sm">
                                Layanan terapi dengan sistem pendaftaran dan
                                penjadwalan kunjungan online yang terstruktur.
                            </p>
                        </div>

                        <div>
                            <p className="text-xs font-bold tracking-wider text-slate-400 uppercase">
                                Navigasi
                            </p>
                            <div className="mt-3 grid grid-cols-2 gap-2 text-sm">
                                {navLinks.map((item) => (
                                    <Link
                                        key={item.href}
                                        href={item.href}
                                        className="text-slate-600 transition hover:text-[#173653]"
                                    >
                                        {item.label}
                                    </Link>
                                ))}
                            </div>
                        </div>

                        <div>
                            <p className="text-xs font-bold tracking-wider text-slate-400 uppercase">
                                Jam Operasional
                            </p>
                            <div className="mt-3 flex items-start gap-2 text-xs leading-6 text-slate-600 sm:text-sm">
                                <Clock className="mt-1 size-4 shrink-0 text-[#173653]" />
                                <div>
                                    <p className="font-semibold text-slate-700">
                                        Setiap Hari (Senin – Minggu)
                                    </p>
                                    <p>Sesi 1: 16.00 – 17.30 WIB</p>
                                    <p>Sesi 2: 20.00 – 22.00 WIB</p>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="mt-8 border-t border-slate-100 pt-6 text-center text-xs text-slate-500 sm:flex sm:items-center sm:justify-between sm:text-left">
                        <p>
                            © {new Date().getFullYear()} Terapi Ori. Seluruh hak
                            cipta dilindungi.
                        </p>
                        <p className="mt-1 sm:mt-0">
                            Sistem Informasi Pendaftaran & Antrean Pasien
                        </p>
                    </div>
                </div>
            </footer>
        </div>
    );
}
