import { Head, Link, usePage } from '@inertiajs/react';
import {
    ArrowDownRight,
    ArrowUpLeft,
    Box,
    Calendar,
    ChevronDown,
    Gift,
    Info,
    ShoppingCart,
    TriangleAlert,
    UserCheck,
    Users,
} from 'lucide-react';
import { useState } from 'react';
import { greetWord } from '@/lib/utils';
import type { SharedData } from '@/types';
import RetaileInsights from '@/components/retaile-insights';
import MainStatsGrid from '@/components/main-stats-grid';
import RetaileBarchart from '@/components/bar-chart';
import { Button } from '@/components/ui/button';
import {
    DropdownMenuContent,
    DropdownMenu,
    DropdownMenuTrigger,
    DropdownMenuGroup,
    DropdownMenuItem,
} from '@/components/ui/dropdown-menu';

// interface Props {
//     todayRevenue: number;
//     todayProfit: number;
//     todayTxCount: number;
//     totalRevenue: number;
//     totalProfit: number;
//     totalTxCount: number;
//     inventoryCount: number;
//     lowStockItems: Product[];
//     recentSales: Sale[];
// }

export default function Dashboard() {
    const { auth, subscription, plans } = usePage<SharedData>().props;
    const user = auth.user;
    const planKey = subscription?.plan ?? 'free';
    const plan = plans[planKey];
    const [showBanner, setShowBanner] = useState(true);
    const year = new Date();

    return (
        <>
            <Head title="Dashboard" />
            <div className="h-full overflow-x-hidden overflow-y-auto">
                {/* Desktop greeting */}
                <div className="hidden px-8 pt-8 pb-4 md:block">
                    <div className="flex items-center justify-between">
                        <h1 className="text-2xl font-black tracking-tight text-slate-800">
                            {greetWord()},{' '}
                            {(user?.name ?? 'Trader').split(' ')[0]} 👋
                        </h1>
                        <div>side</div>
                    </div>

                    <p className="mt-1 text-sm text-slate-400">
                        {user?.business?.name} ·{' '}
                        <span
                            className="font-semibold"
                            style={{ color: plan?.accent }}
                        >
                            {plan?.name} Plan
                        </span>
                    </p>
                </div>
                {/* Mobile greeting */}
                <div className="px-4 pt-5 pb-2 md:hidden">
                    <h1 className="text-xl font-black text-slate-800">
                        {greetWord()}, {(user?.name ?? 'Trader').split(' ')[0]}{' '}
                        👋
                    </h1>
                </div>

                {showBanner && (
                    <RetaileInsights setShowBanner={setShowBanner} />
                )}

                {/* Stats grid */}
                <MainStatsGrid />

                <div className="grid grid-cols-1 gap-3 px-4 py-4 md:grid-cols-3 md:px-8 md:pt-0 md:pb-5">
                    <div className="space-y-4 rounded-md bg-white p-[20px]">
                        <div className="flex items-start justify-between gap-2 text-[#212B36]">
                            <div className="space-y-2">
                                <div className="font-regular text-[14px] leading-tight tracking-wide capitalize">
                                    $8,458,798
                                </div>
                                <div className="flex items-center gap-4">
                                    <span className="font-regular text-[14px] text-[#7A8086]">
                                        Profit
                                    </span>
                                </div>
                            </div>
                            <div className="rounded-md bg-[#E9F8FB] p-[10px]">
                                <Gift className="size-8 text-[#06AED4]" />
                            </div>
                        </div>

                        <div className="space-y-2">
                            <div className="flex items-center justify-between border-t border-[#E6EAED] py-2">
                                <div>
                                    <span className="text-[13px] font-bold text-[#3EB780]">
                                        +35%
                                    </span>
                                    <span className="font-regular text-[14px] text-[#646B72]">
                                        {' '}
                                        vs Last Month
                                    </span>
                                </div>
                                <Link
                                    href="#"
                                    className="text-[13px] font-medium text-[#212B36] underline"
                                >
                                    View All
                                </Link>
                            </div>
                        </div>
                    </div>
                    <div className="space-y-4 rounded-md bg-white p-[20px]">
                        <div className="flex items-start justify-between gap-2 text-[#212B36]">
                            <div className="space-y-2">
                                <div className="font-regular text-[14px] leading-tight tracking-wide capitalize">
                                    $8,458,798
                                </div>
                                <div className="flex items-center gap-4">
                                    <span className="font-regular text-[14px] text-[#7A8086]">
                                        Profit
                                    </span>
                                </div>
                            </div>
                            <div className="rounded-md bg-[#E9F8FB] p-[10px]">
                                <Gift className="size-8 text-[#06AED4]" />
                            </div>
                        </div>

                        <div className="space-y-2">
                            <div className="flex items-center justify-between border-t border-[#E6EAED] py-2">
                                <div>
                                    <span className="text-[13px] font-bold text-[#3EB780]">
                                        +35%
                                    </span>
                                    <span className="font-regular text-[14px] text-[#646B72]">
                                        {' '}
                                        vs Last Month
                                    </span>
                                </div>
                                <Link
                                    href="#"
                                    className="text-[13px] font-medium text-[#212B36] underline"
                                >
                                    View All
                                </Link>
                            </div>
                        </div>
                    </div>
                    <div className="space-y-4 rounded-md bg-white p-[20px]">
                        <div className="flex items-start justify-between gap-2 text-[#212B36]">
                            <div className="space-y-2">
                                <div className="font-regular text-[14px] leading-tight tracking-wide capitalize">
                                    $8,458,798
                                </div>
                                <div className="flex items-center gap-4">
                                    <span className="font-regular text-[14px] text-[#7A8086]">
                                        Profit
                                    </span>
                                </div>
                            </div>
                            <div className="rounded-md bg-[#E9F8FB] p-[10px]">
                                <Gift className="size-8 text-[#06AED4]" />
                            </div>
                        </div>

                        <div className="space-y-2">
                            <div className="flex items-center justify-between border-t border-[#E6EAED] py-2">
                                <div>
                                    <span className="text-[13px] font-bold text-[#3EB780]">
                                        +35%
                                    </span>
                                    <span className="font-regular text-[14px] text-[#646B72]">
                                        {' '}
                                        vs Last Month
                                    </span>
                                </div>
                                <Link
                                    href="#"
                                    className="text-[13px] font-medium text-[#212B36] underline"
                                >
                                    View All
                                </Link>
                            </div>
                        </div>
                    </div>
                </div>
                <div className="grid grid-cols-1 gap-3 px-4 py-4 md:grid-cols-3 md:px-8 md:pt-0 md:pb-5">
                    <div className="col-span-2 rounded-tl-[8px] rounded-tr-[8px] border-1 border-[#E6EAED] bg-white">
                        <div className="flex items-center justify-between border-b border-[#E6EAED] px-[20px] py-[15px]">
                            <div className="flex gap-2">
                                <div className="rounded-[8px] bg-[#FFF6EE] p-[8px]">
                                    <ShoppingCart className="h-[14px] w-[14px] text-[#FE9F43]" />
                                </div>
                                <span className="text-[18px] font-bold text-[#212B36]">
                                    Sales & Purchase
                                </span>
                            </div>
                            <div className="flex bg-[#F9FAFB] text-[12px] font-medium text-[#212B36]">
                                <div className="cursor-pointer border-r-1 border-r-[#E6EAED] px-[12px] py-[6px]">
                                    1D
                                </div>
                                <div className="cursor-pointer border-r-1 border-[#E6EAED] px-[12px] py-[6px]">
                                    1W
                                </div>
                                <div className="cursor-pointer border-r-1 border-[#E6EAED] px-[12px] py-[6px]">
                                    1M
                                </div>
                                <div className="cursor-pointer border-r-1 border-[#E6EAED] px-[12px] py-[6px]">
                                    3M
                                </div>
                                <div className="cursor-pointer border-r-1 border-[#E6EAED] px-[12px] py-[6px]">
                                    6M
                                </div>
                                <div className="cursor-pointer rounded-tr-[8px] rounded-br-[8px] border-[#E6EAED] bg-[#E04F16] px-[12px] py-[6px] text-white">
                                    1Y
                                </div>
                            </div>
                        </div>
                        <RetaileBarchart />
                    </div>
                    <div className="rounded-tl-[8px] rounded-tr-[8px] border-1 border-[#E6EAED] bg-white">
                        <div className="flex items-center border-b border-[#E6EAED] px-[20px] py-[15px]">
                            <div className="flex gap-2">
                                <div className="rounded-[8px] bg-[#E7F0FF] p-[8px]">
                                    <Info className="h-[14px] w-[14px] text-[#155EEF]" />
                                </div>
                                <span className="text-[18px] font-bold text-[#212B36]">
                                    Overall Information
                                </span>
                            </div>
                        </div>
                        <div className="border-[#E6EAED grid grid-cols-1 gap-4 border-b border-[#E6EAED] px-[20px] py-[15px] md:grid-cols-3">
                            <div className="flex flex-col items-center gap-[16px] rounded-md border-1 border-[#E6EAED] p-[16px]">
                                <UserCheck className="h-[14px] w-auto text-[#155EEF]" />
                                <span className="font-regular text-[14px] text-[#646B72]">
                                    Suppliers
                                </span>
                                <span className="text-base font-bold text-[#212B36]">
                                    2
                                </span>
                            </div>
                            <div className="flex flex-col items-center gap-[16px] rounded-md border-1 border-[#E6EAED] p-[16px]">
                                <Users className="h-[14px] w-auto text-[#E04F16]" />
                                <span className="font-regular text-[14px] text-[#646B72]">
                                    Customers
                                </span>
                                <span className="text-base font-bold text-[#212B36]">
                                    4899
                                </span>
                            </div>
                            <div className="flex flex-col items-center gap-[16px] rounded-md border-1 border-[#E6EAED] p-[16px]">
                                <ShoppingCart className="h-[14px] w-auto text-[#0E9384]" />
                                <span className="font-regular text-[14px] text-[#646B72]">
                                    Purchase
                                </span>
                                <span className="text-base font-bold text-[#212B36]">
                                    58738
                                </span>
                            </div>
                        </div>

                        <div className="px-[20px] py-[15px]">
                            <div className="flex items-center justify-between">
                                <span className="text-base font-bold text-[#212B36]">
                                    Customers Overview
                                </span>
                                <DropdownMenu>
                                    <DropdownMenuTrigger asChild>
                                        <Button
                                            variant="ghost"
                                            className="flex cursor-pointer gap-[4px] rounded-[8px] border border-[#E6EAED] p-[4px] py-[8px] ring-0 hover:bg-white"
                                        >
                                            <Calendar className="font-semibold text-[#212B36]" />
                                            <span className="text-md font-semibold text-[#212B36]">
                                                Today
                                            </span>
                                            <ChevronDown className="font-semibold text-[#212B36] hover:text-[#212B36]" />
                                        </Button>
                                    </DropdownMenuTrigger>
                                    <DropdownMenuContent className="w-16 border-0 bg-white text-[#646B72]">
                                        <DropdownMenuGroup>
                                            <DropdownMenuItem>
                                                7d
                                            </DropdownMenuItem>
                                        </DropdownMenuGroup>
                                    </DropdownMenuContent>
                                </DropdownMenu>
                            </div>
                            <div className="grid grid-cols-2 gap-2">
                                <div className="mt-4 flex flex-col items-center gap-[16px] border-r border-[#E6EAED]">
                                    <span className="text-[20px] font-bold text-[#212B36]">
                                        5.5k
                                    </span>
                                    <span className="font-regular text-[14px] text-[#E04F16]">
                                        First Time
                                    </span>
                                    <span className="flex items-center gap-[4px] rounded-[5px] bg-[#3EB780] p-[4px] text-[10px] font-bold text-white">
                                        <ArrowUpLeft className="size-2" />{' '}
                                        <span>25%</span>
                                    </span>
                                </div>
                                <div className="mt-4 flex flex-col items-center gap-[16px]">
                                    <span className="text-[20px] font-bold text-[#212B36]">
                                        3.5k
                                    </span>
                                    <span className="font-regular text-[14px] text-[#0E9384]">
                                        Return
                                    </span>
                                    <span className="flex items-center gap-[4px] rounded-[5px] bg-[#3EB780] p-[4px] text-[10px] font-bold text-white">
                                        <ArrowUpLeft className="size-2" />
                                        <span>21%</span>
                                    </span>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="grid grid-cols-1 gap-4 px-4 py-4 md:grid-cols-3 md:px-8 md:pt-0 md:pb-5">
                    <div className="flex flex-col rounded-[8px] border-1 border-[#E6EAED]">
                        <div className="flex items-center border-b border-[#E6EAED] px-[20px] py-[15px]">
                            <div className="flex items-center justify-between gap-2">
                                <div className="flex gap-2">
                                    <div className="rounded-[8px] bg-[#FFECF4] p-[8px]">
                                        <Box className="h-[14px] w-[14px] text-[#DD2590]" />
                                    </div>
                                    <span className="text-base font-bold text-[#212B36]">
                                        Top Selling Products
                                    </span>
                                </div>
                                <div>
                                    <DropdownMenu>
                                        <DropdownMenuTrigger asChild>
                                            <Button
                                                variant="ghost"
                                                className="flex cursor-pointer gap-[4px] rounded-[8px] border border-[#E6EAED] p-[4px] py-[8px] ring-0 hover:bg-white"
                                            >
                                                <Calendar className="font-semibold text-[#212B36]" />
                                                <span className="text-md font-semibold text-[#212B36]">
                                                    Today
                                                </span>
                                                <ChevronDown className="font-semibold text-[#212B36] hover:text-[#212B36]" />
                                            </Button>
                                        </DropdownMenuTrigger>
                                        <DropdownMenuContent className="w-16 border-0 bg-white text-[#646B72]">
                                            <DropdownMenuGroup>
                                                <DropdownMenuItem>
                                                    7d
                                                </DropdownMenuItem>
                                            </DropdownMenuGroup>
                                        </DropdownMenuContent>
                                    </DropdownMenu>
                                </div>
                            </div>
                        </div>
                        <div className="flex items-center justify-between border-b border-[#E6EAED] p-[20px]">
                            <div className="flex items-center gap-2">
                                <img
                                    src="https://images.unsplash.com/photo-1674620213535-9b2a2553ef40?q=80&w=1664&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D"
                                    className="h-[48px] w-[48px] rounded-[10px]"
                                />

                                <div>
                                    <div className="text-[14px] leading-tight font-bold tracking-wide text-[#212B36] capitalize">
                                        Indomie
                                    </div>
                                    <div className="font-regular flex items-center gap-2 text-[13px] text-[#646B72]">
                                        <span>$27,100</span>
                                        <div className="h-[4px] w-[4px] rounded-[10px] bg-[#E04F16]"></div>
                                        <span>247+ Sales</span>
                                    </div>
                                </div>
                            </div>
                            <span className="flex items-center gap-[4px] rounded-[5px] border-1 border-[#3EB780] p-[4px] text-[10px] font-bold text-[#3EB780]">
                                <ArrowUpLeft className="size-2" />{' '}
                                <span>25%</span>
                            </span>
                        </div>
                        <div className="flex items-center justify-between border-b border-[#E6EAED] p-[20px]">
                            <div className="flex items-center gap-2">
                                <img
                                    src="https://images.unsplash.com/photo-1674620213535-9b2a2553ef40?q=80&w=1664&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D"
                                    className="h-[48px] w-[48px] rounded-[10px]"
                                />

                                <div>
                                    <div className="text-[14px] leading-tight font-bold tracking-wide text-[#212B36] capitalize">
                                        Indomie
                                    </div>
                                    <div className="font-regular flex items-center gap-2 text-[13px] text-[#646B72]">
                                        <span>$27,100</span>
                                        <div className="h-[4px] w-[4px] rounded-[10px] bg-[#E04F16]"></div>
                                        <span>247+ Sales</span>
                                    </div>
                                </div>
                            </div>
                            <span className="flex items-center gap-[4px] rounded-[5px] border-1 border-[#3EB780] p-[4px] text-[10px] font-bold text-[#3EB780]">
                                <ArrowUpLeft className="size-2" />{' '}
                                <span>25%</span>
                            </span>
                        </div>
                        <div className="flex items-center justify-between border-b border-[#E6EAED] p-[20px]">
                            <div className="flex items-center gap-2">
                                <img
                                    src="https://images.unsplash.com/photo-1674620213535-9b2a2553ef40?q=80&w=1664&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D"
                                    className="h-[48px] w-[48px] rounded-[10px]"
                                />

                                <div>
                                    <div className="text-[14px] leading-tight font-bold tracking-wide text-[#212B36] capitalize">
                                        Indomie
                                    </div>
                                    <div className="font-regular flex items-center gap-2 text-[13px] text-[#646B72]">
                                        <span>$27,100</span>
                                        <div className="h-[4px] w-[4px] rounded-[10px] bg-[#E04F16]"></div>
                                        <span>247+ Sales</span>
                                    </div>
                                </div>
                            </div>
                            <span className="flex items-center gap-[4px] rounded-[5px] border-1 border-[#E70D0D] p-[4px] text-[10px] font-bold text-[#E70D0D]">
                                <ArrowDownRight className="size-2" />{' '}
                                <span>25%</span>
                            </span>
                        </div>
                        <div className="flex items-center justify-between p-[20px]">
                            <div className="flex items-center gap-2">
                                <img
                                    src="https://images.unsplash.com/photo-1674620213535-9b2a2553ef40?q=80&w=1664&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D"
                                    className="h-[48px] w-[48px] rounded-[10px]"
                                />

                                <div>
                                    <div className="text-[14px] leading-tight font-bold tracking-wide text-[#212B36] capitalize">
                                        Indomie
                                    </div>
                                    <div className="font-regular flex items-center gap-2 text-[13px] text-[#646B72]">
                                        <span>$27,100</span>
                                        <div className="h-[4px] w-[4px] rounded-[10px] bg-[#E04F16]"></div>
                                        <span>247+ Sales</span>
                                    </div>
                                </div>
                            </div>
                            <span className="flex items-center gap-[4px] rounded-[5px] border-1 border-[#3EB780] p-[4px] text-[10px] font-bold text-[#3EB780]">
                                <ArrowUpLeft className="size-2" />{' '}
                                <span>25%</span>
                            </span>
                        </div>
                    </div>
                    <div className="flex flex-col rounded-[8px] border-1 border-[#E6EAED]">
                        <div className="flex items-center border-b border-[#E6EAED] px-[20px] py-[15px]">
                            <div className="flex items-center justify-between gap-2">
                                <div className="flex gap-2">
                                    <div className="rounded-[8px] bg-[#FFEDE9] p-[8px]">
                                        <TriangleAlert className="h-[14px] w-[14px] text-[#FF0000]" />
                                    </div>
                                    <span className="text-base font-bold text-[#212B36]">
                                        Low Stock Products
                                    </span>
                                </div>
                                <div>
                                    <DropdownMenu>
                                        <DropdownMenuTrigger asChild>
                                            <Button
                                                variant="ghost"
                                                className="flex cursor-pointer gap-[4px] rounded-[8px] border border-[#E6EAED] p-[4px] py-[8px] ring-0 hover:bg-white"
                                            >
                                                <Calendar className="font-semibold text-[#212B36]" />
                                                <span className="text-md font-semibold text-[#212B36]">
                                                    Today
                                                </span>
                                                <ChevronDown className="font-semibold text-[#212B36] hover:text-[#212B36]" />
                                            </Button>
                                        </DropdownMenuTrigger>
                                        <DropdownMenuContent className="w-16 border-0 bg-white text-[#646B72]">
                                            <DropdownMenuGroup>
                                                <DropdownMenuItem>
                                                    7d
                                                </DropdownMenuItem>
                                            </DropdownMenuGroup>
                                        </DropdownMenuContent>
                                    </DropdownMenu>
                                </div>
                            </div>
                        </div>
                        <div className="flex items-center justify-between border-b border-[#E6EAED] p-[20px]">
                            <div className="flex items-center gap-2">
                                <img
                                    src="https://images.unsplash.com/photo-1674620213535-9b2a2553ef40?q=80&w=1664&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D"
                                    className="h-[48px] w-[48px] rounded-[10px]"
                                />

                                <div>
                                    <div className="text-[14px] leading-tight font-bold tracking-wide text-[#212B36] capitalize">
                                        Indomie
                                    </div>
                                    <div className="font-regular flex items-center gap-2 text-[13px] text-[#646B72]">
                                        <span>ID : #940004</span>
                                    </div>
                                </div>
                            </div>
                            <span className="items-right font-regular flex flex-col gap-[1px] text-right text-[13px]">
                                <span className="text-[#646B72]">In Stock</span>
                                <span className="text-[#E04F16]">25</span>
                            </span>
                        </div>
                        <div className="flex items-center justify-between border-b border-[#E6EAED] p-[20px]">
                            <div className="flex items-center gap-2">
                                <img
                                    src="https://images.unsplash.com/photo-1674620213535-9b2a2553ef40?q=80&w=1664&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D"
                                    className="h-[48px] w-[48px] rounded-[10px]"
                                />

                                <div>
                                    <div className="text-[14px] leading-tight font-bold tracking-wide text-[#212B36] capitalize">
                                        Indomie
                                    </div>
                                    <div className="font-regular flex items-center gap-2 text-[13px] text-[#646B72]">
                                        <span>ID : #940004</span>
                                    </div>
                                </div>
                            </div>
                            <span className="items-right font-regular flex flex-col gap-[1px] text-right text-[13px]">
                                <span className="text-[#646B72]">In Stock</span>
                                <span className="text-[#E04F16]">08</span>
                            </span>
                        </div>
                        <div className="flex items-center justify-between border-b border-[#E6EAED] p-[20px]">
                            <div className="flex items-center gap-2">
                                <img
                                    src="https://images.unsplash.com/photo-1674620213535-9b2a2553ef40?q=80&w=1664&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D"
                                    className="h-[48px] w-[48px] rounded-[10px]"
                                />

                                <div>
                                    <div className="text-[14px] leading-tight font-bold tracking-wide text-[#212B36] capitalize">
                                        Indomie
                                    </div>
                                    <div className="font-regular flex items-center gap-2 text-[13px] text-[#646B72]">
                                        <span>ID : #940004</span>
                                    </div>
                                </div>
                            </div>
                            <span className="items-right font-regular flex flex-col gap-[1px] text-right text-[13px]">
                                <span className="text-[#646B72]">In Stock</span>
                                <span className="text-[#E04F16]">12</span>
                            </span>
                        </div>
                        <div className="flex items-center justify-between p-[20px]">
                            <div className="flex items-center gap-2">
                                <img
                                    src="https://images.unsplash.com/photo-1674620213535-9b2a2553ef40?q=80&w=1664&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D"
                                    className="h-[48px] w-[48px] rounded-[10px]"
                                />

                                <div>
                                    <div className="text-[14px] leading-tight font-bold tracking-wide text-[#212B36] capitalize">
                                        Indomie
                                    </div>
                                    <div className="font-regular flex items-center gap-2 text-[13px] text-[#646B72]">
                                        <span>ID : #940004</span>
                                    </div>
                                </div>
                            </div>
                            <span className="items-right font-regular flex flex-col gap-[1px] text-right text-[13px]">
                                <span className="text-[#646B72]">In Stock</span>
                                <span className="text-[#E04F16]">10</span>
                            </span>
                        </div>
                    </div>
                    <div className="flex flex-col rounded-[8px] border-1 border-[#E6EAED]">
                        <div className="flex items-center border-b border-[#E6EAED] px-[20px] py-[15px]">
                            <div className="flex items-center justify-between gap-2">
                                <div className="flex gap-2">
                                    <div className="rounded-[8px] bg-[#E7F0FF] p-[8px]">
                                        <ShoppingCart className="h-[14px] w-[14px] text-[#155EEF]" />
                                    </div>
                                    <span className="text-[18px] font-bold text-[#212B36]">
                                        Recent Sales
                                    </span>
                                </div>
                                <div className="items-right">
                                    <DropdownMenu>
                                        <DropdownMenuTrigger asChild>
                                            <Button
                                                variant="ghost"
                                                className="flex cursor-pointer gap-[4px] rounded-[8px] border border-[#E6EAED] p-[4px] py-[8px] ring-0 hover:bg-white"
                                            >
                                                <Calendar className="font-semibold text-[#212B36]" />
                                                <span className="text-md font-semibold text-[#212B36]">
                                                    Today
                                                </span>
                                                <ChevronDown className="font-semibold text-[#212B36] hover:text-[#212B36]" />
                                            </Button>
                                        </DropdownMenuTrigger>
                                        <DropdownMenuContent className="w-16 border-0 bg-white text-[#646B72]">
                                            <DropdownMenuGroup>
                                                <DropdownMenuItem>
                                                    7d
                                                </DropdownMenuItem>
                                            </DropdownMenuGroup>
                                        </DropdownMenuContent>
                                    </DropdownMenu>
                                </div>
                            </div>
                        </div>
                        <div className="flex items-center justify-between border-b border-[#E6EAED] p-[20px]">
                            <div className="flex items-center gap-2">
                                <img
                                    src="https://images.unsplash.com/photo-1674620213535-9b2a2553ef40?q=80&w=1664&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D"
                                    className="h-[48px] w-[48px] rounded-[10px]"
                                />

                                <div>
                                    <div className="text-[14px] leading-tight font-bold tracking-wide text-[#212B36] capitalize">
                                        Indomie, Salt, Garri...
                                    </div>
                                    <div className="font-regular flex items-center gap-2 text-[13px] text-[#646B72]">
                                        <span>$87.98</span>
                                    </div>
                                </div>
                            </div>
                            <span className="items-right font-regular flex flex-col gap-[1px] text-right text-[13px]">
                                <span className="text-[#646B72]">
                                    11 Jan 2026
                                </span>
                                <span className="flex items-center gap-[4px] rounded-[5px] bg-[#3EB780] p-[4px] text-white">
                                    <span>Completed</span>
                                </span>
                            </span>
                        </div>
                        <div className="flex items-center justify-between border-b border-[#E6EAED] p-[20px]">
                            <div className="flex items-center gap-2">
                                <img
                                    src="https://images.unsplash.com/photo-1674620213535-9b2a2553ef40?q=80&w=1664&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D"
                                    className="h-[48px] w-[48px] rounded-[10px]"
                                />

                                <div>
                                    <div className="text-[14px] leading-tight font-bold tracking-wide text-[#212B36] capitalize">
                                        Garri, Eggs, Milk...
                                    </div>
                                    <div className="font-regular flex items-center gap-2 text-[13px] text-[#646B72]">
                                        <span>$87.98</span>
                                    </div>
                                </div>
                            </div>
                            <span className="items-right font-regular flex flex-col gap-[1px] text-right text-[13px]">
                                <span className="text-[#646B72]">
                                    11 Jan 2026
                                </span>
                                <span className="flex items-center gap-[4px] rounded-[5px] bg-[#3EB780] p-[4px] text-white">
                                    <span>Completed</span>
                                </span>
                            </span>
                        </div>
                        <div className="flex items-center justify-between border-b border-[#E6EAED] p-[20px]">
                            <div className="flex items-center gap-2">
                                <img
                                    src="https://images.unsplash.com/photo-1674620213535-9b2a2553ef40?q=80&w=1664&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D"
                                    className="h-[48px] w-[48px] rounded-[10px]"
                                />

                                <div>
                                    <div className="text-[14px] leading-tight font-bold tracking-wide text-[#212B36] capitalize">
                                        Kuli kuli, Rice...
                                    </div>
                                    <div className="font-regular flex items-center gap-2 text-[13px] text-[#646B72]">
                                        <span>$87.98</span>
                                    </div>
                                </div>
                            </div>
                            <span className="items-right font-regular flex flex-col gap-[1px] text-right text-[13px]">
                                <span className="text-[#646B72]">
                                    11 Jan 2026
                                </span>
                                <span className="flex items-center gap-[4px] rounded-[5px] bg-[#3EB780] p-[4px] text-white">
                                    <span>Completed</span>
                                </span>
                            </span>
                        </div>
                        <div className="flex items-center justify-between p-[20px]">
                            <div className="flex items-center gap-2">
                                <img
                                    src="https://images.unsplash.com/photo-1674620213535-9b2a2553ef40?q=80&w=1664&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D"
                                    className="h-[48px] w-[48px] rounded-[10px]"
                                />

                                <div>
                                    <div className="text-[14px] leading-tight font-bold tracking-wide text-[#212B36] capitalize">
                                        Chapman, Coke, Fanta...
                                    </div>
                                    <div className="font-regular flex items-center gap-2 text-[13px] text-[#646B72]">
                                        <span>$87.98</span>
                                    </div>
                                </div>
                            </div>
                            <span className="items-right font-regular flex flex-col gap-[1px] text-right text-[13px]">
                                <span className="text-[#646B72]">
                                    11 Jan 2026
                                </span>
                                <span className="flex items-center gap-[4px] rounded-[5px] bg-[#3EB780] p-[4px] text-white">
                                    <span>Completed</span>
                                </span>
                            </span>
                        </div>
                    </div>
                </div>

                <div className="grid grid-cols-1 gap-4 px-4 py-4 md:grid-cols-2 md:px-8 md:pt-0 md:pb-32">
                    <div className="flex flex-col rounded-[8px] border-1 border-[#E6EAED]">
                        <div className="flex items-center justify-between gap-2 border-b border-[#E6EAED] px-[20px] py-[15px]">
                            <div className="flex gap-2">
                                <div className="rounded-[8px] bg-[#FFECF4] p-[8px]">
                                    <Box className="h-[14px] w-[14px] text-[#DD2590]" />
                                </div>
                                <span className="text-base font-bold text-[#212B36]">
                                    Sale Statistics
                                </span>
                            </div>
                            <div>
                                <DropdownMenu>
                                    <DropdownMenuTrigger asChild>
                                        <Button
                                            variant="ghost"
                                            className="flex cursor-pointer gap-[4px] rounded-[8px] border border-[#E6EAED] p-[4px] py-[8px] ring-0 hover:bg-white"
                                        >
                                            <Calendar className="font-semibold text-[#212B36]" />
                                            <span className="text-md font-semibold text-[#212B36]">
                                                Today
                                            </span>
                                            <ChevronDown className="font-semibold text-[#212B36] hover:text-[#212B36]" />
                                        </Button>
                                    </DropdownMenuTrigger>
                                    <DropdownMenuContent className="w-16 border-0 bg-white text-[#646B72]">
                                        <DropdownMenuGroup>
                                            <DropdownMenuItem>
                                                7d
                                            </DropdownMenuItem>
                                        </DropdownMenuGroup>
                                    </DropdownMenuContent>
                                </DropdownMenu>
                            </div>
                        </div>
                        <div className="flex items-center justify-between border-b border-[#E6EAED] p-[20px]">
                            <div className="flex items-center gap-2">
                                <img
                                    src="https://images.unsplash.com/photo-1674620213535-9b2a2553ef40?q=80&w=1664&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D"
                                    className="h-[48px] w-[48px] rounded-[10px]"
                                />

                                <div>
                                    <div className="text-[14px] leading-tight font-bold tracking-wide text-[#212B36] capitalize">
                                        Indomie
                                    </div>
                                    <div className="font-regular flex items-center gap-2 text-[13px] text-[#646B72]">
                                        <span>$27,100</span>
                                        <div className="h-[4px] w-[4px] rounded-[10px] bg-[#E04F16]"></div>
                                        <span>247+ Sales</span>
                                    </div>
                                </div>
                            </div>
                            <span className="flex items-center gap-[4px] rounded-[5px] border-1 border-[#3EB780] p-[4px] text-[10px] font-bold text-[#3EB780]">
                                <ArrowUpLeft className="size-2" />{' '}
                                <span>25%</span>
                            </span>
                        </div>
                        <div className="flex items-center justify-between border-b border-[#E6EAED] p-[20px]">
                            <div className="flex items-center gap-2">
                                <img
                                    src="https://images.unsplash.com/photo-1674620213535-9b2a2553ef40?q=80&w=1664&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D"
                                    className="h-[48px] w-[48px] rounded-[10px]"
                                />

                                <div>
                                    <div className="text-[14px] leading-tight font-bold tracking-wide text-[#212B36] capitalize">
                                        Indomie
                                    </div>
                                    <div className="font-regular flex items-center gap-2 text-[13px] text-[#646B72]">
                                        <span>$27,100</span>
                                        <div className="h-[4px] w-[4px] rounded-[10px] bg-[#E04F16]"></div>
                                        <span>247+ Sales</span>
                                    </div>
                                </div>
                            </div>
                            <span className="flex items-center gap-[4px] rounded-[5px] border-1 border-[#3EB780] p-[4px] text-[10px] font-bold text-[#3EB780]">
                                <ArrowUpLeft className="size-2" />{' '}
                                <span>25%</span>
                            </span>
                        </div>
                        <div className="flex items-center justify-between border-b border-[#E6EAED] p-[20px]">
                            <div className="flex items-center gap-2">
                                <img
                                    src="https://images.unsplash.com/photo-1674620213535-9b2a2553ef40?q=80&w=1664&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D"
                                    className="h-[48px] w-[48px] rounded-[10px]"
                                />

                                <div>
                                    <div className="text-[14px] leading-tight font-bold tracking-wide text-[#212B36] capitalize">
                                        Indomie
                                    </div>
                                    <div className="font-regular flex items-center gap-2 text-[13px] text-[#646B72]">
                                        <span>$27,100</span>
                                        <div className="h-[4px] w-[4px] rounded-[10px] bg-[#E04F16]"></div>
                                        <span>247+ Sales</span>
                                    </div>
                                </div>
                            </div>
                            <span className="flex items-center gap-[4px] rounded-[5px] border-1 border-[#E70D0D] p-[4px] text-[10px] font-bold text-[#E70D0D]">
                                <ArrowDownRight className="size-2" />{' '}
                                <span>25%</span>
                            </span>
                        </div>
                        <div className="flex items-center justify-between p-[20px]">
                            <div className="flex items-center gap-2">
                                <img
                                    src="https://images.unsplash.com/photo-1674620213535-9b2a2553ef40?q=80&w=1664&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D"
                                    className="h-[48px] w-[48px] rounded-[10px]"
                                />

                                <div>
                                    <div className="text-[14px] leading-tight font-bold tracking-wide text-[#212B36] capitalize">
                                        Indomie
                                    </div>
                                    <div className="font-regular flex items-center gap-2 text-[13px] text-[#646B72]">
                                        <span>$27,100</span>
                                        <div className="h-[4px] w-[4px] rounded-[10px] bg-[#E04F16]"></div>
                                        <span>247+ Sales</span>
                                    </div>
                                </div>
                            </div>
                            <span className="flex items-center gap-[4px] rounded-[5px] border-1 border-[#3EB780] p-[4px] text-[10px] font-bold text-[#3EB780]">
                                <ArrowUpLeft className="size-2" />{' '}
                                <span>25%</span>
                            </span>
                        </div>
                    </div>
                    <div className="flex flex-col rounded-[8px] border-1 border-[#E6EAED]">
                        <div className="flex items-center justify-between gap-2 border-b border-[#E6EAED] px-[20px] py-[15px]">
                            <div className="flex gap-2">
                                <div className="rounded-[8px] bg-[#FFEDE9] p-[8px]">
                                    <TriangleAlert className="h-[14px] w-[14px] text-[#FF0000]" />
                                </div>
                                <span className="text-base font-bold text-[#212B36]">
                                    Recent Transactions
                                </span>
                            </div>
                            <div>
                                <span className='text-[#212B36] text-[13px] font-medium underline'>View All</span>
                            </div>
                        </div>
                        <div className="flex items-center justify-between border-b border-[#E6EAED] p-[20px]">
                            <div className="flex items-center gap-2">
                                <img
                                    src="https://images.unsplash.com/photo-1674620213535-9b2a2553ef40?q=80&w=1664&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D"
                                    className="h-[48px] w-[48px] rounded-[10px]"
                                />

                                <div>
                                    <div className="text-[14px] leading-tight font-bold tracking-wide text-[#212B36] capitalize">
                                        Indomie
                                    </div>
                                    <div className="font-regular flex items-center gap-2 text-[13px] text-[#646B72]">
                                        <span>ID : #940004</span>
                                    </div>
                                </div>
                            </div>
                            <span className="items-right font-regular flex flex-col gap-[1px] text-right text-[13px]">
                                <span className="text-[#646B72]">In Stock</span>
                                <span className="text-[#E04F16]">25</span>
                            </span>
                        </div>
                        <div className="flex items-center justify-between border-b border-[#E6EAED] p-[20px]">
                            <div className="flex items-center gap-2">
                                <img
                                    src="https://images.unsplash.com/photo-1674620213535-9b2a2553ef40?q=80&w=1664&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D"
                                    className="h-[48px] w-[48px] rounded-[10px]"
                                />

                                <div>
                                    <div className="text-[14px] leading-tight font-bold tracking-wide text-[#212B36] capitalize">
                                        Indomie
                                    </div>
                                    <div className="font-regular flex items-center gap-2 text-[13px] text-[#646B72]">
                                        <span>ID : #940004</span>
                                    </div>
                                </div>
                            </div>
                            <span className="items-right font-regular flex flex-col gap-[1px] text-right text-[13px]">
                                <span className="text-[#646B72]">In Stock</span>
                                <span className="text-[#E04F16]">08</span>
                            </span>
                        </div>
                        <div className="flex items-center justify-between border-b border-[#E6EAED] p-[20px]">
                            <div className="flex items-center gap-2">
                                <img
                                    src="https://images.unsplash.com/photo-1674620213535-9b2a2553ef40?q=80&w=1664&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D"
                                    className="h-[48px] w-[48px] rounded-[10px]"
                                />

                                <div>
                                    <div className="text-[14px] leading-tight font-bold tracking-wide text-[#212B36] capitalize">
                                        Indomie
                                    </div>
                                    <div className="font-regular flex items-center gap-2 text-[13px] text-[#646B72]">
                                        <span>ID : #940004</span>
                                    </div>
                                </div>
                            </div>
                            <span className="items-right font-regular flex flex-col gap-[1px] text-right text-[13px]">
                                <span className="text-[#646B72]">In Stock</span>
                                <span className="text-[#E04F16]">12</span>
                            </span>
                        </div>
                        <div className="flex items-center justify-between p-[20px]">
                            <div className="flex items-center gap-2">
                                <img
                                    src="https://images.unsplash.com/photo-1674620213535-9b2a2553ef40?q=80&w=1664&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D"
                                    className="h-[48px] w-[48px] rounded-[10px]"
                                />

                                <div>
                                    <div className="text-[14px] leading-tight font-bold tracking-wide text-[#212B36] capitalize">
                                        Indomie
                                    </div>
                                    <div className="font-regular flex items-center gap-2 text-[13px] text-[#646B72]">
                                        <span>ID : #940004</span>
                                    </div>
                                </div>
                            </div>
                            <span className="items-right font-regular flex flex-col gap-[1px] text-right text-[13px]">
                                <span className="text-[#646B72]">In Stock</span>
                                <span className="text-[#E04F16]">10</span>
                            </span>
                        </div>
                    </div>
                </div>

                <div className="flex justify-between items-center border-t border-[#E6EAED] space-x-4 bg-white px-[24px] py-[8px] md:px-8">
                    <div className="text-[#212B36] text-[13px] font-regular">
                        <span>{year.getFullYear()} © Retaile. All Right Reserved</span>
                    </div>
                    <div className="text-[#646B72] text-[14px] font-regular">
                        <span>Designed & Developed By <span className='text-[#FE9F43]'>Apex49 Digital</span></span>
                    </div>
                </div>

                {/* <div className="grid gap-6 px-4 pb-8 md:grid-cols-3 md:px-8">

                    <div className="space-y-5 md:col-span-2">
                        <div>
                            <div className="mb-3 text-xs font-black tracking-widest text-slate-400 uppercase">
                                Quick Actions
                            </div>
                            <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
                                {[
                                    {
                                        icon: <Plus />,
                                        label: 'Add Stock',
                                        sub: 'Restock',
                                        href: '/inventory',
                                        accent: true,
                                    },
                                    {
                                        icon: <ShoppingBag />,
                                        label: 'New Sale',
                                        sub: 'POS',
                                        href: '/pos',
                                    },
                                    {
                                        icon: <BarChart />,
                                        label: 'P&L Report',
                                        sub: plan?.name,
                                        href: '/reports',
                                    },
                                    {
                                        icon: <User2 />,
                                        label: 'Customers',
                                        sub: 'View records',
                                        href: '/customers',
                                    },
                                ].map((q) => (
                                    <Link
                                        key={q.label}
                                        href={q.href}
                                        className={`flex flex-col items-start gap-2 rounded-sm border p-4 text-left transition-all hover:scale-[1.02] active:scale-[0.98] ${q.accent ? 'border-emerald-500 bg-emerald-500' : 'border-slate-200 bg-white hover:border-emerald-500'}`}
                                    >
                                        <div
                                            className={`flex h-10 w-10 items-center justify-center rounded-sm text-xl ${q.accent ? 'bg-white/20 text-gray-200' : 'bg-slate-100 text-black'}`}
                                        >
                                            {q.icon}
                                        </div>
                                        <div>
                                            <div
                                                className={`text-sm font-bold ${q.accent ? 'text-white' : 'text-slate-800'}`}
                                            >
                                                {q.label}
                                            </div>
                                            <div
                                                className={`text-xs ${q.accent ? 'text-emerald-100' : 'text-slate-400'}`}
                                            >
                                                {q.sub}
                                            </div>
                                        </div>
                                    </Link>
                                ))}
                            </div>
                        </div>
                        <div className="overflow-hidden rounded-sm border border-slate-200 bg-white">
                            <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
                                <div className="text-sm font-black text-slate-800">
                                    Recent Transactions
                                </div>
                                <Link
                                    href="/reports"
                                    className="text-xs font-bold text-emerald-600 hover:underline"
                                >
                                    View all →
                                </Link>
                            </div>
                            {recentSales.length === 0 ? (
                                <div className="py-10 text-center text-sm text-slate-400">
                                    No sales recorded yet
                                </div>
                            ) : (
                                recentSales.map((s) => (
                                    <div
                                        key={s.id}
                                        className="flex items-center gap-4 border-b border-slate-50 px-5 py-3.5 transition-colors last:border-0 hover:bg-slate-50"
                                    >
                                        <div className="min-w-0 flex-1">
                                            <div className="truncate text-sm font-semibold text-slate-800">
                                                {s.items
                                                    .map(
                                                        (i) =>
                                                            i.product_name ??
                                                            i.name,
                                                    )
                                                    .join(', ')}
                                            </div>
                                            <div className="text-xs text-slate-400">
                                                {timeAgo(s.transacted_at)} ·{' '}
                                                {s.payment_method}
                                            </div>
                                        </div>
                                        <div className="flex-shrink-0 text-sm font-black text-emerald-600">
                                            {fmt(s.total_amount)}
                                        </div>
                                    </div>
                                ))
                            )}
                        </div>
                    </div>

                    <div className="space-y-5">
                        <div className="overflow-hidden rounded-sm border border-slate-200 bg-white">
                            <div className="border-b border-slate-100 px-5 py-4">
                                <div className="text-sm font-black text-slate-800">
                                    ⚠️ Low Stock
                                </div>
                            </div>
                            {lowStockItems.length === 0 ? (
                                <div className="px-5 py-6 text-center text-sm text-slate-400">
                                    ✅ All items well stocked
                                </div>
                            ) : (
                                lowStockItems.map((i) => (
                                    <div
                                        key={i.id}
                                        className="flex items-center gap-3 border-b border-slate-50 px-5 py-3 last:border-0"
                                    >
                                        <div className="min-w-0 flex-1">
                                            <div className="truncate text-sm font-semibold text-slate-800">
                                                {i.name}
                                            </div>
                                            <div className="text-xs text-red-500">
                                                {i.quantity} {i.unit}(s) left
                                            </div>
                                        </div>
                                    </div>
                                ))
                            )}
                        </div>
                        <div
                            className={`bg-gradient-to-br ${plan?.gradient ?? 'from-emerald-400 to-teal-500'} rounded-sm p-5 text-white`}
                        >
                            <div className="mb-1 text-xs font-bold tracking-widest uppercase opacity-70">
                                Current Plan
                            </div>
                            <div className="mb-1 text-2xl font-black">
                                {plan?.name}
                            </div>
                            <div className="text-sm opacity-80">
                                {plan?.price === 0
                                    ? 'Free forever'
                                    : `₦${plan?.price.toLocaleString()}/month`}
                            </div>
                            <Link
                                href="/plans"
                                className="mt-4 block w-full rounded-sm bg-white/20 px-4 py-2 text-center text-sm font-bold text-white transition-colors hover:bg-white/30"
                            >
                                {planKey === 'pro'
                                    ? 'Manage Plan'
                                    : 'Upgrade Plan →'}
                            </Link>
                        </div>

                        <div className="rounded-sm border border-slate-200 bg-white p-5">
                            <div className="mb-4 text-sm font-black text-slate-800">
                                All-Time Performance
                            </div>
                            <div className="space-y-3">
                                {(
                                    [
                                        [
                                            'Total Revenue',
                                            fmtShort(totalRevenue),
                                            'text-slate-800',
                                        ],
                                        [
                                            'Gross Profit',
                                            fmtShort(totalProfit),
                                            'text-emerald-600',
                                        ],
                                        [
                                            'Transactions',
                                            totalTxCount,
                                            'text-slate-800',
                                        ],
                                        [
                                            'Margin',
                                            totalRevenue > 0
                                                ? (
                                                      (totalProfit /
                                                          totalRevenue) *
                                                      100
                                                  ).toFixed(1) + '%'
                                                : '—',
                                            'text-slate-800',
                                        ],
                                    ] as const
                                ).map(([l, v, c]) => (
                                    <div
                                        key={l}
                                        className="flex items-center justify-between"
                                    >
                                        <span className="text-sm text-slate-500">
                                            {l}
                                        </span>
                                        <span
                                            className={`text-sm font-black ${c}`}
                                        >
                                            {v}
                                        </span>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                </div> */}
            </div>
        </>
    );
}
