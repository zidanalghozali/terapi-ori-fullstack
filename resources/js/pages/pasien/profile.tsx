import { Form, Head } from '@inertiajs/react';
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

const fieldStyle: React.CSSProperties = {
    width: '100%',
    minHeight: '44px',
    padding: '10px 12px',
    color: '#1e293b',
    backgroundColor: '#ffffff',
    border: '1px solid #cbd5e1',
    borderRadius: '7px',
    fontSize: '14px',
    outlineColor: '#2563eb',
    colorScheme: 'light',
};

const labelStyle: React.CSSProperties = {
    display: 'block',
    marginBottom: '7px',
    color: '#334155',
    fontSize: '14px',
    fontWeight: 600,
};

export default function PatientProfile({ user, patient }: Props) {
    return (
        <>
            <Head title="Profil Saya" />

            <div
                className="mx-auto max-w-5xl space-y-6"
                style={{ color: '#1e293b' }}
            >
                <div>
                    <h1 className="text-2xl font-bold" style={{ color: '#1e293b' }}>
                        Profil Saya
                    </h1>
                    <p className="mt-1 text-sm" style={{ color: '#64748b' }}>
                        Lihat dan perbarui informasi akun serta data pribadi Anda.
                    </p>
                </div>

                <div
                    className="rounded-xl p-6 shadow-sm sm:p-8"
                    style={{
                        backgroundColor: '#ffffff',
                        border: '1px solid #e2e8f0',
                    }}
                >
                    <Form
                        action="/profil-pasien"
                        method="put"
                        options={{ preserveScroll: true }}
                        className="space-y-7"
                    >
                        {({ processing, errors }) => (
                            <>
                                {/* Informasi Akun */}
                                <div>
                                    <h2 className="text-lg font-bold" style={{ color: '#1e293b' }}>
                                        Informasi Akun
                                    </h2>
                                    <p className="mt-1 text-sm" style={{ color: '#64748b' }}>
                                        Informasi yang digunakan untuk masuk ke akun Terapi Ori.
                                    </p>
                                </div>

                                <div>
                                    <label htmlFor="name" style={labelStyle}>
                                        Nama Lengkap
                                    </label>
                                    <input
                                        id="name"
                                        name="name"
                                        type="text"
                                        defaultValue={user.name}
                                        autoComplete="name"
                                        required
                                        style={fieldStyle}
                                    />
                                    <InputError message={errors.name} />
                                </div>

                                <div>
                                    <label htmlFor="email" style={labelStyle}>
                                        Email
                                    </label>
                                    <input
                                        id="email"
                                        name="email"
                                        type="email"
                                        defaultValue={user.email}
                                        autoComplete="email"
                                        required
                                        style={fieldStyle}
                                    />
                                    <InputError message={errors.email} />
                                </div>

                                {/* Data Pribadi */}
                                <div
                                    className="border-t pt-6"
                                    style={{ borderColor: '#e2e8f0' }}
                                >
                                    <h2 className="text-lg font-bold" style={{ color: '#1e293b' }}>
                                        Data Pribadi
                                    </h2>
                                    <p className="mt-1 text-sm" style={{ color: '#64748b' }}>
                                        Pastikan informasi pribadi Anda selalu benar dan terbaru.
                                    </p>
                                </div>

                                <div>
                                    <label htmlFor="whatsapp" style={labelStyle}>
                                        Nomor WhatsApp
                                    </label>
                                    <input
                                        id="whatsapp"
                                        name="whatsapp"
                                        type="tel"
                                        defaultValue={patient.whatsapp}
                                        placeholder="Contoh: 081234567890"
                                        required
                                        style={fieldStyle}
                                    />
                                    <InputError message={errors.whatsapp} />
                                </div>

                                <div>
                                    <label htmlFor="gender" style={labelStyle}>
                                        Jenis Kelamin
                                    </label>
                                    <select
                                        id="gender"
                                        name="gender"
                                        defaultValue={patient.gender}
                                        required
                                        style={{
                                            ...fieldStyle,
                                            cursor: 'pointer',
                                        }}
                                    >
                                        <option
                                            value="Laki-laki"
                                            style={{ color: '#1e293b', backgroundColor: '#ffffff' }}
                                        >
                                            Laki-laki
                                        </option>
                                        <option
                                            value="Perempuan"
                                            style={{ color: '#1e293b', backgroundColor: '#ffffff' }}
                                        >
                                            Perempuan
                                        </option>
                                    </select>
                                    <InputError message={errors.gender} />
                                </div>

                                <div>
                                    <label htmlFor="birth_date" style={labelStyle}>
                                        Tanggal Lahir
                                    </label>
                                    <input
                                        id="birth_date"
                                        name="birth_date"
                                        type="date"
                                        defaultValue={patient.birth_date}
                                        required
                                        style={fieldStyle}
                                    />
                                    <InputError message={errors.birth_date} />
                                </div>

                                <div>
                                    <label htmlFor="address" style={labelStyle}>
                                        Alamat Lengkap
                                    </label>
                                    <textarea
                                        id="address"
                                        name="address"
                                        defaultValue={patient.address}
                                        placeholder="Masukkan alamat lengkap"
                                        rows={4}
                                        required
                                        style={{
                                            ...fieldStyle,
                                            minHeight: '110px',
                                            resize: 'vertical',
                                        }}
                                    />
                                    <InputError message={errors.address} />
                                </div>

                                {/* Tombol Simpan */}
                                <div
                                    className="flex justify-end border-t pt-5"
                                    style={{ borderColor: '#e2e8f0' }}
                                >
                                    <button
                                        type="submit"
                                        disabled={processing}
                                        style={{
                                            padding: '11px 22px',
                                            color: '#ffffff',
                                            backgroundColor: processing ? '#64748b' : '#1d4ed8',
                                            borderRadius: '8px',
                                            fontSize: '14px',
                                            fontWeight: 600,
                                            cursor: processing ? 'not-allowed' : 'pointer',
                                            border: 'none',
                                        }}
                                    >
                                        {processing
                                            ? 'Menyimpan...'
                                            : 'Simpan Perubahan'}
                                    </button>
                                </div>
                            </>
                        )}
                    </Form>
                </div>
            </div>
        </>
    );
}
