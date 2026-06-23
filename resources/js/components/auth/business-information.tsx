/**
 * filepath: resources/js/components/auth/business-information.tsx
 * purpose:  Step 2 — business details. Pure display; no button, no submit logic.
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

export default function BusinessInformation({ data, setData, errors }: Props) {
    return (
        <section className="space-y-4 rounded-xl bg-white py-6">
            <div className="flex flex-row items-center space-x-2">
                <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-black text-[12px] font-semibold text-white">
                    2
                </span>
                <span className="text-[18px] font-normal text-[#333333]">Your Business</span>
            </div>

            <p className="text-[13px] text-[#666666]">*All fields required unless noted.</p>

            <div className="space-y-4">
                <div>
                    <Label className="text-[14px] font-normal text-[#666666]" htmlFor="biz_name">
                        *Business Name
                    </Label>
                    <Input
                        id="biz_name"
                        type="text"
                        name="biz_name"
                        value={data.biz_name}
                        onChange={(e) => setData('biz_name', e.target.value)}
                        autoFocus
                        autoComplete="organization"
                        className="mt-1 text-[#666666]"
                    />
                    <InputError message={errors.biz_name} className="mt-1" />
                </div>

                <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
                    <div>
                        <Label className="text-[14px] font-normal text-[#666666]" htmlFor="biz_type">
                            *Business Type
                        </Label>
                        <Input
                            id="biz_type"
                            type="text"
                            name="biz_type"
                            value={data.biz_type}
                            onChange={(e) => setData('biz_type', e.target.value)}
                            autoComplete="off"
                            className="mt-1 text-[#666666]"
                            placeholder="e.g. provision, pharmacy"
                        />
                        <InputError message={errors.biz_type} className="mt-1" />
                    </div>

                    <div>
                        <Label className="text-[14px] font-normal text-[#666666]" htmlFor="biz_phone">
                            Business Phone (Optional)
                        </Label>
                        <Input
                            id="biz_phone"
                            type="tel"
                            name="biz_phone"
                            value={data.biz_phone}
                            onChange={(e) => setData('biz_phone', e.target.value)}
                            autoComplete="tel"
                            className="mt-1 text-[#666666]"
                        />
                        <InputError message={errors.biz_phone} className="mt-1" />
                    </div>
                </div>
            </div>
        </section>
    );
}
