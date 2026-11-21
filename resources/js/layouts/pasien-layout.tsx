import type { ReactNode } from 'react';
import { Head, Link, usePage } from '@inertiajs/react';
import {
    LayoutDashboard,
    CalendarPlus,
    History,
    UserRound,
    Headset,
    LogOut,
    HeartPulse,
    Menu,
} from 'lucide-react';

interface Props {
    children: ReactNode;
}

const menuItems = [
    {
        title: 'Dashboard',
        mobileTitle: 'Beranda',
        href: '/dashboard-pasien',
        icon: LayoutDashboard,
    },
    {
        title: 'Daftar Kunjungan',
        mobileTitle: 'Daftar',
        href: '/pendaftaran',
        icon: CalendarPlus,
    },
    {
        title: 'Riwayat Kunjungan',
        mobileTitle: 'Riwayat',
        href: '/dashboard-pasien/riwayat-kunjungan',
        icon: History,
    },
    {
        title: 'Profil Saya',
        mobileTitle: 'Profil',
        href: '/profil-pasien',
        icon: UserRound,
    },
    {
        title: 'Pusat Bantuan',
        mobileTitle: 'Bantuan',
        href: '/dashboard-pasien/bantuan',
        icon: Headset,
    },
];

export default function PasienLayout({ children }: Props) {
    const { url } = usePage();

    const currentPath = url.split(/[?#]/)[0];

    function isActive(href: string) {
        if (href === '/dashboard-pasien') {
            return currentPath === href;
        }

        return currentPath === href;
    }

    return (
        <>
            <Head title="Portal Pasien - Terapi Ori" />

            <div className="min-h-screen bg-slate-50 md:flex">

                {/* SIDEBAR DESKTOP */}
                <aside className="sticky top-0 hidden h-screen w-72 shrink-0 flex-col border-r border-slate-200 bg-white md:flex">

                    {/* Logo */}
                    <div className="flex h-20 items-center gap-3 border-b border-slate-100 px-7">
                        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-700 text-white shadow-sm">
                            <HeartPulse size={25} />
                        </div>

                        <div>
                            <h1 className="text-xl font-bold tracking-tight text-slate-900">
                                Terapi Ori
                            </h1>
                            <p className="text-xs font-medium text-slate-500">
                                Portal Pasien
                            </p>
                        </div>
                    </div>

                    {/* Navigasi */}
                    <div className="flex-1 overflow-y-auto px-5 py-7">
                        <p className="mb-4 px-3 text-xs font-bold uppercase tracking-widest text-slate-400">
                            Menu Utama
                        </p>

                        <nav className="space-y-2">
                            {menuItems.map((item) => {
                                const Icon = item.icon;
                                const active = isActive(item.href);

                                return (
                                    <Link
                                        key={item.href}
                                        href={item.href}
                                        aria-current={active ? 'page' : undefined}
                                        className={`group flex items-center gap-3 rounded-xl px-4 py-3.5 text-sm font-semibold transition-all duration-200 ${
                                            active
                                                ? 'bg-blue-50 text-blue-700 shadow-sm'
                                                : 'text-slate-600 hover:bg-slate-50 hover:text-blue-700'
                                        }`}
                                    >
                                        <Icon
                                            size={20}
                                            strokeWidth={active ? 2.4 : 1.9}
                                        />

                                        <span>{item.title}</span>

                                        {active && (
                                            <span className="ml-auto h-2 w-2 rounded-full bg-blue-600" />
                                        )}
                                    </Link>
                                );
                            })}
                        </nav>
                    </div>

                    {/* Informasi dan Logout */}
                    <div className="border-t border-slate-100 p-5">
                        <div className="mb-4 rounded-xl bg-blue-50 p-4">
                            <div className="flex items-center gap-2 text-blue-800">
                                <HeartPulse size={18} />
                                <span className="text-sm font-bold">
                                    Terapi Ori
                                </span>
                            </div>

                            <p className="mt-2 text-xs leading-relaxed text-slate-600">
                                Kami siap membantu perjalanan terapi Anda.
                            </p>
                        </div>

                        <Link
                            href="/logout"
                            method="post"
                            as="button"
                            className="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm font-semibold text-red-600 transition hover:bg-red-50"
                        >
                            <LogOut size={19} />
                            Keluar dari Akun
                        </Link>
                    </div>
                </aside>

                {/* KONTEN UTAMA */}
                <div className="min-w-0 flex-1">

                    {/* HEADER */}
                    <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-slate-200 bg-white/95 px-4 backdrop-blur sm:px-6 lg:px-9">

                        <div className="flex items-center gap-3">
                            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-700 text-white md:hidden">
                                <HeartPulse size={22} />
                            </div>

                            <div>
                                <p className="text-sm font-bold text-slate-800">
                                    Portal Pasien
                                </p>
                                <p className="text-xs text-slate-500">
                                    Terapi Ori
                                </p>
                            </div>
                        </div>

                        <Link
                            href="/logout"
                            method="post"
                            as="button"
                            className="inline-flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-semibold text-slate-600 transition hover:bg-red-50 hover:text-red-600 md:hidden"
                        >
                            <LogOut size={18} />
                            <span>Keluar</span>
                        </Link>

                        <div className="hidden items-center gap-2 text-sm text-slate-500 md:flex">
                            <HeartPulse size={18} className="text-blue-600" />
                            <span>Layanan Pasien Terapi Ori</span>
                        </div>
                    </header>

                    {/* HALAMAN */}
                    <main className="mx-auto w-full max-w-[1600px] px-4 py-6 pb-28 sm:px-6 sm:py-8 md:px-8 md:pb-10 lg:px-10">
                        {children}
                    </main>
                </div>
            </div>

            {/* NAVIGASI MOBILE */}
            <nav className="fixed inset-x-0 bottom-0 z-40 border-t border-slate-200 bg-white/95 px-1 pb-[env(safe-area-inset-bottom)] shadow-[0_-4px_20px_rgba(15,23,42,0.06)] backdrop-blur md:hidden">
                <div className="mx-auto grid max-w-xl grid-cols-5">
                    {menuItems.map((item) => {
                        const Icon = item.icon;
                        const active = isActive(item.href);

                        return (
                            <Link
                                key={item.href}
                                href={item.href}
                                aria-current={active ? 'page' : undefined}
                                className={`flex min-w-0 flex-col items-center justify-center gap-1 px-1 py-3 text-center transition ${
                                    active
                                        ? 'text-blue-700'
                                        : 'text-slate-400 hover:text-slate-700'
                                }`}
                            >
                                <Icon
                                    size={21}
                                    strokeWidth={active ? 2.5 : 1.8}
                                />

                                <span className={`truncate text-[10px] ${
                                    active ? 'font-bold' : 'font-medium'
                                }`}>
                                    {item.mobileTitle}
                                </span>

                                {active && (
                                    <span className="absolute bottom-0 h-0.5 w-8 rounded-full bg-blue-600" />
                                )}
                            </Link>
                        );
                    })}
                </div>
            </nav>
        </>
    );
}
