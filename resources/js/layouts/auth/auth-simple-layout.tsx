import { Link, usePage } from '@inertiajs/react';
import { CreditCard, ShoppingCart, TrendingUp, WifiOff } from 'lucide-react';
import { useEffect } from 'react';
import { toast } from 'sonner';
import { home } from '@/routes';
import type { AuthLayoutProps } from '@/types';
import { Toaster } from '@/components/ui/sonner';

type ToastVariant = "success" | "error" | "warning" | "info";
type AppNotification = {
    title: string;
    description?: string;
    variant?: ToastVariant;
};

const FEATURES = [
    {
        icon: TrendingUp,
        title: 'Know your profit every day',
        desc: 'See exactly what you made after cost and overhead — no calculator needed',
    },
    {
        icon: CreditCard,
        title: 'Sell on credit without losing track',
        desc: 'Record who owes you, how much, and get notified when they pay',
    },
    {
        icon: ShoppingCart,
        title: 'Add stock by talking or scanning',
        desc: 'Snap an invoice photo or speak your restock list — AI fills everything in',
    },
    {
        icon: WifiOff,
        title: 'Works offline on any phone',
        desc: 'No internet? No problem. SwiftStock works anywhere, anytime',
    },
] as const;

export default function AuthSimpleLayout({
    children,
    title,
    description,
}: AuthLayoutProps) {
    const page = usePage()
    const notification = page.props.notification as AppNotification;

    useEffect(() => {
        if (notification) {
            const variant = notification.variant || "success";
            toast[variant](notification.title, {
                description: notification.description,
            });
        }
    }, [notification]);

    return (
        <div className="grid min-h-svh lg:grid-cols-2">
            {/* ── Left panel ── */}
            <div className="hidden w-full bg-black lg:flex lg:flex-col lg:justify-center">

                <div className="px-14">
                <Link
                    href={home()}
                    className="font-['Dancing_Script',cursive] text-[32px] font-medium text-white"
                    style={{ fontFamily: "'Dancing Script', cursive" }}
                >
                    Logo
                </Link>
                    </div>
                <div className="flex flex-col space-y-8 px-14 py-16">

                    <div className="space-y-4">
                        <h1 className="text-[48px] font-bold leading-tight text-white">
                            Stop guessing. Start knowing
                        </h1>
                        <p className="text-[16px] font-normal leading-relaxed text-white/80">
                            A notebook and memory can only take you so far. SwiftStock is the
                            upgrade your business has been waiting for inventory tracking, credit
                            management, and daily profit reports, built for the way African traders
                            actually work.
                        </p>
                    </div>

                    <div className="flex flex-col space-y-6">
                        {FEATURES.map(({ icon: Icon, title: t, desc }) => (
                            <div key={t} className="flex flex-row items-start space-x-4">
                                <div className="flex h-[46px] w-[49px] shrink-0 items-center justify-center rounded-[3px] bg-brand p-2">
                                    <Icon className="text-black" size={22} />
                                </div>
                                <div className="flex flex-col space-y-1">
                                    <span className="text-[18px] font-extrabold text-white">{t}</span>
                                    <span className="text-[14px] font-normal text-white/70">{desc}</span>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            {/* ── Right panel ── */}
            <div className="flex flex-col bg-white">
                {/* Logo — always at top */}
                <div className="flex items-start px-8 pt-8 md:px-14">

                </div>

                {/* Form — vertically centered in remaining space */}
                <div className="flex flex-1 flex-col items-start justify-center px-8 pb-8 md:px-14">
                    <div className="w-full">
                        <div className="mb-8 space-y-2">
                            <h2 className="text-[32px] font-medium text-[#111111]">{title}</h2>
                            {description && (
                                <p className="text-[16px] font-normal text-[#333333]">{description}</p>
                            )}
                        </div>
                        {children}
                    </div>
                </div>
            </div>
            <Toaster richColors position="top-center" />
        </div>
    );
}
