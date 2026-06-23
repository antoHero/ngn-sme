import { Form, Head, Link } from '@inertiajs/react';
import { Eye, EyeOff } from 'lucide-react';
import { useState } from 'react';
import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Spinner } from '@/components/ui/spinner';
import { login } from '@/routes';
import { update } from '@/routes/password';

type Props = {
    token: string;
    email: string;
    passwordRules: string;
};

const candlelightBtn: React.CSSProperties = {
    background: '#FFE01B',
    color: '#0C0C0C',
    fontWeight: 600,
};

export default function ResetPassword({ token, email, passwordRules }: Props) {
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirm, setShowConfirm] = useState(false);

    return (
        <>
            <Head title="Reset password" />

            <Form
                {...update.form()}
                transform={(data) => ({ ...data, token, email })}
                resetOnSuccess={['password', 'password_confirmation']}
                className="flex flex-col gap-6"
            >
                {({ processing, errors }) => (
                    <div className="grid gap-6">
                        {/* New password */}
                        <div className="grid gap-2">
                            <div className="flex items-center">
                                <Label htmlFor="password" className="text-[14px] font-normal text-[#666666]">
                                    New Password (Minimum of 6 Characters)
                                </Label>
                                <button
                                    type="button"
                                    onClick={() => setShowPassword((p) => !p)}
                                    className="ml-auto flex items-center gap-1 text-[#666666]"
                                >
                                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                                    <span className="text-sm">{showPassword ? 'Hide' : 'Show'}</span>
                                </button>
                            </div>
                            <Input
                                id="password"
                                type={showPassword ? 'text' : 'password'}
                                name="password"
                                autoComplete="new-password"
                                autoFocus
                                passwordrules={passwordRules}
                                className="text-[#666666]"
                            />
                            <InputError message={errors.password} />
                        </div>

                        {/* Confirm password */}
                        <div className="grid gap-2">
                            <div className="flex items-center">
                                <Label htmlFor="password_confirmation" className="text-[14px] font-normal text-[#666666]">
                                    Confirm New Password
                                </Label>
                                <button
                                    type="button"
                                    onClick={() => setShowConfirm((p) => !p)}
                                    className="ml-auto flex items-center gap-1 text-[#666666]"
                                >
                                    {showConfirm ? <EyeOff size={18} /> : <Eye size={18} />}
                                    <span className="text-sm">{showConfirm ? 'Hide' : 'Show'}</span>
                                </button>
                            </div>
                            <Input
                                id="password_confirmation"
                                type={showConfirm ? 'text' : 'password'}
                                name="password_confirmation"
                                autoComplete="new-password"
                                passwordrules={passwordRules}
                                className="text-[#666666]"
                            />
                            <InputError message={errors.password_confirmation} />
                        </div>

                        <Button
                            type="submit"
                            style={candlelightBtn}
                            className="h-[47px] w-full cursor-pointer bg-[#FFE01B] hover:border-1 hover:border-t-[1.5px] hover:border-r-[1.5px] hover:border-b-[4px] hover:border-l-[1.5px] hover:border-[#CCB315] hover:opacity-90 disabled:opacity-50"
                            disabled={processing}
                            data-test="reset-password-button"
                        >
                            {processing && <Spinner />}
                            Save New Password
                        </Button>
                    </div>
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

ResetPassword.layout = {
    title: 'Create a new password.',
    description: "Choose something strong that you'll remember. Your account and data are safe.",
};
