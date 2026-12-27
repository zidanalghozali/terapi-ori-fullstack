import { Head, Link } from '@inertiajs/react';
import {
    ArrowRight,
    CalendarDays,
    ClipboardList,
    HeartPulse,
    UserRound,
} from 'lucide-react';
import PublicLayout from '@/layouts/public-layout';

export default function TentangKami() {
    const keunggulan = [
        {
            icon: ClipboardList,
            title: 'Pendaftaran Online',
            description:
                'Memudahkan pasien mengisi data pendaftaran melalui website.',
        },
        {
            icon: CalendarDays,
            title: 'Penjadwalan Teratur',
            description:
                'Pasien dapat memilih waktu kunjungan berdasarkan slot yang tersedia.',
        },
        {
            icon: UserRound,
            title: 'Manajemen Antrean',
            description:
                'Membantu pengelolaan data pasien dan antrean kunjungan secara terpusat.',
        },
    ];

    const alurPelayanan = [
        {
            number: '01',
            title: 'Pendaftaran',
            description: 'Pasien mengisi formulir pendaftaran melalui website.',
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
        <PublicLayout activePath="/tentang-kami">
            <Head title="Tentang Kami - Terapi Ori" />

            {/* HERO */}
            <section className="bg-gradient-to-br from-[#173653] to-[#244968] px-4 py-16 text-white sm:px-6 sm:py-20 md:py-24">
                <div className="mx-auto max-w-5xl text-center">
                    <span className="inline-flex items-center rounded-full border border-white/20 bg-white/10 px-4 py-2 text-xs font-semibold text-slate-100 sm:text-sm">
                        Mengenal Kami Lebih Dekat
                    </span>

                    <h1 className="mt-6 text-3xl leading-tight font-bold tracking-tight sm:text-4xl md:text-5xl">
                        Tentang Terapi Ori
                    </h1>

                    <p className="mx-auto mt-5 max-w-3xl text-sm leading-7 text-slate-200 sm:text-base sm:leading-8 md:text-lg">
                        Mengenal layanan, sistem pelayanan, dan komitmen Terapi
                        Ori dalam memberikan pengalaman pendaftaran serta
                        penjadwalan terapi yang lebih teratur.
                    </p>
                </div>
            </section>

            {/* PROFIL */}
            <section className="mx-auto grid max-w-7xl items-center gap-8 px-4 py-14 sm:px-6 sm:py-16 md:grid-cols-2 md:gap-12">
                <div>
                    <span className="text-xs font-bold tracking-widest text-[#315D80] uppercase sm:text-sm">
                        Profil Kami
                    </span>

                    <h2 className="mt-3 text-2xl leading-tight font-bold tracking-tight text-[#173653] sm:text-3xl md:text-4xl">
                        Mengenal Lebih Dekat Layanan Terapi Ori
                    </h2>

                    <p className="mt-5 text-sm leading-7 text-slate-600 sm:text-base sm:leading-8">
                        Terapi Ori merupakan layanan terapi yang menggunakan
                        metode aliran listrik secara langsung antara praktisi
                        dan pasien. Pelaksanaan terapi perlu didahului
                        konsultasi untuk mengetahui prosedur, keamanan, serta
                        kesesuaian terapi dengan kondisi pasien.
                    </p>

                    <p className="mt-4 text-sm leading-7 text-slate-600 sm:text-base sm:leading-8">
                        Untuk mendukung pelayanan, Terapi Ori menyediakan sistem
                        informasi berbasis web yang membantu proses pendaftaran
                        pasien, pemilihan jadwal, pengelolaan antrean, dan
                        pencatatan kunjungan.
                    </p>
                </div>

                <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm sm:p-8">
                    <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#173653] text-white shadow-sm sm:h-16 sm:w-16">
                        <HeartPulse size={30} />
                    </div>

                    <h3 className="mt-6 text-xl font-bold text-[#173653] sm:text-2xl">
                        Pelayanan Lebih Terorganisir
                    </h3>

                    <p className="mt-4 text-sm leading-7 text-slate-600 sm:text-base sm:leading-8">
                        Sistem digital membantu pasien memperoleh informasi
                        jadwal dan melakukan pendaftaran sebelum datang ke
                        tempat pelayanan.
                    </p>

                    <div className="mt-6 border-t border-slate-100 pt-5">
                        <p className="text-sm font-semibold text-[#173653]">
                            Terapi Ori
                        </p>
                        <p className="mt-1 text-xs text-slate-500">
                            Informasi dan pelayanan dalam satu sistem
                        </p>
                    </div>
                </div>
            </section>

            {/* KEUNGGULAN */}
            <section className="border-y border-slate-200/70 bg-white px-4 py-14 sm:px-6 sm:py-16">
                <div className="mx-auto max-w-7xl">
                    <div className="mx-auto max-w-2xl text-center">
                        <span className="text-xs font-bold tracking-widest text-[#315D80] uppercase sm:text-sm">
                            Keunggulan Sistem
                        </span>

                        <h2 className="mt-3 text-2xl font-bold tracking-tight text-[#173653] sm:text-3xl md:text-4xl">
                            Kemudahan dalam Satu Sistem
                        </h2>

                        <p className="mt-4 text-sm leading-7 text-slate-600 sm:text-base">
                            Sistem informasi Terapi Ori dirancang untuk membantu
                            proses pelayanan menjadi lebih terstruktur.
                        </p>
                    </div>

                    <div className="mt-9 grid gap-5 sm:mt-12 md:grid-cols-3">
                        {keunggulan.map((item) => {
                            const Icon = item.icon;

                            return (
                                <div
                                    key={item.title}
                                    className="rounded-2xl border border-slate-200/80 bg-[#F5F7FB] p-6 transition duration-300 hover:-translate-y-1 hover:border-slate-300 hover:shadow-md sm:p-7"
                                >
                                    <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#173653] text-white">
                                        <Icon size={23} />
                                    </div>

                                    <h3 className="mt-5 text-lg font-bold text-[#173653] sm:text-xl">
                                        {item.title}
                                    </h3>

                                    <p className="mt-3 text-sm leading-7 text-slate-600 sm:text-base">
                                        {item.description}
                                    </p>
                                </div>
                            );
                        })}
                    </div>
                </div>
            </section>

            {/* ALUR PELAYANAN */}
            <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 sm:py-16">
                <div className="text-center">
                    <span className="text-xs font-bold tracking-widest text-[#315D80] uppercase sm:text-sm">
                        Alur Pelayanan
                    </span>

                    <h2 className="mt-3 text-2xl font-bold tracking-tight text-[#173653] sm:text-3xl md:text-4xl">
                        Bagaimana Prosesnya?
                    </h2>

                    <p className="mx-auto mt-4 max-w-2xl text-sm leading-7 text-slate-600 sm:text-base">
                        Ikuti tahapan pelayanan Terapi Ori agar proses
                        pendaftaran dan kunjungan lebih teratur.
                    </p>
                </div>

                <div className="mx-auto mt-9 grid max-w-5xl gap-5 sm:mt-12 md:grid-cols-3">
                    {alurPelayanan.map((item) => (
                        <div
                            key={item.number}
                            className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-md sm:p-7"
                        >
                            <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#173653] text-base font-bold text-white">
                                {item.number}
                            </span>

                            <h3 className="mt-5 text-lg font-bold text-[#173653] sm:text-xl">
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
            <section className="px-4 pb-14 sm:px-6 sm:pb-16">
                <div className="mx-auto max-w-5xl rounded-2xl bg-gradient-to-br from-[#173653] to-[#244968] px-5 py-10 text-center text-white shadow-sm sm:px-8 sm:py-12 md:px-16">
                    <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">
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
                            className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-white/30 px-7 py-3.5 text-sm font-semibold text-white transition hover:bg-white/10 sm:w-auto sm:text-base"
                        >
                            Lihat Jadwal
                            <ArrowRight size={17} />
                        </Link>

                        <Link
                            href="/pendaftaran"
                            className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-white px-7 py-3.5 text-sm font-semibold text-[#173653] transition hover:bg-slate-100 sm:w-auto sm:text-base"
                        >
                            Daftar Sekarang
                            <ArrowRight size={17} />
                        </Link>
                    </div>
                </div>
            </section>
        </PublicLayout>
    );
}
