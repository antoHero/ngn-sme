import { Link, usePage } from '@inertiajs/react';
import { useEffect, useState } from 'react';
import { toast } from 'sonner';
import {
    BarChart2,
    Bell,
    BookDashed,
    Coins,
    Flag,
    Home,
    MoreHorizontal,
    SearchIcon,
    User,
} from 'lucide-react';
import SyncBadge from '@/shared/components/SyncBadge';
import ToastBar from '@/shared/components/Toast';
import { useIsMobile } from '@/shared/hooks/useIsMobile';
import { useToast } from '@/shared/hooks/useToast';
import type { SharedData } from '@/types';
import {
    InputGroup,
    InputGroupAddon,
    InputGroupInput,
} from '@/components/ui/input-group';
import { Kbd, KbdGroup } from '@/components/ui/kbd';
import { Button } from '@/components/ui/button';
import { UserAvatar } from '@/components/user-avatar';
import { BusinessBranch } from '@/components/business-branch';
import { MainSidebar } from '@/components/navbar-group';

export interface SidebarSubItem {
    label: string;
    path: string;
    items?: SidebarSubItem[];
    icon?: string;
}


interface NavItem {
    key: string;
    icon?: React.ReactNode;
    label: string;
    href?: string;
    feature?: string; // billing gate key
    managerOnly?: boolean;
    items?: SidebarSubItem[];
    type?: 'link' | 'collapse' ,
    plan?: string;
}

const PRIMARY_NAV: NavItem[] = [
    { key: 'dashboard', label: 'Home', href: '/dashboard', icon: <Home /> },
    {
        key: 'inventory',
        label: 'Stock',
        href: '/inventory',
        icon: <BookDashed />,
    },
    { key: 'pos', label: 'Sell', href: '/pos', icon: <Coins /> },
    { key: 'reports', label: 'Reports', href: '/reports', icon: <BarChart2 /> },
    { key: 'more', label: 'More', href: '#', icon: <MoreHorizontal /> },
];

const SECONDARY_NAV: NavItem[] = [
    {
        key: 'customers',
        label: 'Customers',
        href: '/customers',
        feature: 'customer_records',
    },
    {
        key: 'suppliers',
        label: 'Suppliers',
        href: '/suppliers',
        feature: 'supplier_management',
    },
    {
        key: 'staff',
        label: 'Staff',
        href: '/staff',
        feature: 'multiple_staff',
    },
    {
        key: 'branches',
        label: 'Branches',
        href: '/branches',
        feature: 'multi_branch',
    },
    { key: 'plans', label: 'Plans', href: '/plans' },
    { key: 'support', label: 'Support', href: '/support' },
    { key: 'activity', label: 'Activity', href: '/activity' },
    {
        key: 'api',
        label: 'API',
        href: '/api-access',
        feature: 'api_access',
    },
    { key: 'profile', label: 'Profile', href: '/profile' },
    { key: 'settings', label: 'Settings', href: '/settings' },
];

// const ALL_SIDEBAR: NavItem[] = [
//     { key: 'dashboard', label: 'Home', href: '/dashboard' },
//     { key: 'inventory', label: 'Inventory', href: '/inventory' },
//     { key: 'pos', label: 'POS / Sell', href: '/pos' },
//     {
//         key: 'customers',
//         label: 'Customers',
//         href: '/customers',
//         feature: 'customer_records',
//     },
//     {
//         key: 'suppliers',
//         label: 'Suppliers',
//         href: '/suppliers',
//         feature: 'supplier_management',
//     },
//     {
//         key: 'staff',
//         label: 'Staff',
//         href: '/staff',
//         feature: 'multiple_staff',
//     },
//     {
//         key: 'branches',
//         label: 'Branches',
//         href: '/branches',
//         feature: 'multi_branch',
//     },
//     { key: 'reports', label: 'Reports', href: '/reports' },
//     { key: 'support', label: 'Support', href: '/support' },
//     {
//         key: 'api',
//         label: 'API Access',
//         href: '/api-access',
//         feature: 'api_access',
//     },
//     { key: 'activity', label: 'Activity', href: '/activity' },
// ];

interface Props {
    children: React.ReactNode;
}

export default function SwiftStockLayout({ children }: Props) {
    const { auth, subscription, plans, notification } =
        usePage<SharedData>().props;
    const user = auth.user;
    const plan = plans?.[subscription?.plan ?? 'free'];
    const features: Record<string, boolean> = subscription?.features ?? {};
    const isMobile = useIsMobile();
    const { toast: localToast, showToast } = useToast();
    const [moreOpen, setMoreOpen] = useState(false);

    // Fire Sonner toast whenever the server flashes a notification
    useEffect(() => {
        if (!notification) {
            return;
        }

        const fn = toast[notification.variant] ?? toast.info;
        fn(notification.title, { description: notification.description });
    }, [notification]);

    // Current route key derived from URL
    const currentPath =
        typeof window !== 'undefined' ? window.location.pathname : '';

    function isActive(key: string): boolean {
        if (key === 'dashboard') {
            return currentPath === '/dashboard' || currentPath === '/';
        }

        return currentPath.startsWith('/' + key);
    }

    function isLocked(item: NavItem): boolean {
        if (!item.feature) {
            return false;
        }

        return features[item.feature] === false;
    }

    return (
        <div className="flex h-screen overflow-hidden bg-slate-50 font-sans">
            {/* ── Desktop sidebar ── */}
            {!isMobile && (
                <aside className="flex h-full w-60 flex-shrink-0 flex-col border-r border-slate-200 bg-white">
                    {/* Logo */}
                    <div className="border-b border-slate-100 px-5 py-5">
                        <div className="text-lg font-black tracking-tight text-slate-800">
                            Retaile
                        </div>
                        <div className="mt-0.5 truncate text-xs text-slate-400">
                            {user?.business?.name ?? 'Loading…'}
                        </div>
                    </div>

                    {/* Nav */}
                    <nav className="flex-1 space-y-2 overflow-y-auto px-2 py-3">
                        {/* {ALL_SIDEBAR.map((item) => (
                            <Link
                                key={item.key}
                                href={isLocked(item) ? '#' : item.href}
                                onClick={(e) => handleNav(e, item)}
                                className={`flex w-full items-center gap-3 rounded-sm px-3 py-2.5 text-left text-sm font-semibold transition-all ${
                                    isActive(item.key)
                                        ? 'bg-emerald-50 font-bold text-emerald-700'
                                        : isLocked(item)
                                          ? 'cursor-not-allowed text-slate-300'
                                          : 'text-slate-500 hover:bg-slate-50 hover:text-slate-800'
                                }`}
                            >
                                <span className="flex-1">{item.label}</span>
                                {isLocked(item) && (
                                    <span className="rounded-full bg-black px-2 py-1 text-xs text-white">
                                        upgrade
                                    </span>
                                )}
                            </Link>
                        ))} */}

                        <MainSidebar />
                    </nav>

                    {/* Plan upgrade card */}
                    <div className="px-3 pb-3">
                        <Link
                            href="/plans"
                            className={`w-full bg-gradient-to-r ${plan?.gradient ?? 'from-emerald-400 to-teal-500'} flex items-center justify-between rounded-sm px-3 py-2.5 text-xs font-bold text-white transition-opacity hover:opacity-90`}
                        >
                            <span>{plan?.name ?? 'Free'} Plan</span>
                            <span>
                                {subscription?.plan === 'pro'
                                    ? 'Manage →'
                                    : 'Upgrade →'}
                            </span>
                        </Link>
                    </div>

                    {/* User footer */}
                    <div className="flex items-center gap-3 border-t border-slate-100 px-4 py-3">
                        <div className="flex h-8 w-8 items-center justify-center rounded-full bg-emerald-100 text-sm">
                            {user?.avatar ?? (
                                <User className="text-[#666666]" />
                            )}
                        </div>
                        <div className="min-w-0 flex-1">
                            <div className="truncate text-xs font-bold text-slate-800">
                                {user?.name}
                            </div>
                            <div className="text-xs text-slate-400 capitalize">
                                {user?.role}
                            </div>
                        </div>
                        <SyncBadge />
                    </div>
                </aside>
            )}

            {/* ── Main content ── */}
            <main className="flex min-h-0 flex-1 flex-col overflow-hidden">
                {/* Mobile top bar */}
                {isMobile && (
                    <div className="flex flex-shrink-0 items-center justify-between border-b border-slate-100 bg-white px-4 py-3">
                        <div>
                            <div className="text-base font-black text-slate-800">
                                Retaile
                            </div>
                            <div className="max-w-[200px] truncate text-xs text-slate-400">
                                {user?.business?.name}
                            </div>
                        </div>
                        <SyncBadge />
                    </div>
                )}

                <div className="flex-1 overflow-y-auto pb-20 md:pb-0">
                    <div className="sticky z-10 flex items-center justify-between border-1 border-l-0 border-[#E6EAED] bg-white px-[24px] py-[13px] text-black md:h-[65px]">
                        <div className="flex w-full bg-white max-w-xs flex-col gap-6">
                            <InputGroup className='bg-white'>
                                <InputGroupInput className='bg-white' placeholder="Search..." />
                                <InputGroupAddon>
                                    <SearchIcon />
                                </InputGroupAddon>
                                <InputGroupAddon align="inline-end">
                                    <KbdGroup>
                                        <Kbd className='bg-[#E6EAED] p-[4px] text-xs text-[#092C4C] font-medium'>Ctrl K</Kbd>
                                    </KbdGroup>
                                </InputGroupAddon>
                            </InputGroup>
                        </div>
                        <div className="flex gap-2">
                            <BusinessBranch />
                            <Button variant="ghost" size="icon" className="cursor-pointer bg-[#F7F7F7] hover:bg-[#F7F7F7] text-[#646B72] hover:text-[#646B72] hover:rounded-[8px]">
                                <Flag />
                            </Button>
                            <Button variant="ghost" size="icon" className="cursor-pointer bg-[#F7F7F7] hover:bg-[#F7F7F7] text-[#646B72] hover:text-[#646B72] hover:rounded-[8px]">
                                <Bell />
                            </Button>
                            <UserAvatar />
                        </div>
                    </div>
                    {children}
                </div>
            </main>

            {/* ── Mobile bottom nav ── */}
            {isMobile && (
                <>
                    <nav className="safe-area-pb fixed right-0 bottom-0 left-0 z-40 border-t border-slate-200 bg-white">
                        <div className="flex">
                            {PRIMARY_NAV.map((item) => (
                                <Link
                                    key={item.key}
                                    href={item.href}
                                    className={`relative flex flex-1 flex-col items-center justify-center gap-0.5 py-2 transition-all ${
                                        isActive(item.key)
                                            ? 'text-emerald-600'
                                            : 'text-slate-400'
                                    }`}
                                >
                                    <span className="text-xl leading-none">
                                        {item.icon}
                                    </span>

                                    <span className="text-[10px] font-bold">
                                        {item.label}
                                    </span>
                                    {isActive(item.key) && (
                                        <span className="absolute top-0 left-1/2 h-0.5 w-6 -translate-x-1/2 rounded-full bg-emerald-500" />
                                    )}
                                </Link>
                            ))}
                        </div>
                    </nav>

                    {/* More sheet */}
                    {moreOpen && (
                        <div
                            className="fixed inset-0 z-50 bg-black/40"
                            onClick={() => setMoreOpen(false)}
                        >
                            <div
                                className="safe-area-pb absolute right-0 bottom-0 left-0 rounded-t-xl bg-white p-4"
                                onClick={(e) => e.stopPropagation()}
                            >
                                <div className="mx-auto mb-4 h-1 w-10 rounded-full bg-slate-200" />
                                <div className="grid grid-cols-4 gap-2">
                                    {SECONDARY_NAV.map((item) => {
                                        const locked = isLocked(item);

                                        return (
                                            <Link
                                                key={item.key}
                                                href={locked ? '#' : item.href}
                                                onClick={(e) => {
                                                    if (locked) {
                                                        e.preventDefault();
                                                        showToast(
                                                            `🔒 Requires higher plan`,
                                                            'warn',
                                                        );
                                                    } else {
                                                        setMoreOpen(false);
                                                    }
                                                }}
                                                className={`flex flex-col items-center justify-center gap-1.5 rounded-sm px-2 py-4 text-center transition-all ${
                                                    isActive(item.key)
                                                        ? 'bg-emerald-50 ring-2 ring-emerald-400'
                                                        : locked
                                                          ? 'bg-slate-50 opacity-40'
                                                          : 'bg-slate-50 hover:bg-slate-100'
                                                }`}
                                            >
                                                <span className="text-[10px] font-bold text-slate-600">
                                                    {item.label}
                                                </span>
                                            </Link>
                                        );
                                    })}
                                </div>
                            </div>
                        </div>
                    )}
                </>
            )}

            {/* Legacy local toasts (feature-lock warnings, offline feedback) */}
            <ToastBar toast={localToast} />

            {/* Sonner <Toaster> is mounted once in app.tsx — do not add another here */}
        </div>
    );
}
