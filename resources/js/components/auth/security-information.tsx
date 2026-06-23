/**
 * filepath: resources/js/components/auth/security-information.tsx
 * purpose:  Step 3 — password setup. Pure display; no button, no submit logic.
 * depends on: InputError, Input, Label (ui/)
 * used by: resources/js/pages/auth/register.tsx
 */
import { Link } from '@inertiajs/react';
import { Eye, EyeOff } from 'lucide-react';
import { useState } from 'react';
import type { RegisterForm } from '@/pages/auth/register';
import InputError from '@/components/input-error';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

type Props = {
    data: RegisterForm;
    setData: (field: keyof RegisterForm, value: string) => void;
    errors: Partial<Record<keyof RegisterForm, string>>;
};

export default function SecurityInformation({ data, setData, errors }: Props) {
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirm, setShowConfirm] = useState(false);

    return (
        <section className="space-y-4 rounded-xl bg-white py-6">
            <div className="flex flex-row items-center space-x-2">
                <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-black text-[12px] font-semibold text-white">
                    3
                </span>
                <span className="text-[18px] font-normal text-[#333333]">Secure Your Account</span>
            </div>

            <p className="text-[13px] text-[#666666]">*All fields required unless noted.</p>

            <div className="space-y-4">
                <div>
                    <div className="flex items-center justify-between">
                        <Label className="text-[14px] font-normal text-[#666666]" htmlFor="password">
                            *Password (Minimum 6 characters)
                        </Label>
                        <button
                            type="button"
                            onClick={() => setShowPassword((p) => !p)}
                            className="flex items-center gap-1 text-[13px] text-[#666666]"
                        >
                            {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                            {showPassword ? 'Hide' : 'Show'}
                        </button>
                    </div>
                    <Input
                        id="password"
                        type={showPassword ? 'text' : 'password'}
                        name="password"
                        value={data.password}
                        onChange={(e) => setData('password', e.target.value)}
                        autoComplete="new-password"
                        className="mt-1 text-[#666666]"
                    />
                    <InputError message={errors.password} className="mt-1" />
                </div>

                <div>
                    <div className="flex items-center justify-between">
                        <Label className="text-[14px] font-normal text-[#666666]" htmlFor="password_confirmation">
                            *Confirm Password
                        </Label>
                        <button
                            type="button"
                            onClick={() => setShowConfirm((p) => !p)}
                            className="flex items-center gap-1 text-[13px] text-[#666666]"
                        >
                            {showConfirm ? <EyeOff size={16} /> : <Eye size={16} />}
                            {showConfirm ? 'Hide' : 'Show'}
                        </button>
                    </div>
                    <Input
                        id="password_confirmation"
                        type={showConfirm ? 'text' : 'password'}
                        name="password_confirmation"
                        value={data.password_confirmation}
                        onChange={(e) => setData('password_confirmation', e.target.value)}
                        autoComplete="new-password"
                        className="mt-1 text-[#666666]"
                    />
                    <InputError message={errors.password_confirmation} className="mt-1" />
                </div>

                <p className="text-[13px] text-[#333333]">
                    By signing up you agree to our{' '}
                    <Link href="#" className="underline">Terms of Use</Link>
                    {' '}and{' '}
                    <Link href="#" className="underline">Privacy Policy</Link>.
                    {' '}Your data is stored on your device — we never sell your information.
                </p>
            </div>
        </section>
    );
}
