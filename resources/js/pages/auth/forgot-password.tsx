// Components
import { Form, Head } from '@inertiajs/react';
import { LoaderCircle } from 'lucide-react';
import InputError from '@/components/input-error';
import TextLink from '@/components/text-link';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { login } from '@/routes';
import { email } from '@/routes/password';

export default function ForgotPassword({ status }: { status?: string }) {
    return (
        <>
            <Head title="Lupa Kata Sandi - Terapi Ori" />

            {status && (
                <div className="mb-4 rounded-xl bg-emerald-50 p-3 text-center text-sm font-medium text-emerald-700">
                    {status}
                </div>
            )}

            <div className="space-y-6">
                <Form {...email.form()}>
                    {({ processing, errors }) => (
                        <>
                            <div className="grid gap-2">
                                <Label
                                    htmlFor="email"
                                    className="text-sm font-semibold text-slate-700"
                                >
                                    Alamat Email
                                </Label>
                                <Input
                                    id="email"
                                    type="email"
                                    name="email"
                                    autoComplete="off"
                                    autoFocus
                                    placeholder="nama@email.com"
                                    className="h-11 rounded-xl border-slate-200 bg-[#F8FAFD] text-slate-900 placeholder:text-slate-400 focus-visible:border-[#173653] focus-visible:bg-white focus-visible:ring-2 focus-visible:ring-[#173653]/15 [&:-webkit-autofill]:[box-shadow:0_0_0_1000px_#F8FAFD_inset] [&:-webkit-autofill]:[-webkit-text-fill-color:#0f172a]"
                                />

                                <InputError message={errors.email} />
                            </div>

                            <div className="my-6 flex items-center justify-start">
                                <Button
                                    className="h-11 w-full rounded-xl bg-[#173653] text-sm font-semibold text-white hover:bg-[#234D75]"
                                    disabled={processing}
                                    data-test="email-password-reset-link-button"
                                >
                                    {processing && (
                                        <LoaderCircle className="h-4 w-4 animate-spin" />
                                    )}
                                    Kirim Tautan Atur Ulang
                                </Button>
                            </div>
                        </>
                    )}
                </Form>

                <div className="border-t border-slate-100 pt-4 text-center text-sm text-slate-500">
                    <span>Atau, kembali ke halaman </span>
                    <TextLink
                        href={login()}
                        className="font-semibold text-[#173653]"
                    >
                        Masuk
                    </TextLink>
                </div>
            </div>
        </>
    );
}

ForgotPassword.layout = {
    title: 'Lupa Kata Sandi',
    description:
        'Masukkan email Anda untuk menerima tautan atur ulang kata sandi',
};
