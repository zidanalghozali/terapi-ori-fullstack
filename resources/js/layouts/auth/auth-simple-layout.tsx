import { Link } from '@inertiajs/react';
import { ArrowLeft, HeartPulse } from 'lucide-react';
import { home } from '@/routes';
import type { AuthLayoutProps } from '@/types';

export default function AuthSimpleLayout({
    children,
    title,
    description,
}: AuthLayoutProps) {
    return (
        <div className="relative flex min-h-svh flex-col items-center justify-center overflow-hidden bg-[#F5F7FB] p-4 text-slate-900 [color-scheme:light] sm:p-6 md:p-10">
            <div className="pointer-events-none absolute -top-24 -left-24 h-72 w-72 rounded-full bg-blue-200/40 blur-3xl" />
            <div className="pointer-events-none absolute -right-24 -bottom-24 h-72 w-72 rounded-full bg-slate-300/40 blur-3xl" />

            <div className="relative w-full max-w-md">
                <div className="mb-4 flex justify-center">
                    <Link
                        href={home()}
                        className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white/90 px-3.5 py-1.5 text-xs font-semibold text-slate-600 shadow-xs transition hover:border-[#173653]/30 hover:text-[#173653]"
                    >
                        <ArrowLeft className="size-3.5" />
                        Kembali ke Beranda
                    </Link>
                </div>

                <div className="rounded-2xl border border-slate-200/90 bg-white p-6 shadow-xl shadow-[#173653]/5 sm:p-8">
                    <div className="mb-6 flex flex-col items-center gap-3 text-center">
                        <Link
                            href={home()}
                            className="flex h-14 w-24 items-center justify-center overflow-hidden rounded-2xl border border-slate-200 bg-white p-1 shadow-sm transition hover:scale-105"
                        >
                            <img
                                src="/images/terapi-ori-logo.jpg"
                                alt="Logo Terapi Ori"
                                className="h-full w-full rounded-xl object-cover"
                            />
                        </Link>

                        <div className="space-y-1.5">
                            <h1 className="text-xl font-bold tracking-tight text-[#173653]">
                                {title}
                            </h1>
                            <p className="text-sm text-slate-500">
                                {description}
                            </p>
                        </div>
                    </div>

                    {children}
                </div>

                <p className="mt-5 text-center text-xs text-slate-400">
                    Terapi Ori — Sistem Informasi Klinik
                </p>
            </div>
        </div>
    );
}
