import { Head, Link, useForm } from '@inertiajs/react';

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
        'mt-2 w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-slate-900 outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100';

    return (
        <>
            <Head title="Daftar Akun Pasien - Terapi Ori" />

            <div className="flex min-h-screen items-center justify-center bg-slate-100 px-4 py-10">
                <div className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-8 shadow-lg">

                    <div className="mb-8 text-center">
                        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-blue-100 text-3xl">
                            🏥
                        </div>

                        <h1 className="mt-5 text-2xl font-bold text-slate-900">
                            Buat Akun Pasien
                        </h1>

                        <p className="mt-2 text-sm text-slate-500">
                            Daftarkan akun untuk mengakses layanan Terapi Ori.
                        </p>
                    </div>

                    <form onSubmit={handleSubmit} className="space-y-5">

                        <div>
                            <label className="font-semibold text-slate-700">
                                Nama Lengkap
                            </label>
                            <input
                                type="text"
                                value={form.data.name}
                                onChange={e => form.setData('name', e.target.value)}
                                className={inputClass}
                                placeholder="Masukkan nama lengkap"
                                autoComplete="name"
                                required
                            />
                            {form.errors.name && (
                                <p className="mt-1 text-sm text-red-600">
                                    {form.errors.name}
                                </p>
                            )}
                        </div>

                        <div>
                            <label className="font-semibold text-slate-700">
                                Email
                            </label>
                            <input
                                type="email"
                                value={form.data.email}
                                onChange={e => form.setData('email', e.target.value)}
                                className={inputClass}
                                placeholder="nama@email.com"
                                autoComplete="email"
                                required
                            />
                            {form.errors.email && (
                                <p className="mt-1 text-sm text-red-600">
                                    {form.errors.email}
                                </p>
                            )}
                        </div>

                        <div>
                            <label className="font-semibold text-slate-700">
                                Nomor WhatsApp
                            </label>
                            <input
                                type="tel"
                                value={form.data.whatsapp}
                                onChange={e => form.setData('whatsapp', e.target.value)}
                                className={inputClass}
                                placeholder="Contoh: 081234567890"
                                autoComplete="tel"
                                required
                            />
                            {form.errors.whatsapp && (
                                <p className="mt-1 text-sm text-red-600">
                                    {form.errors.whatsapp}
                                </p>
                            )}
                        </div>

                        <div>
                            <label className="font-semibold text-slate-700">
                                Jenis Kelamin
                            </label>
                            <select
                                value={form.data.gender}
                                onChange={e => form.setData('gender', e.target.value)}
                                className={inputClass}
                                required
                            >
                                <option value="">Pilih jenis kelamin</option>
                                <option value="Laki-laki">Laki-laki</option>
                                <option value="Perempuan">Perempuan</option>
                            </select>
                            {form.errors.gender && (
                                <p className="mt-1 text-sm text-red-600">
                                    {form.errors.gender}
                                </p>
                            )}
                        </div>

                        <div>
                            <label className="font-semibold text-slate-700">
                                Tanggal Lahir
                            </label>
                            <input
                                type="date"
                                value={form.data.birth_date}
                                onChange={e => form.setData('birth_date', e.target.value)}
                                max={new Date().toLocaleDateString('en-CA')}
                                className={inputClass}
                                required
                            />
                            {form.errors.birth_date && (
                                <p className="mt-1 text-sm text-red-600">
                                    {form.errors.birth_date}
                                </p>
                            )}
                        </div>

                        <div>
                            <label className="font-semibold text-slate-700">
                                Alamat Lengkap
                            </label>
                            <textarea
                                value={form.data.address}
                                onChange={e => form.setData('address', e.target.value)}
                                className={inputClass}
                                placeholder="Masukkan alamat lengkap"
                                rows={3}
                                required
                            />
                            {form.errors.address && (
                                <p className="mt-1 text-sm text-red-600">
                                    {form.errors.address}
                                </p>
                            )}
                        </div>

                        <div>
                            <label className="font-semibold text-slate-700">
                                Password
                            </label>
                            <input
                                type="password"
                                value={form.data.password}
                                onChange={e => form.setData('password', e.target.value)}
                                className={inputClass}
                                placeholder="Minimal 8 karakter"
                                autoComplete="new-password"
                                required
                            />
                            {form.errors.password && (
                                <p className="mt-1 text-sm text-red-600">
                                    {form.errors.password}
                                </p>
                            )}
                        </div>

                        <div>
                            <label className="font-semibold text-slate-700">
                                Konfirmasi Password
                            </label>
                            <input
                                type="password"
                                value={form.data.password_confirmation}
                                onChange={e => form.setData('password_confirmation', e.target.value)}
                                className={inputClass}
                                placeholder="Ulangi password"
                                autoComplete="new-password"
                                required
                            />
                        </div>

                        <button
                            type="submit"
                            disabled={form.processing}
                            className="w-full rounded-xl bg-blue-700 px-5 py-3 font-semibold text-white transition hover:bg-blue-800 disabled:opacity-50"
                        >
                            {form.processing ? 'Mendaftarkan...' : 'Daftar Akun'}
                        </button>

                    </form>

                    <p className="mt-6 text-center text-sm text-slate-500">
                        Sudah memiliki akun?{' '}
                        <Link
                            href="/login"
                            className="font-semibold text-blue-700 hover:underline"
                        >
                            Login di sini
                        </Link>
                    </p>

                    <p className="mt-6 text-center text-xs text-slate-400">
                        Terapi Ori — Sistem Informasi Pendaftaran dan Antrean Pasien
                    </p>
                </div>
            </div>
        </>
    );
}
