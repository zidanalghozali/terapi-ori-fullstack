import { Head, Link, router } from '@inertiajs/react';
import { Search, Users, Eye, ChevronLeft, ChevronRight } from 'lucide-react';
import { useState } from 'react';

interface Patient {
    id: number;
    name: string;
    whatsapp: string;
    gender: string;
    birth_date: string;
}

interface PaginationLink {
    url: string | null;
    label: string;
    active: boolean;
}

interface PaginatedPatients {
    data: Patient[];
    current_page: number;
    last_page: number;
    from: number | null;
    to: number | null;
    total: number;
    links: PaginationLink[];
}

interface Props {
    patients: PaginatedPatients;
    filters: {
        search: string | null;
    };
}

function formatDate(date: string) {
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

export default function Index({ patients, filters }: Props) {
    const [search, setSearch] = useState(filters.search || '');

    function submitSearch(event: React.FormEvent<HTMLFormElement>) {
        event.preventDefault();

        router.get(
            '/pasien',
            { search },
            {
                preserveState: true,
                replace: true,
            },
        );
    }

    return (
        <>
            <Head title="Data Pasien - Terapi Ori" />

            <div className="min-h-screen bg-[#F5F7FB] px-4 py-8 sm:px-8">
                <div className="mx-auto max-w-7xl">
                    <div className="mb-8">
                        <p className="text-xs font-semibold tracking-[0.14em] text-[#527092] uppercase">
                            Manajemen Pasien
                        </p>

                        <h1 className="mt-1 text-2xl font-bold tracking-tight text-[#173653] sm:text-3xl">
                            Data Pasien
                        </h1>

                        <p className="mt-2 text-sm text-slate-500">
                            Kelola dan lihat seluruh data pasien Terapi Ori.
                        </p>
                    </div>

                    <div className="mb-6 grid gap-4 sm:grid-cols-2">
                        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                            <div className="flex items-center gap-4">
                                <div className="flex size-12 items-center justify-center rounded-xl bg-blue-50 text-blue-700">
                                    <Users className="size-6" />
                                </div>

                                <div>
                                    <p className="text-sm text-slate-500">
                                        Total Pasien
                                    </p>

                                    <p className="mt-1 text-2xl font-bold text-slate-800">
                                        {patients.total}
                                    </p>
                                </div>
                            </div>
                        </div>

                        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                            <div className="flex items-center gap-4">
                                <div className="flex size-12 items-center justify-center rounded-xl bg-green-50 text-green-700">
                                    <Users className="size-6" />
                                </div>

                                <div>
                                    <p className="text-sm text-slate-500">
                                        Pasien Ditampilkan
                                    </p>

                                    <p className="mt-1 text-2xl font-bold text-slate-800">
                                        {patients.data.length}
                                    </p>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
                        <div className="border-b border-slate-100 p-5 sm:p-6">
                            <div className="flex flex-wrap items-center justify-between gap-4">
                                <div>
                                    <h2 className="text-lg font-bold text-slate-800">
                                        Daftar Seluruh Pasien
                                    </h2>

                                    <p className="mt-1 text-sm text-slate-500">
                                        Informasi pasien yang telah terdaftar.
                                    </p>
                                </div>

                                <form
                                    onSubmit={submitSearch}
                                    className="flex w-full gap-2 sm:w-auto"
                                >
                                    <div className="relative flex-1 sm:w-72">
                                        <Search className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-slate-400" />

                                        <input
                                            type="text"
                                            value={search}
                                            onChange={(event) =>
                                                setSearch(event.target.value)
                                            }
                                            placeholder="Cari nama atau WhatsApp..."
                                            className="w-full rounded-lg border border-slate-300 py-2.5 pr-3 pl-10 text-sm transition outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                                        />
                                    </div>

                                    <button
                                        type="submit"
                                        className="rounded-xl bg-[#173653] px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#234D75]"
                                    >
                                        Cari
                                    </button>
                                </form>
                            </div>
                        </div>

                        {patients.data.length > 0 ? (
                            <>
                                <div className="overflow-x-auto">
                                    <table className="w-full min-w-[700px] text-left text-sm">
                                        <thead className="bg-slate-50 text-xs text-slate-500 uppercase">
                                            <tr>
                                                <th className="px-6 py-4">
                                                    No.
                                                </th>
                                                <th className="px-6 py-4">
                                                    Nama Pasien
                                                </th>
                                                <th className="px-6 py-4">
                                                    WhatsApp
                                                </th>
                                                <th className="px-6 py-4">
                                                    Jenis Kelamin
                                                </th>
                                                <th className="px-6 py-4">
                                                    Tanggal Lahir
                                                </th>
                                                <th className="px-6 py-4 text-center">
                                                    Aksi
                                                </th>
                                            </tr>
                                        </thead>

                                        <tbody className="divide-y divide-slate-100">
                                            {patients.data.map(
                                                (patient, index) => (
                                                    <tr
                                                        key={patient.id}
                                                        className="transition hover:bg-slate-50"
                                                    >
                                                        <td className="px-6 py-4 text-slate-500">
                                                            {(patients.from ||
                                                                1) + index}
                                                        </td>

                                                        <td className="px-6 py-4 font-semibold text-slate-800">
                                                            {patient.name}
                                                        </td>

                                                        <td className="px-6 py-4 text-slate-600">
                                                            {patient.whatsapp}
                                                        </td>

                                                        <td className="px-6 py-4 text-slate-600">
                                                            {patient.gender}
                                                        </td>

                                                        <td className="px-6 py-4 text-slate-600">
                                                            {formatDate(
                                                                patient.birth_date,
                                                            )}
                                                        </td>

                                                        <td className="px-6 py-4 text-center">
                                                            <Link
                                                                href={`/patients/${patient.id}`}
                                                                className="inline-flex items-center gap-2 rounded-lg bg-blue-50 px-3 py-2 text-xs font-semibold text-blue-700 transition hover:bg-blue-100"
                                                            >
                                                                <Eye className="size-4" />
                                                                Detail
                                                            </Link>
                                                        </td>
                                                    </tr>
                                                ),
                                            )}
                                        </tbody>
                                    </table>
                                </div>

                                <div className="flex flex-wrap items-center justify-between gap-4 border-t border-slate-100 px-5 py-4 sm:px-6">
                                    <p className="text-sm text-slate-500">
                                        Menampilkan {patients.from || 0}–
                                        {patients.to || 0} dari {patients.total}{' '}
                                        pasien
                                    </p>

                                    <div className="flex flex-wrap items-center gap-1">
                                        {patients.links.map((link, index) => (
                                            <Link
                                                key={index}
                                                href={link.url || '#'}
                                                preserveScroll
                                                aria-disabled={!link.url}
                                                className={`flex size-9 items-center justify-center rounded-lg text-sm transition ${
                                                    link.active
                                                        ? 'bg-[#162D4A] font-semibold text-white'
                                                        : link.url
                                                          ? 'text-slate-600 hover:bg-slate-100'
                                                          : 'pointer-events-none text-slate-300'
                                                }`}
                                            >
                                                {index === 0 ? (
                                                    <ChevronLeft className="size-4" />
                                                ) : index ===
                                                  patients.links.length - 1 ? (
                                                    <ChevronRight className="size-4" />
                                                ) : (
                                                    <span
                                                        dangerouslySetInnerHTML={{
                                                            __html: link.label,
                                                        }}
                                                    />
                                                )}
                                            </Link>
                                        ))}
                                    </div>
                                </div>
                            </>
                        ) : (
                            <div className="px-6 py-16 text-center">
                                <Users className="mx-auto size-12 text-slate-300" />

                                <h3 className="mt-4 text-lg font-bold text-slate-700">
                                    Data pasien tidak ditemukan
                                </h3>

                                <p className="mt-2 text-sm text-slate-500">
                                    {search
                                        ? 'Coba gunakan nama atau nomor WhatsApp yang berbeda.'
                                        : 'Belum ada pasien yang terdaftar.'}
                                </p>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </>
    );
}
