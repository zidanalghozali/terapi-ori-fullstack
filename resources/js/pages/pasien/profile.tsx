import { Form, Head } from '@inertiajs/react';
import { UserRound, ShieldCheck, ContactRound, Save } from 'lucide-react';
import InputError from '@/components/input-error';

interface Props {
    user: {
        name: string;
        email: string;
    };
    patient: {
        whatsapp: string;
        gender: string;
        birth_date: string;
        address: string;
    };
}

const inputClass =
    'w-full min-h-11 rounded-xl border border-slate-200 bg-[#F8FAFD] px-4 py-3 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-[#7895B2] focus:bg-white focus:ring-2 focus:ring-blue-100';

const labelClass = 'mb-2 block text-sm font-semibold text-slate-600';

export default function PatientProfile({ user, patient }: Props) {
    return (
        <>
            <Head title="Profil Saya" />

            <div className="min-h-screen bg-[#F5F7FB] text-slate-800">
                <main className="mx-auto max-w-[1600px] space-y-7 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
                    {/* HEADER */}
                    <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7">
                        <p className="mb-5 text-sm font-medium text-slate-400">
                            Portal Pasien
                            <span className="mx-2 text-slate-300">/</span>
                            <span className="font-semibold text-[#1E4770]">
                                Profil
                            </span>
                        </p>

                        <div className="flex items-center gap-4">
                            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-[#1E4770]">
                                <UserRound size={25} />
                            </div>

                            <div>
                                <h1 className="text-2xl font-bold tracking-tight text-[#173653] sm:text-3xl">
                                    Profil Saya
                                </h1>

                                <p className="mt-2 text-sm leading-relaxed text-slate-500">
                                    Kelola informasi akun dan data pribadi Anda.
                                </p>
                            </div>
                        </div>
                    </section>

                    {/* FORM PROFIL */}
                    <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
                        <div className="flex items-center gap-4 border-b border-slate-100 px-5 py-5 sm:px-7">
                            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-[#1E4770]">
                                <UserRound size={24} />
                            </div>

                            <div>
                                <h2 className="font-bold text-[#173653]">
                                    Informasi Profil
                                </h2>
                                <p className="mt-1 text-xs text-slate-500">
                                    Pastikan informasi Anda selalu benar dan
                                    terbaru.
                                </p>
                            </div>
                        </div>

                        <Form
                            action="/profil-pasien"
                            method="put"
                            options={{ preserveScroll: true }}
                            className="space-y-8 p-5 sm:p-7"
                        >
                            {({ processing, errors }) => (
                                <>
                                    {/* INFORMASI AKUN */}
                                    <section className="space-y-5">
                                        <div className="flex items-center gap-3 border-b border-slate-100 pb-3">
                                            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-50 text-[#1E4770]">
                                                <ShieldCheck size={19} />
                                            </div>

                                            <div>
                                                <h3 className="text-sm font-bold text-[#173653]">
                                                    Informasi Akun
                                                </h3>
                                                <p className="text-xs text-slate-500">
                                                    Informasi untuk masuk ke
                                                    akun Anda.
                                                </p>
                                            </div>
                                        </div>

                                        <div className="grid gap-5 sm:grid-cols-2">
                                            <div>
                                                <label
                                                    htmlFor="name"
                                                    className={labelClass}
                                                >
                                                    Nama Lengkap
                                                </label>
                                                <input
                                                    id="name"
                                                    name="name"
                                                    type="text"
                                                    defaultValue={user.name}
                                                    autoComplete="name"
                                                    required
                                                    maxLength={255}
                                                    className={inputClass}
                                                />
                                                <InputError
                                                    message={errors.name}
                                                />
                                            </div>

                                            <div>
                                                <label
                                                    htmlFor="email"
                                                    className={labelClass}
                                                >
                                                    Email
                                                </label>
                                                <input
                                                    id="email"
                                                    name="email"
                                                    type="email"
                                                    defaultValue={user.email}
                                                    autoComplete="email"
                                                    required
                                                    maxLength={255}
                                                    className={inputClass}
                                                />
                                                <InputError
                                                    message={errors.email}
                                                />
                                            </div>
                                        </div>
                                    </section>

                                    {/* DATA PRIBADI */}
                                    <section className="space-y-5">
                                        <div className="flex items-center gap-3 border-b border-slate-100 pb-3">
                                            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-50 text-[#1E4770]">
                                                <ContactRound size={19} />
                                            </div>

                                            <div>
                                                <h3 className="text-sm font-bold text-[#173653]">
                                                    Data Pribadi
                                                </h3>
                                                <p className="text-xs text-slate-500">
                                                    Informasi identitas dan
                                                    kontak Anda.
                                                </p>
                                            </div>
                                        </div>

                                        <div className="grid gap-5 sm:grid-cols-2">
                                            <div>
                                                <label
                                                    htmlFor="whatsapp"
                                                    className={labelClass}
                                                >
                                                    Nomor WhatsApp
                                                </label>
                                                <input
                                                    id="whatsapp"
                                                    name="whatsapp"
                                                    type="tel"
                                                    defaultValue={
                                                        patient.whatsapp
                                                    }
                                                    placeholder="Contoh: 081234567890"
                                                    autoComplete="tel"
                                                    required
                                                    className={inputClass}
                                                />
                                                <InputError
                                                    message={errors.whatsapp}
                                                />
                                            </div>

                                            <div>
                                                <label
                                                    htmlFor="gender"
                                                    className={labelClass}
                                                >
                                                    Jenis Kelamin
                                                </label>
                                                <select
                                                    id="gender"
                                                    name="gender"
                                                    defaultValue={
                                                        patient.gender
                                                    }
                                                    required
                                                    className={`${inputClass} cursor-pointer`}
                                                >
                                                    <option value="Laki-laki">
                                                        Laki-laki
                                                    </option>
                                                    <option value="Perempuan">
                                                        Perempuan
                                                    </option>
                                                </select>
                                                <InputError
                                                    message={errors.gender}
                                                />
                                            </div>

                                            <div className="sm:col-span-2">
                                                <label
                                                    htmlFor="birth_date"
                                                    className={labelClass}
                                                >
                                                    Tanggal Lahir
                                                </label>
                                                <input
                                                    id="birth_date"
                                                    name="birth_date"
                                                    type="date"
                                                    defaultValue={
                                                        patient.birth_date
                                                    }
                                                    required
                                                    className={inputClass}
                                                />
                                                <InputError
                                                    message={errors.birth_date}
                                                />
                                            </div>

                                            <div className="sm:col-span-2">
                                                <label
                                                    htmlFor="address"
                                                    className={labelClass}
                                                >
                                                    Alamat Lengkap
                                                </label>
                                                <textarea
                                                    id="address"
                                                    name="address"
                                                    defaultValue={
                                                        patient.address
                                                    }
                                                    placeholder="Masukkan alamat lengkap Anda"
                                                    rows={4}
                                                    required
                                                    className={`${inputClass} min-h-28 resize-y`}
                                                />
                                                <InputError
                                                    message={errors.address}
                                                />
                                            </div>
                                        </div>
                                    </section>

                                    {/* TOMBOL SIMPAN */}
                                    <div className="flex flex-col gap-4 border-t border-slate-100 pt-6 sm:flex-row sm:items-center sm:justify-between">
                                        <p className="text-xs leading-relaxed text-slate-500">
                                            Pastikan informasi sudah benar
                                            sebelum menyimpan.
                                        </p>

                                        <button
                                            type="submit"
                                            disabled={processing}
                                            className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-[#173653] px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-[#234D75] focus:ring-2 focus:ring-[#173653]/20 focus:ring-offset-2 focus:outline-none disabled:cursor-not-allowed disabled:opacity-60"
                                        >
                                            <Save size={17} />
                                            {processing
                                                ? 'Menyimpan...'
                                                : 'Simpan Perubahan'}
                                        </button>
                                    </div>
                                </>
                            )}
                        </Form>
                    </section>

                    {/* KEAMANAN INFORMASI */}
                    <section className="flex items-start gap-3 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-[#1E4770]">
                            <ShieldCheck size={19} />
                        </div>

                        <div>
                            <p className="text-sm font-semibold text-[#173653]">
                                Keamanan Informasi
                            </p>
                            <p className="mt-1 text-xs leading-relaxed text-slate-500">
                                Informasi profil digunakan untuk kebutuhan
                                administrasi dan pelayanan Terapi Ori. Pastikan
                                informasi kontak Anda selalu aktif.
                            </p>
                        </div>
                    </section>

                    <footer className="border-t border-slate-200 py-5 text-center text-xs text-slate-400">
                        © {new Date().getFullYear()} Terapi Ori. Sistem
                        Informasi Klinik.
                    </footer>
                </main>
            </div>
        </>
    );
}
