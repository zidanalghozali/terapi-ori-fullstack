import { Head, Link, useForm } from '@inertiajs/react';
import { useEffect, useState } from 'react';
import { MidtransPaymentBox } from '@/components/midtrans-payment-box';

interface Payment {
    id: number;
    receipt_number: string | null;
    amount: number;
    method: string;
    status: string;
    paid_at: string | null;
    qr_code_url?: string | null;
    qr_string?: string | null;
    payment_url?: string | null;
    va_bank?: string | null;
    va_number?: string | null;
    midtrans_order_id?: string | null;
    expires_at?: string | null;
}

interface Appointment {
    id: number;
    appointment_date: string;
    appointment_time: string;
    queue_number: string | null;
    status: string;
    payment: Payment | null;
}

interface Patient {
    id: number;
    name: string;
    whatsapp: string;
    gender: string;
    birth_date: string;
    address: string;
    complaint: string | null;
    appointment_date: string | null;
    appointment_time: string | null;
    queue_number: string | null;
    status: string;
    appointments: Appointment[];
}

interface Props {
    patient: Patient;
}

interface AvailableTimesResponse {
    availableTimes: string[];
    message: string;
}

function formatDate(date: string | null) {
    if (!date) return '-';

    return new Date(`${date.slice(0, 10)}T00:00:00`).toLocaleDateString(
        'id-ID',
        {
            day: 'numeric',
            month: 'long',
            year: 'numeric',
        },
    );
}

function formatTime(time: string | null) {
    return time ? time.slice(0, 5) + ' WIB' : '-';
}

function formatCurrency(amount: number) {
    return new Intl.NumberFormat('id-ID', {
        style: 'currency',
        currency: 'IDR',
        maximumFractionDigits: 0,
    }).format(amount);
}

function statusColor(status: string) {
    switch (status) {
        case 'Selesai':
            return 'bg-green-100 text-green-700';
        case 'Dibatalkan':
        case 'Tidak Hadir':
            return 'bg-red-100 text-red-700';
        case 'Sedang Dilayani':
            return 'bg-blue-100 text-blue-700';
        default:
            return 'bg-amber-100 text-amber-700';
    }
}

// Form untuk menambahkan pertemuan baru
function AddAppointmentForm({
    patientId,
    patientName,
}: {
    patientId: number;
    patientName: string;
}) {
    const { data, setData, post, processing, errors } = useForm({
        appointment_date: '',
        appointment_time: '',
    });

    const [availableTimes, setAvailableTimes] = useState<string[]>([]);
    const [scheduleMessage, setScheduleMessage] = useState('');
    const [loadingTimes, setLoadingTimes] = useState(false);

    useEffect(() => {
        if (!data.appointment_date) {
            setAvailableTimes([]);
            setScheduleMessage('');
            return;
        }

        const controller = new AbortController();

        async function fetchAvailableTimes() {
            setLoadingTimes(true);
            setAvailableTimes([]);
            setScheduleMessage('');
            setData('appointment_time', '');

            try {
                const response = await fetch(
                    `/jadwal/tersedia?date=${encodeURIComponent(data.appointment_date)}`,
                    {
                        headers: {
                            Accept: 'application/json',
                        },
                        signal: controller.signal,
                    },
                );

                if (!response.ok) {
                    throw new Error('Gagal mengambil jadwal.');
                }

                const result: AvailableTimesResponse = await response.json();

                setAvailableTimes(result.availableTimes);
                setScheduleMessage(result.message);
            } catch (error) {
                if (error instanceof Error && error.name !== 'AbortError') {
                    setScheduleMessage(
                        'Gagal mengambil jadwal. Silakan coba kembali.',
                    );
                }
            } finally {
                if (!controller.signal.aborted) {
                    setLoadingTimes(false);
                }
            }
        }

        fetchAvailableTimes();

        return () => controller.abort();
    }, [data.appointment_date]);

    function submitAppointment(event: React.FormEvent<HTMLFormElement>) {
        event.preventDefault();

        post(`/patients/${patientId}/appointments`, {
            preserveScroll: true,
            onSuccess: () => {
                setData({
                    appointment_date: '',
                    appointment_time: '',
                });
                setAvailableTimes([]);
                setScheduleMessage('');
            },
        });
    }

    return (
        <div className="mb-8 rounded-2xl border border-blue-200 bg-white p-6 shadow-sm sm:p-8">
            <div className="mb-5">
                <h2 className="text-xl font-bold text-slate-800">
                    Tambah Pertemuan
                </h2>

                <p className="mt-2 text-sm leading-6 text-slate-500">
                    Tambahkan jadwal kunjungan baru untuk pasien{' '}
                    <span className="font-semibold text-slate-700">
                        {patientName}
                    </span>
                    . Data identitas pasien tidak perlu diisi kembali.
                </p>
            </div>

            <form onSubmit={submitAppointment} className="space-y-5">
                <div className="grid gap-5 sm:grid-cols-2">
                    <div>
                        <label className="mb-2 block text-sm font-semibold text-slate-700">
                            Tanggal Pertemuan
                        </label>

                        <input
                            type="date"
                            value={data.appointment_date}
                            min={new Date().toLocaleDateString('en-CA')}
                            onChange={(event) =>
                                setData('appointment_date', event.target.value)
                            }
                            className="w-full rounded-lg border border-slate-300 bg-white px-4 py-3 text-sm text-slate-800 focus:border-blue-500 focus:ring-2 focus:ring-blue-100 focus:outline-none"
                            required
                        />

                        {errors.appointment_date && (
                            <p className="mt-1 text-sm text-red-600">
                                {errors.appointment_date}
                            </p>
                        )}
                    </div>

                    <div>
                        <label className="mb-2 block text-sm font-semibold text-slate-700">
                            Jam Pertemuan
                        </label>

                        <select
                            value={data.appointment_time}
                            onChange={(event) =>
                                setData('appointment_time', event.target.value)
                            }
                            disabled={
                                !data.appointment_date ||
                                loadingTimes ||
                                availableTimes.length === 0
                            }
                            className="w-full rounded-lg border border-slate-300 bg-white px-4 py-3 text-sm text-slate-800 focus:border-blue-500 focus:ring-2 focus:ring-blue-100 focus:outline-none disabled:cursor-not-allowed disabled:bg-slate-100"
                            required
                        >
                            <option value="">
                                {loadingTimes
                                    ? 'Memuat jadwal...'
                                    : 'Pilih jam pertemuan'}
                            </option>

                            {availableTimes.map((time) => (
                                <option key={time} value={time}>
                                    {time} WIB
                                </option>
                            ))}
                        </select>

                        {errors.appointment_time && (
                            <p className="mt-1 text-sm text-red-600">
                                {errors.appointment_time}
                            </p>
                        )}
                    </div>
                </div>

                {scheduleMessage && (
                    <p className="rounded-lg bg-slate-50 px-4 py-3 text-sm text-slate-600">
                        {scheduleMessage}
                    </p>
                )}

                <div className="flex flex-wrap items-center gap-3">
                    <button
                        type="submit"
                        disabled={
                            processing ||
                            loadingTimes ||
                            !data.appointment_date ||
                            !data.appointment_time
                        }
                        className="rounded-lg bg-blue-700 px-6 py-3 text-sm font-semibold text-white transition hover:bg-blue-800 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                        {processing
                            ? 'Menyimpan Pertemuan...'
                            : 'Simpan Pertemuan'}
                    </button>

                    <p className="text-xs text-slate-500">
                        Biaya pertemuan Rp100.000, dibayarkan setelah terapi
                        selesai.
                    </p>
                </div>
            </form>
        </div>
    );
}

// Form untuk mengubah jadwal pertemuan
function RescheduleForm({
    appointment,
    onClose,
}: {
    appointment: Appointment;
    onClose: () => void;
}) {
    const { data, setData, patch, processing, errors } = useForm({
        appointment_date: appointment.appointment_date.slice(0, 10),
        appointment_time: appointment.appointment_time.slice(0, 5),
    });

    const [availableTimes, setAvailableTimes] = useState<string[]>([]);
    const [scheduleMessage, setScheduleMessage] = useState('');
    const [loadingTimes, setLoadingTimes] = useState(false);

    useEffect(() => {
        if (!data.appointment_date) {
            setAvailableTimes([]);
            setScheduleMessage('');
            return;
        }

        const controller = new AbortController();

        async function fetchAvailableTimes() {
            setLoadingTimes(true);
            setScheduleMessage('');

            try {
                const response = await fetch(
                    `/jadwal/tersedia?date=${encodeURIComponent(data.appointment_date)}`,
                    {
                        headers: {
                            Accept: 'application/json',
                        },
                        signal: controller.signal,
                    },
                );

                if (!response.ok) {
                    throw new Error('Gagal mengambil jadwal.');
                }

                const result: AvailableTimesResponse = await response.json();

                const times = [...result.availableTimes];

                const originalDate = appointment.appointment_date.slice(0, 10);
                const originalTime = appointment.appointment_time.slice(0, 5);

                // Pertahankan jam lama jika tanggal tidak berubah.
                if (
                    data.appointment_date === originalDate &&
                    !times.includes(originalTime)
                ) {
                    times.push(originalTime);
                    times.sort();
                }

                setAvailableTimes(times);
                setScheduleMessage(result.message);

                if (
                    data.appointment_time &&
                    !times.includes(data.appointment_time)
                ) {
                    setData('appointment_time', '');
                }
            } catch (error) {
                if (error instanceof Error && error.name !== 'AbortError') {
                    setScheduleMessage(
                        'Gagal mengambil jadwal. Silakan coba kembali.',
                    );
                }
            } finally {
                if (!controller.signal.aborted) {
                    setLoadingTimes(false);
                }
            }
        }

        fetchAvailableTimes();

        return () => controller.abort();
    }, [data.appointment_date]);

    function submitReschedule(event: React.FormEvent<HTMLFormElement>) {
        event.preventDefault();

        patch(`/appointments/${appointment.id}/reschedule`, {
            preserveScroll: true,
            onSuccess: () => onClose(),
        });
    }

    return (
        <div className="mt-4 rounded-xl border border-slate-200 bg-slate-50 p-5">
            <h5 className="font-bold text-slate-800">Ubah Jadwal Pertemuan</h5>

            <p className="mt-1 text-sm text-slate-600">
                Pilih tanggal dan jam pertemuan yang baru.
            </p>

            <form onSubmit={submitReschedule} className="mt-4 space-y-4">
                <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                        <label className="mb-2 block text-sm font-semibold text-slate-700">
                            Tanggal Baru
                        </label>

                        <input
                            type="date"
                            value={data.appointment_date}
                            min={new Date().toLocaleDateString('en-CA')}
                            onChange={(event) =>
                                setData('appointment_date', event.target.value)
                            }
                            required
                            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-3 text-sm text-slate-800 focus:border-blue-500 focus:ring-2 focus:ring-blue-100 focus:outline-none"
                        />

                        {errors.appointment_date && (
                            <p className="mt-1 text-sm text-red-600">
                                {errors.appointment_date}
                            </p>
                        )}
                    </div>

                    <div>
                        <label className="mb-2 block text-sm font-semibold text-slate-700">
                            Jam Baru
                        </label>

                        <select
                            value={data.appointment_time}
                            onChange={(event) =>
                                setData('appointment_time', event.target.value)
                            }
                            disabled={
                                loadingTimes || availableTimes.length === 0
                            }
                            required
                            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-3 text-sm text-slate-800 focus:border-blue-500 focus:ring-2 focus:ring-blue-100 focus:outline-none disabled:bg-slate-100"
                        >
                            <option value="">
                                {loadingTimes
                                    ? 'Memuat jadwal...'
                                    : 'Pilih jam baru'}
                            </option>

                            {availableTimes.map((time) => (
                                <option key={time} value={time}>
                                    {time} WIB
                                </option>
                            ))}
                        </select>

                        {errors.appointment_time && (
                            <p className="mt-1 text-sm text-red-600">
                                {errors.appointment_time}
                            </p>
                        )}
                    </div>
                </div>

                {scheduleMessage && (
                    <p className="rounded-lg bg-white px-4 py-3 text-sm text-slate-600">
                        {scheduleMessage}
                    </p>
                )}

                <div className="flex flex-wrap gap-3">
                    <button
                        type="submit"
                        disabled={
                            processing ||
                            loadingTimes ||
                            !data.appointment_date ||
                            !data.appointment_time
                        }
                        className="rounded-lg bg-blue-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-800 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                        {processing ? 'Menyimpan...' : 'Simpan Perubahan'}
                    </button>

                    <button
                        type="button"
                        onClick={onClose}
                        disabled={processing}
                        className="rounded-lg border border-slate-300 bg-white px-5 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-100"
                    >
                        Batal
                    </button>
                </div>
            </form>
        </div>
    );
}

function AppointmentHistory({ appointment }: { appointment: Appointment }) {
    const { data, setData, post, processing, errors, clearErrors } = useForm({
        method: 'Tunai',
        bank: 'bca',
    });

    const payment = appointment.payment;

    const isPaid = payment?.status === 'Lunas';
    const isPendingPayment = payment?.status === 'Belum Dibayar';
    const canRecordPayment =
        appointment.status === 'Selesai' &&
        (!payment || (!isPaid && !isPendingPayment));

    const canReschedule =
        !payment && ['Menunggu', 'Tidak Hadir'].includes(appointment.status);

    function submitPayment(event: React.FormEvent<HTMLFormElement>) {
        event.preventDefault();

        post(`/appointments/${appointment.id}/payment`, {
            preserveScroll: true,
        });
    }

    const [showReschedule, setShowReschedule] = useState(false);

    return (
        <div className="rounded-xl border border-slate-200 bg-white p-5">
            <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                    <p className="text-sm text-slate-500">
                        {formatDate(appointment.appointment_date)}
                    </p>

                    <h4 className="mt-1 text-lg font-bold text-slate-800">
                        {formatTime(appointment.appointment_time)}
                    </h4>

                    <p className="mt-1 text-sm text-slate-500">
                        Nomor antrean: {appointment.queue_number || '-'}
                    </p>
                </div>

                <span
                    className={`rounded-full px-3 py-1 text-xs font-semibold ${statusColor(appointment.status)}`}
                >
                    {appointment.status}
                </span>
            </div>

            {/* Tombol dan formulir ubah jadwal */}
            {canReschedule && (
                <div className="mt-4">
                    <button
                        type="button"
                        onClick={() => setShowReschedule(!showReschedule)}
                        className="rounded-lg border border-blue-200 bg-blue-50 px-4 py-2 text-sm font-semibold text-blue-700 transition hover:bg-blue-100"
                    >
                        {showReschedule ? 'Tutup Form' : 'Ubah Jadwal'}
                    </button>

                    {showReschedule && (
                        <RescheduleForm
                            appointment={appointment}
                            onClose={() => setShowReschedule(false)}
                        />
                    )}
                </div>
            )}

            <div className="mt-5 border-t border-slate-100 pt-4">
                <h5 className="font-semibold text-slate-800">
                    Informasi Pembayaran
                </h5>

                {payment && (
                    <div
                        className={`mt-3 rounded-lg p-4 ${
                            isPaid
                                ? 'bg-green-50'
                                : isPendingPayment
                                  ? 'bg-amber-50'
                                  : 'bg-red-50'
                        }`}
                    >
                        <div className="flex flex-wrap justify-between gap-2">
                            <span className="text-sm text-slate-600">
                                Total pembayaran
                            </span>

                            <span
                                className={`font-bold ${
                                    isPaid
                                        ? 'text-green-700'
                                        : isPendingPayment
                                          ? 'text-amber-700'
                                          : 'text-red-700'
                                }`}
                            >
                                {formatCurrency(payment.amount)}
                            </span>
                        </div>

                        <p className="mt-2 text-sm text-slate-600">
                            Metode: {payment.method}
                        </p>

                        <p className="mt-1 text-sm text-slate-600">
                            Status: {payment.status}
                        </p>

                        <p className="mt-1 text-sm text-slate-600">
                            Nomor kuitansi: {payment.receipt_number || '-'}
                        </p>

                        {isPendingPayment && (
                            <MidtransPaymentBox payment={payment} />
                        )}

                        {isPaid && (
                            <a
                                href={`/payments/${payment.id}/receipt`}
                                target="_blank"
                                rel="noreferrer"
                                className="mt-4 inline-block rounded-lg bg-green-700 px-4 py-2 text-sm font-semibold text-white hover:bg-green-800"
                            >
                                Lihat / Cetak Kuitansi
                            </a>
                        )}
                    </div>
                )}

                {canRecordPayment ? (
                    <form onSubmit={submitPayment} className="mt-3 space-y-3">
                        <p className="text-sm text-slate-600">
                            {payment
                                ? `Pembayaran sebelumnya berstatus ${payment.status}. Silakan catat ulang pembayaran sebesar Rp100.000.`
                                : 'Pertemuan selesai. Silakan catat pembayaran sebesar Rp100.000.'}
                        </p>

                        <div>
                            <label className="mb-2 block text-sm font-medium text-slate-700">
                                Metode Pembayaran
                            </label>

                            <select
                                value={data.method}
                                onChange={(event) => {
                                    clearErrors('method');
                                    setData('method', event.target.value);
                                }}
                                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-800 focus:border-blue-500 focus:outline-none"
                            >
                                <option value="Tunai">Tunai</option>
                                <option value="Transfer Bank">
                                    Transfer Bank
                                </option>
                                <option value="QRIS">QRIS</option>
                            </select>

                            {errors.method && (
                                <p className="mt-1 text-sm text-red-600">
                                    {errors.method}
                                </p>
                            )}
                        </div>

                        {data.method === 'Transfer Bank' && (
                            <div>
                                <label className="mb-2 block text-sm font-medium text-slate-700">
                                    Bank Virtual Account
                                </label>

                                <select
                                    value={data.bank}
                                    onChange={(event) =>
                                        setData('bank', event.target.value)
                                    }
                                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-800 focus:border-blue-500 focus:outline-none"
                                >
                                    <option value="bca">
                                        BCA Virtual Account
                                    </option>
                                    <option value="bni">
                                        BNI Virtual Account
                                    </option>
                                    <option value="bri">
                                        BRI Virtual Account
                                    </option>
                                    <option value="permata">
                                        Permata Virtual Account
                                    </option>
                                </select>
                            </div>
                        )}

                        <button
                            type="submit"
                            disabled={processing}
                            className="w-full rounded-lg bg-blue-700 px-4 py-3 text-sm font-semibold text-white transition hover:bg-blue-800 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                            {processing
                                ? 'Menyimpan Pembayaran...'
                                : 'Catat Pembayaran & Buat Kuitansi'}
                        </button>
                    </form>
                ) : (
                    !payment &&
                    (appointment.status === 'Tidak Hadir' ||
                    appointment.status === 'Dibatalkan' ? (
                        <p className="mt-2 text-sm text-slate-500">
                            Tidak ada tagihan untuk pertemuan ini.
                        </p>
                    ) : appointment.status !== 'Selesai' ? (
                        <p className="mt-2 text-sm text-slate-500">
                            Pembayaran dapat dicatat setelah pertemuan selesai.
                        </p>
                    ) : null)
                )}
            </div>
        </div>
    );
}

export default function Show({ patient }: Props) {
    return (
        <>
            <Head title={`Detail Pasien - ${patient.name}`} />

            <div className="min-h-screen bg-slate-50 px-4 py-8 sm:px-8">
                <div className="mx-auto max-w-5xl">
                    <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
                        <div>
                            <p className="text-sm font-medium text-blue-600">
                                Manajemen Pasien
                            </p>

                            <h1 className="mt-1 text-3xl font-bold text-slate-800">
                                Detail Pasien
                            </h1>

                            <p className="mt-2 text-sm text-slate-500">
                                Informasi lengkap dan riwayat pertemuan pasien
                                Terapi Ori.
                            </p>
                        </div>

                        <Link
                            href="/dashboard"
                            className="rounded-xl border border-slate-200 bg-white px-5 py-3 text-sm font-semibold text-slate-700 shadow-sm transition hover:bg-slate-100"
                        >
                            ← Kembali ke Dashboard
                        </Link>
                    </div>

                    <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
                        <div className="bg-gradient-to-r from-[#162D4A] to-[#1E3A5F] px-6 py-8 text-white sm:px-8">
                            <div className="flex flex-wrap items-center justify-between gap-4">
                                <div>
                                    <p className="text-sm text-blue-200">
                                        Nomor Antrean Kunjungan Terakhir
                                    </p>

                                    <h2 className="mt-1 text-4xl font-bold">
                                        {patient.appointments?.[0]
                                            ?.queue_number || '-'}
                                    </h2>

                                    <p className="mt-2 text-sm text-blue-100">
                                        ID Pasien: #{patient.id}
                                    </p>
                                </div>

                                <span className="rounded-full bg-white px-4 py-2 text-sm font-semibold text-slate-800">
                                    {patient.name}
                                </span>
                            </div>
                        </div>

                        <div className="grid gap-8 p-6 sm:grid-cols-2 sm:p-8">
                            <section>
                                <h3 className="mb-5 border-b border-slate-100 pb-3 text-lg font-bold text-slate-800">
                                    Informasi Pribadi
                                </h3>

                                <div className="space-y-5">
                                    <div>
                                        <p className="text-sm text-slate-500">
                                            Nama Lengkap
                                        </p>
                                        <p className="mt-1 font-semibold text-slate-800">
                                            {patient.name}
                                        </p>
                                    </div>

                                    <div>
                                        <p className="text-sm text-slate-500">
                                            Nomor WhatsApp
                                        </p>
                                        <p className="mt-1 font-semibold text-slate-800">
                                            {patient.whatsapp}
                                        </p>
                                    </div>

                                    <div>
                                        <p className="text-sm text-slate-500">
                                            Jenis Kelamin
                                        </p>
                                        <p className="mt-1 font-semibold text-slate-800">
                                            {patient.gender}
                                        </p>
                                    </div>

                                    <div>
                                        <p className="text-sm text-slate-500">
                                            Tanggal Lahir
                                        </p>
                                        <p className="mt-1 font-semibold text-slate-800">
                                            {formatDate(patient.birth_date)}
                                        </p>
                                    </div>

                                    <div>
                                        <p className="text-sm text-slate-500">
                                            Alamat
                                        </p>
                                        <p className="mt-1 font-semibold whitespace-pre-line text-slate-800">
                                            {patient.address}
                                        </p>
                                    </div>
                                </div>
                            </section>

                            <section>
                                <h3 className="mb-5 border-b border-slate-100 pb-3 text-lg font-bold text-slate-800">
                                    Informasi Pendaftaran
                                </h3>

                                <div className="space-y-5">
                                    <div>
                                        <p className="text-sm text-slate-500">
                                            Layanan
                                        </p>
                                        <p className="mt-1 font-semibold text-slate-800">
                                            Terapi Ori
                                        </p>
                                    </div>

                                    <div>
                                        <p className="text-sm text-slate-500">
                                            Tanggal Kunjungan Terakhir
                                        </p>
                                        <p className="mt-1 font-semibold text-slate-800">
                                            {formatDate(
                                                patient.appointments?.[0]
                                                    ?.appointment_date ??
                                                    patient.appointment_date,
                                            )}
                                        </p>
                                    </div>

                                    <div>
                                        <p className="text-sm text-slate-500">
                                            Waktu Kunjungan Terakhir
                                        </p>
                                        <p className="mt-1 font-semibold text-slate-800">
                                            {formatTime(
                                                patient.appointments?.[0]
                                                    ?.appointment_time ??
                                                    patient.appointment_time,
                                            )}
                                        </p>
                                    </div>

                                    <div>
                                        <p className="text-sm text-slate-500">
                                            Jumlah Pertemuan
                                        </p>
                                        <p className="mt-1 font-semibold text-slate-800">
                                            {patient.appointments?.length || 0}{' '}
                                            pertemuan
                                        </p>
                                    </div>
                                </div>
                            </section>

                            <section className="sm:col-span-2">
                                <h3 className="mb-4 border-b border-slate-100 pb-3 text-lg font-bold text-slate-800">
                                    Keluhan Pasien
                                </h3>

                                <div className="rounded-xl bg-slate-50 p-5">
                                    <p className="text-sm leading-7 whitespace-pre-line text-slate-700">
                                        {patient.complaint ||
                                            'Tidak ada keluhan yang dicantumkan.'}
                                    </p>
                                </div>
                            </section>
                        </div>
                    </div>

                    {/* Form tambah pertemuan */}
                    <section className="mt-8">
                        <AddAppointmentForm
                            patientId={patient.id}
                            patientName={patient.name}
                        />
                    </section>

                    {/* Riwayat pertemuan dan pembayaran */}
                    <section className="mt-8">
                        <div className="mb-5">
                            <h2 className="text-2xl font-bold text-slate-800">
                                Riwayat Pertemuan & Pembayaran
                            </h2>

                            <p className="mt-2 text-sm text-slate-500">
                                Daftar seluruh kunjungan dan bukti pembayaran
                                pasien.
                            </p>
                        </div>

                        {patient.appointments &&
                        patient.appointments.length > 0 ? (
                            <div className="space-y-4">
                                {patient.appointments.map((appointment) => (
                                    <AppointmentHistory
                                        key={appointment.id}
                                        appointment={appointment}
                                    />
                                ))}
                            </div>
                        ) : (
                            <div className="rounded-xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
                                Belum ada riwayat pertemuan pasien.
                            </div>
                        )}
                    </section>
                </div>
            </div>
        </>
    );
}
