import { Head, Link, useForm } from '@inertiajs/react';
import { useState } from 'react';
import BusinessInformation from '@/components/auth/business-information';
import FormStepper from '@/components/auth/form-stepper';
import PersonalInformation from '@/components/auth/personal-information';
import SecurityInformation from '@/components/auth/security-information';
import { Button } from '@/components/ui/button';
import { Spinner } from '@/components/ui/spinner';
import { login } from '@/routes';
import { store } from '@/routes/register';

export interface RegisterForm {
    name: string;
    email: string;
    phone: string;
    biz_name: string;
    biz_type: string;
    biz_phone: string;
    password: string;
    password_confirmation: string;
}

// ── Step definitions ──────────────────────────────────────────────────────────

const STEP_LABELS = [
    'Personal details',
    'Your Business',
    'Secure your Account',
] as const;
type StepIndex = 0 | 1 | 2;

function validateStep(
    step: StepIndex,
    data: RegisterForm,
): Partial<Record<keyof RegisterForm, string>> {
    const errs: Partial<Record<keyof RegisterForm, string>> = {};

    if (step === 0) {
        if (!data.name.trim()) {
            errs.name = 'Full name is required.';
        }

        if (!data.phone.trim()) {
            errs.phone = 'Phone number is required.';
        }
    }

    if (step === 1) {
        if (!data.biz_name.trim()) {
            errs.biz_name = 'Business name is required.';
        }

        if (!data.biz_type.trim()) {
            errs.biz_type = 'Business type is required.';
        }
    }

    if (step === 2) {
        if (!data.password) {
            errs.password = 'Password is required.';
        } else if (data.password.length < 6) {
            errs.password = 'Password must be at least 6 characters.';
        }

        if (!data.password_confirmation) {
            errs.password_confirmation = 'Please confirm your password.';
        } else if (data.password !== data.password_confirmation) {
            errs.password_confirmation = 'Passwords do not match.';
        }
    }

    return errs;
}

// ── Button label per step ─────────────────────────────────────────────────────

const BUTTON_LABEL: Record<StepIndex, string> = {
    0: 'Next',
    1: 'Next',
    2: 'Create My Free Account',
};

// ── Page component ────────────────────────────────────────────────────────────

export default function Register() {
    const [step, setStep] = useState<StepIndex>(0);

    // Client-side errors accumulated before we reach the server
    const [localErrors, setLocalErrors] = useState<
        Partial<Record<keyof RegisterForm, string>>
    >({});

    const {
        data,
        setData,
        post,
        processing,
        errors: serverErrors,
        clearErrors,
    } = useForm<RegisterForm>({
        name: '',
        email: '',
        phone: '',
        biz_name: '',
        biz_type: '',
        biz_phone: '',
        password: '',
        password_confirmation: '',
    });

    const errors: Partial<Record<keyof RegisterForm, string>> = {
        ...serverErrors,
        ...localErrors,
    };

    function handleSetData(field: keyof RegisterForm, value: string): void {
        setData(field, value);
        // Clear the error for this field as the user types

        if (localErrors[field]) {
            setLocalErrors((prev) => {
                const next = { ...prev };
                delete next[field];

                return next;
            });
        }

        if (serverErrors[field]) {
            clearErrors(field);
        }
    }

    function handleNext(): void {
        const stepErrors = validateStep(step, data);

        if (Object.keys(stepErrors).length > 0) {
            setLocalErrors(stepErrors);

            return;
        }

        setLocalErrors({});

        if (step < 2) {
            setStep((s) => (s + 1) as StepIndex);
        } else {
            // Final step — submit to Fortify's register endpoint
            post(store.url(), { preserveScroll: true });
        }
    }

    const stepperSteps = STEP_LABELS.map((label, i) => ({
        label,
        active: i === step,
        done: i < step,
    }));

    function goToStep(index: number): void {
        if (index < step) {
            setStep(index as StepIndex);
        }
    }

    return (
        <>
            <Head title="Create Account" />

            <div className="flex flex-col gap-6">
                <div className="hidden md:block">
                    <FormStepper
                        steps={stepperSteps}
                        setActiveStep={(s) =>
                            goToStep(
                                STEP_LABELS.indexOf(
                                    s.label as (typeof STEP_LABELS)[number],
                                ),
                            )
                        }
                    />
                </div>

                {/* Active step panel */}
                {step === 0 && (
                    <PersonalInformation
                        data={data}
                        setData={handleSetData}
                        errors={errors}
                    />
                )}
                {step === 1 && (
                    <BusinessInformation
                        data={data}
                        setData={handleSetData}
                        errors={errors}
                    />
                )}
                {step === 2 && (
                    <SecurityInformation
                        data={data}
                        setData={handleSetData}
                        errors={errors}
                    />
                )}

                {/* Single action button */}
                <Button
                    type="button"
                    onClick={handleNext}
                    disabled={processing}
                    style={{
                        background: '#FFE01B',
                        color: '#0C0C0C',
                        fontWeight: 600,
                    }}
                    className="h-[47px] w-full cursor-pointer bg-[#FFE01B] hover:border-1 hover:border-t-[1.5px] hover:border-r-[1.5px] hover:border-b-[4px] hover:border-l-[1.5px] hover:border-[#CCB315] hover:opacity-90 disabled:opacity-50"
                >
                    {processing && <Spinner />}
                    {BUTTON_LABEL[step]}
                </Button>

                <p className="text-center text-[16px] text-[#666666]">
                    Already have an account?{' '}
                    <Link
                        href={login()}
                        className="font-medium text-[#111111] underline"
                    >
                        Login
                    </Link>
                </p>
            </div>
        </>
    );
}

Register.layout = {
    title: "Your shop. Your numbers. Let's get started.",
    description:
        'Set up your SwiftStock account in under 2 minutes. Free forever — no card needed.',
};
