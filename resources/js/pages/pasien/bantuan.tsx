import { Head, Link } from '@inertiajs/react';
import { useState } from 'react';
import {
    ArrowLeft,
    ChevronDown,
    CircleHelp,
    CalendarPlus,
    Clock,
    CreditCard,
    ReceiptText,
    UserRound,
    ShieldCheck,
    MessageCircle,
    HeartPulse,
    Search,
    ArrowRight,
} from 'lucide-react';

interface Props {
    patientName: string;
}

const faqItems = [
    {
        category: 'Pendaftaran',
        icon: CalendarPlus,
        questions: [
            {
                question: 'Bagaimana cara mendaftar kunjungan terapi?',
                answer: 'Buka menu Daftar Kunjungan, pilih tanggal yang diinginkan, kemudian pilih salah satu jam yang masih tersedia. Lengkapi informasi yang diperlukan dan kirim pendaftaran Anda. Jadwal akan tercatat setelah pendaftaran berhasil.',
            },
            {
                question: 'Apakah saya bisa memilih jadwal sendiri?',
                answer: 'Ya. Anda dapat memilih tanggal dan jam kunjungan berdasarkan slot yang masih tersedia pada halaman pendaftaran.',
            },
            {
                question: 'Apakah saya bisa mengubah jadwal kunjungan?',
                answer: 'Pengubahan jadwal dapat dibantu oleh Admin selama kunjungan belum dibayar dan statusnya masih memenuhi ketentuan perubahan jadwal.',
            },
            {
                question: 'Mengapa jam yang saya inginkan tidak tersedia?',
                answer: 'Slot tersebut mungkin sudah digunakan oleh pasien lain. Silakan pilih jam lain yang masih tersedia.',
            },
        ],
    },
    {
        category: 'Jadwal dan Antrean',
        icon: Clock,
        questions: [
            {
                question: 'Di mana saya bisa melihat jadwal kunjungan?',
                answer: 'Anda dapat melihat jadwal mendatang pada Dashboard Pasien dan seluruh catatan kunjungan melalui menu Riwayat Kunjungan.',
            },
            {
                question: 'Apa fungsi nomor antrean?',
                answer: 'Nomor antrean digunakan sebagai identitas urutan kunjungan pada tanggal yang bersangkutan. Simpan nomor tersebut agar mudah diperlihatkan ketika datang untuk terapi.',
            },
            {
                question: 'Apa arti status Menunggu dan Sedang Dilayani?',
                answer: 'Menunggu berarti kunjungan telah terdaftar dan belum mulai dilayani. Sedang Dilayani berarti proses pelayanan sedang berlangsung.',
            },
        ],
    },
    {
        category: 'Pembayaran',
        icon: CreditCard,
        questions: [
            {
                question: 'Berapa biaya setiap pertemuan?',
                answer: 'Biaya layanan adalah Rp100.000 untuk setiap pertemuan yang telah selesai.',
            },
            {
                question: 'Kapan saya harus melakukan pembayaran?',
                answer: 'Pembayaran dilakukan setelah pertemuan selesai. Kunjungan yang tidak dihadiri tidak dikenakan biaya.',
            },
            {
                question: 'Apa saja metode pembayaran yang tersedia?',
                answer: 'Terapi Ori menerima pembayaran melalui Tunai, Transfer Bank, dan QRIS.',
            },
            {
                question: 'Bagaimana cara mendapatkan kuitansi?',
                answer: 'Setelah pembayaran berhasil dicatat oleh Admin, kuitansi tersedia melalui Dashboard Pasien atau Riwayat Kunjungan. Pilih tombol Lihat Kuitansi untuk membuka dan mencetaknya.',
            },
        ],
    },
    {
        category: 'Akun dan Profil',
        icon: UserRound,
        questions: [
            {
                question: 'Bagaimana cara memperbarui informasi pribadi?',
                answer: 'Buka menu Profil Saya. Anda dapat memperbarui informasi profil yang tersedia, kemudian simpan perubahan.',
            },
            {
                question: 'Apakah informasi kunjungan saya bersifat pribadi?',
                answer: 'Halaman pasien menampilkan data kunjungan milik akun yang sedang login. Jangan membagikan kata sandi akun kepada orang lain.',
            },
        ],
    },
];

export default function PatientHelp({ patientName }: Props) {
    const [activeCategory, setActiveCategory] = useState('Semua');
    const [openQuestion, setOpenQuestion] = useState<string | null>(null);
    const [search, setSearch] = useState('');

    const categories = ['Semua', ...faqItems.map((item) => item.category)];

    const visibleCategories = faqItems
        .filter(
            (group) =>
                activeCategory === 'Semua' || group.category === activeCategory,
        )
        .map((group) => ({
            ...group,
            questions: group.questions.filter((item) => {
                const keyword = search.trim().toLowerCase();

                return (
                    !keyword ||
                    item.question.toLowerCase().includes(keyword) ||
                    item.answer.toLowerCase().includes(keyword)
                );
            }),
        }))
        .filter((group) => group.questions.length > 0);

    return (
        <>
            <Head title="Pusat Bantuan - Terapi Ori" />

            <div className="min-h-screen bg-[#F5F7FB] text-slate-800">
                <main className="mx-auto max-w-[1600px] space-y-7 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
                    {/* HEADER */}
                    <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7">
                        <Link
                            href="/dashboard-pasien"
                            className="mb-5 inline-flex items-center gap-2 text-sm font-semibold text-slate-500 transition hover:text-[#173653]"
                        >
                            <ArrowLeft size={17} />
                            Kembali ke Dashboard
                        </Link>

                        <div className="relative overflow-hidden rounded-2xl border border-blue-100 bg-gradient-to-br from-[#F1F6FC] via-white to-[#F5F8FC] p-6 sm:p-8">
                            <div className="relative z-10 max-w-2xl">
                                <div className="inline-flex items-center gap-2 rounded-xl bg-blue-50 px-3 py-2 text-xs font-semibold text-[#1E4770]">
                                    <CircleHelp size={16} />
                                    Pusat Bantuan Terapi Ori
                                </div>

                                <h1 className="mt-5 text-2xl font-bold tracking-tight text-[#173653] sm:text-3xl">
                                    Ada yang bisa kami bantu, {patientName}?
                                </h1>

                                <p className="mt-3 max-w-xl text-sm leading-relaxed text-slate-500 sm:text-base">
                                    Temukan panduan dan jawaban atas pertanyaan
                                    seputar pendaftaran, jadwal, pembayaran, dan
                                    penggunaan akun pasien.
                                </p>

                                <div className="mt-6 flex flex-wrap gap-3">
                                    <Link
                                        href="/pendaftaran"
                                        className="inline-flex items-center gap-2 rounded-xl bg-[#173653] px-4 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-[#234D75]"
                                    >
                                        <CalendarPlus size={17} />
                                        Daftar Kunjungan
                                        <ArrowRight size={15} />
                                    </Link>

                                    <Link
                                        href="/dashboard-pasien/riwayat-kunjungan"
                                        className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-[#1E4770] transition hover:border-blue-200 hover:bg-blue-50"
                                    >
                                        <ReceiptText size={17} />
                                        Riwayat Kunjungan
                                    </Link>
                                </div>
                            </div>

                            <div className="pointer-events-none absolute -top-12 -right-12 hidden h-64 w-64 rounded-full border-[35px] border-blue-100/60 sm:block" />
                            <div className="pointer-events-none absolute right-28 -bottom-24 hidden h-48 w-48 rounded-full bg-blue-50/80 sm:block" />
                        </div>
                    </section>

                    {/* KATEGORI BANTUAN */}
                    <section>
                        <div className="mb-4">
                            <h2 className="text-lg font-bold text-[#173653]">
                                Informasi Bantuan
                            </h2>
                            <p className="mt-1 text-sm text-slate-500">
                                Pilih topik untuk menemukan informasi yang Anda
                                butuhkan.
                            </p>
                        </div>

                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                            {[
                                {
                                    title: 'Pendaftaran',
                                    description:
                                        'Panduan membuat dan mengatur jadwal kunjungan.',
                                    icon: CalendarPlus,
                                },
                                {
                                    title: 'Pembayaran',
                                    description:
                                        'Informasi biaya, metode pembayaran, dan kuitansi.',
                                    icon: CreditCard,
                                },
                                {
                                    title: 'Keamanan Akun',
                                    description:
                                        'Informasi profil dan perlindungan akun pasien.',
                                    icon: ShieldCheck,
                                },
                            ].map((item) => {
                                const Icon = item.icon;

                                return (
                                    <div
                                        key={item.title}
                                        className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition duration-200 hover:-translate-y-0.5 hover:shadow-md"
                                    >
                                        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-[#1E4770]">
                                            <Icon size={22} />
                                        </div>

                                        <h2 className="mt-4 font-bold text-[#173653]">
                                            {item.title}
                                        </h2>

                                        <p className="mt-1 text-sm leading-relaxed text-slate-500">
                                            {item.description}
                                        </p>
                                    </div>
                                );
                            })}
                        </div>
                    </section>

                    {/* FAQ */}
                    <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7">
                        <div className="flex items-center gap-3">
                            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-[#1E4770]">
                                <CircleHelp size={22} />
                            </div>

                            <div>
                                <h2 className="text-lg font-bold text-[#173653]">
                                    Pertanyaan yang Sering Diajukan
                                </h2>
                                <p className="mt-1 text-sm text-slate-500">
                                    Temukan jawaban berdasarkan topik yang Anda
                                    cari.
                                </p>
                            </div>
                        </div>

                        {/* PENCARIAN */}
                        <div className="relative mt-6">
                            <Search
                                size={19}
                                className="absolute top-1/2 left-4 -translate-y-1/2 text-slate-400"
                            />

                            <input
                                type="search"
                                value={search}
                                onChange={(event) => {
                                    setSearch(event.target.value);
                                    setOpenQuestion(null);
                                }}
                                placeholder="Cari pertanyaan atau kata kunci..."
                                className="h-12 w-full rounded-xl border border-slate-200 bg-[#F8FAFD] pr-4 pl-11 text-sm text-slate-800 transition outline-none placeholder:text-slate-400 focus:border-[#7895B2] focus:bg-white focus:ring-2 focus:ring-blue-100"
                            />
                        </div>

                        {/* FILTER KATEGORI */}
                        <div className="mt-4 flex gap-2 overflow-x-auto pb-2">
                            {categories.map((category) => (
                                <button
                                    key={category}
                                    type="button"
                                    onClick={() => {
                                        setActiveCategory(category);
                                        setOpenQuestion(null);
                                    }}
                                    className={`shrink-0 rounded-xl px-4 py-2.5 text-xs font-semibold transition ${
                                        activeCategory === category
                                            ? 'bg-[#173653] text-white shadow-sm'
                                            : 'bg-slate-50 text-slate-600 hover:bg-blue-50 hover:text-[#173653]'
                                    }`}
                                >
                                    {category}
                                </button>
                            ))}
                        </div>

                        {/* DAFTAR PERTANYAAN */}
                        <div className="mt-6 space-y-7">
                            {visibleCategories.length > 0 ? (
                                visibleCategories.map((group) => {
                                    const CategoryIcon = group.icon;

                                    return (
                                        <div key={group.category}>
                                            <div className="mb-3 flex items-center gap-2">
                                                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-50 text-[#1E4770]">
                                                    <CategoryIcon size={17} />
                                                </div>

                                                <h3 className="font-bold text-[#173653]">
                                                    {group.category}
                                                </h3>
                                            </div>

                                            <div className="divide-y divide-slate-100 overflow-hidden rounded-2xl border border-slate-200">
                                                {group.questions.map((item) => {
                                                    const questionId = `${group.category}-${item.question}`;
                                                    const isOpen =
                                                        openQuestion ===
                                                        questionId;

                                                    return (
                                                        <div key={questionId}>
                                                            <button
                                                                type="button"
                                                                onClick={() =>
                                                                    setOpenQuestion(
                                                                        isOpen
                                                                            ? null
                                                                            : questionId,
                                                                    )
                                                                }
                                                                aria-expanded={
                                                                    isOpen
                                                                }
                                                                className="flex w-full items-center justify-between gap-4 p-4 text-left transition hover:bg-[#F8FAFD] sm:p-5"
                                                            >
                                                                <span className="text-sm leading-relaxed font-semibold text-slate-700">
                                                                    {
                                                                        item.question
                                                                    }
                                                                </span>

                                                                <ChevronDown
                                                                    size={19}
                                                                    className={`shrink-0 text-slate-400 transition-transform ${
                                                                        isOpen
                                                                            ? 'rotate-180 text-[#1E4770]'
                                                                            : ''
                                                                    }`}
                                                                />
                                                            </button>

                                                            {isOpen && (
                                                                <div className="border-t border-slate-100 bg-[#F8FAFD] px-4 py-4 sm:px-5">
                                                                    <p className="text-sm leading-relaxed text-slate-600">
                                                                        {
                                                                            item.answer
                                                                        }
                                                                    </p>
                                                                </div>
                                                            )}
                                                        </div>
                                                    );
                                                })}
                                            </div>
                                        </div>
                                    );
                                })
                            ) : (
                                <div className="rounded-2xl bg-[#F8FAFD] px-5 py-12 text-center">
                                    <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-50 text-[#527092]">
                                        <Search size={26} />
                                    </div>

                                    <h3 className="mt-4 font-bold text-[#173653]">
                                        Pertanyaan tidak ditemukan
                                    </h3>

                                    <p className="mt-2 text-sm text-slate-500">
                                        Coba gunakan kata kunci atau kategori
                                        lain.
                                    </p>
                                </div>
                            )}
                        </div>
                    </section>

                    {/* KONTAK BANTUAN */}
                    <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
                        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                            <div className="flex items-start gap-3">
                                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-[#1E4770]">
                                    <MessageCircle size={22} />
                                </div>

                                <div>
                                    <h2 className="font-bold text-[#173653]">
                                        Masih membutuhkan bantuan?
                                    </h2>
                                    <p className="mt-1 max-w-xl text-sm leading-relaxed text-slate-500">
                                        Silakan hubungi Admin Terapi Ori melalui
                                        saluran komunikasi resmi yang tersedia.
                                        Admin dapat membantu pertanyaan mengenai
                                        jadwal dan kunjungan Anda.
                                    </p>
                                </div>
                            </div>

                            <Link
                                href="/profil-pasien"
                                className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-[#1E4770] transition hover:border-blue-200 hover:bg-blue-50"
                            >
                                <UserRound size={17} />
                                Profil Saya
                            </Link>
                        </div>
                    </section>

                    <footer className="flex items-center justify-center gap-2 border-t border-slate-200 py-5 text-xs text-slate-400">
                        <HeartPulse size={15} />
                        Terapi Ori · Layanan dan informasi pasien
                    </footer>
                </main>
            </div>
        </>
    );
}
