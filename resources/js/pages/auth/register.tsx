import { Head, Link, useForm } from '@inertiajs/react';
import { ArrowLeft, HeartPulse } from 'lucide-react';

export default function Register() {
    const form = useForm({
        name: '',
        email: '',
        whatsapp: '',
        gender: '',
        birth_date: '',
        address: '',
        password: '',
        password_confirmation: '',
    });

    function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
        e.preventDefault();
        form.post('/register');
    }

    const inputClass =
        'mt-1.5 w-full rounded-xl border border-slate-200 bg-[#F8FAFD] px-4 py-2.5 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-[#173653] focus:bg-white focus:ring-2 focus:ring-[#173653]/15 [&:-webkit-autofill]:[-webkit-text-fill-color:#0f172a] [&:-webkit-autofill]:[box-shadow:0_0_0_1000px_#F8FAFD_inset]';

    const labelClass = 'block text-sm font-semibold text-slate-700';

    return (
        <>
            <Head title="Daftar Akun Pasien - Terapi Ori" />

            <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#F5F7FB] px-4 py-10">
                <div className="pointer-events-none absolute -top-24 -left-24 h-80 w-80 rounded-full bg-blue-200/40 blur-3xl" />
                <div className="pointer-events-none absolute -right-24 -bottom-24 h-80 w-80 rounded-full bg-slate-300/40 blur-3xl" />

                <div className="relative w-full max-w-xl">
                    <div className="mb-4 flex justify-center">
                        <Link
                            href="/"
                            className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white/90 px-3.5 py-1.5 text-xs font-semibold text-slate-600 shadow-xs transition hover:border-[#173653]/30 hover:text-[#173653]"
                        >
                            <ArrowLeft className="size-3.5" />
                            Kembali ke Beranda
                        </Link>
                    </div>

                    <div className="rounded-2xl border border-slate-200/90 bg-white p-6 shadow-xl shadow-[#173653]/5 sm:p-8">
                        <div className="mb-7 text-center">
                            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-[#173653] to-[#2B5882] text-white shadow-sm">
                                <HeartPulse className="size-6" />
                            </div>

                            <h1 className="mt-4 text-2xl font-bold tracking-tight text-[#173653]">
                                Buat Akun Pasien
                            </h1>

                            <p className="mt-1.5 text-sm text-slate-500">
                                Daftarkan akun untuk memesan jadwal dan memantau
                                kunjungan terapi Anda.
                            </p>
                        </div>

                        <form onSubmit={handleSubmit} className="space-y-4">
                            <div className="grid gap-4 sm:grid-cols-2">
                                <div>
                                    <label className={labelClass}>
                                        Nama Lengkap
                                    </label>
                                    <input
                                        type="text"
                                        value={form.data.name}
                                        onChange={(e) =>
                                            form.setData('name', e.target.value)
                                        }
                                        className={inputClass}
                                        placeholder="Masukkan nama lengkap"
                                        autoComplete="name"
                                        required
                                    />
                                    {form.errors.name && (
                                        <p className="mt-1 text-xs text-red-600">
                                            {form.errors.name}
                                        </p>
                                    )}
                                </div>

                                <div>
                                    <label className={labelClass}>Email</label>
                                    <input
                                        type="email"
                                        value={form.data.email}
                                        onChange={(e) =>
                                            form.setData(
                                                'email',
                                                e.target.value,
                                            )
                                        }
                                        className={inputClass}
                                        placeholder="nama@email.com"
                                        autoComplete="email"
                                        required
                                    />
                                    {form.errors.email && (
                                        <p className="mt-1 text-xs text-red-600">
                                            {form.errors.email}
                                        </p>
                                    )}
                                </div>

                                <div>
                                    <label className={labelClass}>
                                        Nomor WhatsApp
                                    </label>
                                    <input
                                        type="tel"
                                        value={form.data.whatsapp}
                                        onChange={(e) =>
                                            form.setData(
                                                'whatsapp',
                                                e.target.value,
                                            )
                                        }
                                        className={inputClass}
                                        placeholder="081234567890"
                                        autoComplete="tel"
                                        required
                                    />
                                    {form.errors.whatsapp && (
                                        <p className="mt-1 text-xs text-red-600">
                                            {form.errors.whatsapp}
                                        </p>
                                    )}
                                </div>

                                <div>
                                    <label className={labelClass}>
                                        Jenis Kelamin
                                    </label>
                                    <select
                                        value={form.data.gender}
                                        onChange={(e) =>
                                            form.setData(
                                                'gender',
                                                e.target.value,
                                            )
                                        }
                                        className={inputClass}
                                        required
                                    >
                                        <option value="">
                                            Pilih jenis kelamin
                                        </option>
                                        <option value="Laki-laki">
                                            Laki-laki
                                        </option>
                                        <option value="Perempuan">
                                            Perempuan
                                        </option>
                                    </select>
                                    {form.errors.gender && (
                                        <p className="mt-1 text-xs text-red-600">
                                            {form.errors.gender}
                                        </p>
                                    )}
                                </div>
                            </div>

                            <div>
                                <label className={labelClass}>
                                    Tanggal Lahir
                                </label>
                                <input
                                    type="date"
                                    value={form.data.birth_date}
                                    onChange={(e) =>
                                        form.setData(
                                            'birth_date',
                                            e.target.value,
                                        )
                                    }
                                    max={new Date().toLocaleDateString('en-CA')}
                                    className={inputClass}
                                    required
                                />
                                {form.errors.birth_date && (
                                    <p className="mt-1 text-xs text-red-600">
                                        {form.errors.birth_date}
                                    </p>
                                )}
                            </div>

                            <div>
                                <label className={labelClass}>
                                    Alamat Lengkap
                                </label>
                                <textarea
                                    value={form.data.address}
                                    onChange={(e) =>
                                        form.setData('address', e.target.value)
                                    }
                                    className={inputClass}
                                    placeholder="Masukkan alamat lengkap"
                                    rows={3}
                                    required
                                />
                                {form.errors.address && (
                                    <p className="mt-1 text-xs text-red-600">
                                        {form.errors.address}
                                    </p>
                                )}
                            </div>

                            <div className="grid gap-4 sm:grid-cols-2">
                                <div>
                                    <label className={labelClass}>
                                        Password
                                    </label>
                                    <input
                                        type="password"
                                        value={form.data.password}
                                        onChange={(e) =>
                                            form.setData(
                                                'password',
                                                e.target.value,
                                            )
                                        }
                                        className={inputClass}
                                        placeholder="Minimal 8 karakter"
                                        autoComplete="new-password"
                                        required
                                    />
                                    {form.errors.password && (
                                        <p className="mt-1 text-xs text-red-600">
                                            {form.errors.password}
                                        </p>
                                    )}
                                </div>

                                <div>
                                    <label className={labelClass}>
                                        Konfirmasi Password
                                    </label>
                                    <input
                                        type="password"
                                        value={form.data.password_confirmation}
                                        onChange={(e) =>
                                            form.setData(
                                                'password_confirmation',
                                                e.target.value,
                                            )
                                        }
                                        className={inputClass}
                                        placeholder="Ulangi password"
                                        autoComplete="new-password"
                                        required
                                    />
                                </div>
                            </div>

                            <button
                                type="submit"
                                disabled={form.processing}
                                className="mt-2 w-full rounded-xl bg-[#173653] px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-[#234D75] disabled:opacity-50"
                            >
                                {form.processing
                                    ? 'Mendaftarkan...'
                                    : 'Daftar Akun'}
                            </button>
                        </form>

                        <p className="mt-6 border-t border-slate-100 pt-4 text-center text-sm text-slate-500">
                            Sudah memiliki akun?{' '}
                            <Link
                                href="/login"
                                className="font-semibold text-[#173653] hover:underline"
                            >
                                Login di sini
                            </Link>
                        </p>
                    </div>

                    <p className="mt-5 text-center text-xs text-slate-400">
                        Terapi Ori — Sistem Informasi Pendaftaran dan Antrean
                        Pasien
                    </p>
                </div>
            </div>
        </>
    );
}
