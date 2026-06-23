import { Head, Link } from '@inertiajs/react';
import { Button } from '@/components/ui/button';
import { dashboard, login } from '@/routes';

const candlelightBtn: React.CSSProperties = {
    background: '#FFE01B',
    borderWidth: '1.5px 1.5px 4px 1.5px',
    borderStyle: 'solid',
    borderColor: '#CCB315',
    padding: '10px 24px',
    color: '#0C0C0C',
    fontWeight: 600,
};

export default function ResetSuccess() {
    return (
        <>
            <Head title="Password updated" />

            <div className="flex flex-col gap-6">
                <p className="text-[16px] text-[#333333]">
                    Your password has been updated. Everything in your account is exactly as you left it.
                </p>

                <Link href={dashboard()}>
                    <Button
                        type="button"
                        style={candlelightBtn}
                        className="w-full h-[47px] hover:opacity-90"
                    >
                        Go to My Dashboard
                    </Button>
                </Link>
            </div>

            <div className="mt-4 text-center">
                <Link href={login()} className="text-[16px] text-[#888888] hover:text-[#333333]">
                    Back to Login
                </Link>
            </div>
        </>
    );
}

ResetSuccess.layout = {
    title: "You're back in.",
    description: '',
};
