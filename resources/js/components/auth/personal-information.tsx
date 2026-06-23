/**
 * filepath: resources/js/components/auth/personal-information.tsx
 * purpose:  Step 1 — user's personal details. Pure display; no button, no submit logic.
 * depends on: InputError, Input, Label (ui/)
 * used by: resources/js/pages/auth/register.tsx
 */
import type { RegisterForm } from '@/pages/auth/register';
import InputError from '@/components/input-error';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

type Props = {
    data: RegisterForm;
    setData: (field: keyof RegisterForm, value: string) => void;
    errors: Partial<Record<keyof RegisterForm, string>>;
};

export default function PersonalInformation({ data, setData, errors }: Props) {
    return (
        <section className="space-y-4 rounded-xl bg-white py-6">
            <div className="flex flex-row items-center space-x-2">
                <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-black text-[12px] font-semibold text-white">
                    1
                </span>
                <span className="text-[18px] font-normal text-[#333333]">Personal Details</span>
            </div>

            <p className="text-[13px] text-[#666666]">*All fields required unless noted.</p>

            <div className="space-y-4">
                <div>
                    <Label className="text-[14px] font-normal text-[#666666]" htmlFor="name">
                        *Full Name
                    </Label>
                    <Input
                        id="name"
                        type="text"
                        name="name"
                        value={data.name}
                        onChange={(e) => setData('name', e.target.value)}
                        autoFocus
                        autoComplete="name"
                        className="mt-1 text-[#666666]"
                    />
                    <InputError message={errors.name} className="mt-1" />
                </div>

                <div>
                    <Label className="text-[14px] font-normal text-[#666666]" htmlFor="phone">
                        *Phone Number
                    </Label>
                    <Input
                        id="phone"
                        type="tel"
                        name="phone"
                        value={data.phone}
                        onChange={(e) => setData('phone', e.target.value)}
                        autoComplete="tel"
                        className="mt-1 text-[#666666]"
                    />
                    <InputError message={errors.phone} className="mt-1" />
                </div>

                <div>
                    <Label className="text-[14px] font-normal text-[#666666]" htmlFor="email">
                        Email (Optional)
                    </Label>
                    <Input
                        id="email"
                        type="email"
                        name="email"
                        value={data.email}
                        onChange={(e) => setData('email', e.target.value)}
                        autoComplete="email"
                        className="mt-1 text-[#666666]"
                    />
                    <InputError message={errors.email} className="mt-1" />
                </div>
            </div>
        </section>
    );
}
