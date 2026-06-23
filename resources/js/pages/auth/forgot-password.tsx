import { Form, Head, Link } from '@inertiajs/react';
import { Spinner } from '@/components/ui/spinner';
import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { login } from '@/routes';
import { email } from '@/routes/password';

const candlelightBtn: React.CSSProperties = {
    background: '#FFE01B',
    color: '#0C0C0C',
    fontWeight: 600,
};

export default function ForgotPassword({ status }: { status?: string }) {
    return (
        <>
            <Head title="Forgot password" />

            {status && (
                <div className="mb-4 rounded-md bg-green-50 p-3 text-sm font-medium text-green-700">
                    {status}
                </div>
            )}

            <Form {...email.form()} className="flex flex-col gap-6">
                {({ processing, errors }) => (
                    <>
                        <div className="grid gap-2">
                            <Label htmlFor="email" className="text-[14px] font-normal text-[#666666]">
                                Email address or Phone Number
                            </Label>
                            <Input
                                id="email"
                                type="text"
                                name="email"
                                autoComplete="off"
                                autoFocus
                                className="text-[#666666]"
                            />
                            <InputError message={errors.email} />
                        </div>

                        <Button
                            type="submit"
                            style={candlelightBtn}
                            className="h-[47px] w-full cursor-pointer bg-[#FFE01B] hover:border-1 hover:border-t-[1.5px] hover:border-r-[1.5px] hover:border-b-[4px] hover:border-l-[1.5px] hover:border-[#CCB315] hover:opacity-90 disabled:opacity-50"
                            disabled={processing}
                            data-test="email-password-reset-link-button"
                        >
                            {processing && <Spinner />}
                            Send Reset Link
                        </Button>
                    </>
                )}
            </Form>

            <div className="mt-4 text-center">
                <Link href={login()} className="text-[16px] text-[#888888] hover:text-[#333333]">
                    Back to Login
                </Link>
            </div>
        </>
    );
}

ForgotPassword.layout = {
    title: "Let's get you back in",
    description: "Enter the phone number or email address linked to your SwiftStock account and we'll send you a reset link.",
};
