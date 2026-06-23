import { create } from 'zustand'
import { devtools } from 'zustand/middleware'
import PersonalInformation from '@/components/auth/personal-information';
import BusinessInformation from '@/components/auth/business-information';
import SecurityInformation from '@/components/auth/security-information';

export interface Step {
    label: string;
    active: boolean;
    done: boolean;
    component: React.ReactNode;
}

const initialState = {
    formData: {
        name
    },
    steps: [
        {
            label: "Personal Details",
            active: false,
            done: false,
            component: PersonalInformation,
        },
        {
            label: "Your Business",
            active: false,
            done: false,
            component: BusinessInformation,
        },
        {
            label: "Secure Your Account",
            active: false,
            done: false,
            component: SecurityInformation,
        },
    ]
};

const useRegisterBusinessStore = create(
    devtools((set) => ({
        ...initialState,
        setActiveStep: (step: Step) => set((state: any) => ({
            steps: state.steps.map((s: Step) => ({
                ...s,
                active: s.label === step.label
            }))
        })),
        setAsDone: (step: Step) => set((state: any) => ({
            steps: state.steps.map((s: Step) => ({
                ...s,
                done: s.label === step.label ? true : s.done
            }))
        })),
        setFormData: (key: string, value: string) => set((state: any) => ({
            formData: {
                ...state.formData,
                [key]: value
            }
        })),
        resetStore: () => set(() => ({ ...initialState }))
    }))
);

export default useRegisterBusinessStore;
