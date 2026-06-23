/**
 * filepath: resources/js/components/auth/form-stepper.tsx
 * purpose:  Visual step indicator. Completed steps are clickable (navigate back).
 * used by:  resources/js/pages/auth/register.tsx
 */

export interface StepperStep {
    label: string;
    active: boolean;
    done: boolean;
}

interface Props {
    steps: StepperStep[];
    setActiveStep: (step: StepperStep) => void;
}

export default function FormStepper({ steps, setActiveStep }: Props) {
    return (
        <div className="flex items-center justify-evenly gap-24 lg:gap-36">
            {steps.map((step, index) => (
                <div
                    key={step.label}
                    className={`flex flex-col items-center ${
                        step.active || step.done
                            ? 'text-[#0C0C0C]'
                            : 'text-[#999999]'
                    } text-[14px] font-light`}
                >
                    {/* Circle */}
                    <div
                        onClick={() => step.done && setActiveStep(step)}
                        className={`flex size-6 items-center justify-center rounded-full text-[12px] font-semibold text-white ${step.done ? 'cursor-pointer bg-[#999999]' : ''} ${step.active ? 'bg-black' : ''} ${!step.done && !step.active ? 'bg-[#999999]' : ''} `}
                    >
                        {step.done ? (
                            <svg
                                className="h-4 w-4"
                                fill="none"
                                stroke="currentColor"
                                viewBox="0 0 24 24"
                            >
                                <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    strokeWidth={2}
                                    d="M5 13l4 4L19 7"
                                />
                            </svg>
                        ) : (
                            index + 1
                        )}
                    </div>

                    {/* Label */}
                    <span className="mt-1 text-[13px] font-medium">
                        {step.label}
                    </span>
                </div>
            ))}
        </div>
    );
}
