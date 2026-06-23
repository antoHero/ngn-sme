import React, { useState } from 'react';
import { usePage, Link } from '@inertiajs/react';
import {
    ChevronDown,
    LayoutDashboard,
    Layers,
    Warehouse,
    DiamondPercent,
    Banknote,
    TrendingDown,
    Store,
    Container,
    Users,
    Brain,
    Coins,
    ChartBar,
    Wallet,
    Book,
    ChartColumnIncreasing,
    Link as SupplierChain,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import type {
    SidebarGroup,
    SidebarItem,
    SidebarSubItem,
} from '@/types/navigation';

const NAV_GROUPS: SidebarGroup[] = [
    {
        title: 'Main',
        type: 'link',
        href: '#',
        icon: <LayoutDashboard className="size-4" />,
        items: [
            {
                key: 'dashboard',
                icon: <LayoutDashboard className="size-4" />,
                label: 'Dashboard',
                href: '/dashboard',
                type: 'link',
            },
        ],
    },
    {
        title: 'Operations',
        type: 'link',
        href: '#',
        id: '#operations',
        icon: <Layers className="size-4" />,
        items: [
            {
                key: 'pos',
                icon: <Banknote className="size-4" />,
                label: 'POS',
                href: '/pos',
                type: 'link',
            },
            {
                key: 'inventory',
                label: 'Inventory',
                icon: <Layers className="size-4" />,
                type: 'collapse',
                items: [
                    {
                        key: 'stocks',
                        label: 'Stocks',
                        icon: <Warehouse className="size-4" />,
                        type: 'link',
                        href: '/stocks',
                    },
                    {
                        key: 'low_stocks',
                        label: 'Low Stocks',
                        icon: <TrendingDown className="size-4" />,
                        type: 'link',
                        href: '/low_stocks',
                    },
                    {
                        key: 'manage_units',
                        label: 'Manage Units',
                        icon: <DiamondPercent className="size-4" />,
                        type: 'link',
                        href: '/manage_unit',
                    },
                ],
            },
            {
                key: 'purchases',
                icon: <Banknote className="size-4" />,
                label: 'Purchases',
                href: '/purchases',
                type: 'link',
            },
            {
                key: 'second_shop',
                icon: <Store className="size-4" />,
                label: 'Second Shop',
                href: '/second_shop',
                type: 'link',
            },
        ],
    },
    {
        title: 'Relationships',
        type: 'link',
        href: '#',
        id: '#relationships',
        icon: <Layers className="size-4" />,
        items: [
            {
                key: 'customers',
                icon: <Users className="size-4" />,
                label: 'Customers',
                href: '/customers',
                type: 'link',
            },
            {
                key: 'suppliers',
                icon: <Container className="size-4" />,
                label: 'Suppliers',
                href: '/suppliers',
                type: 'link',
            },
        ],
    },
    {
        title: 'Finance & Accounts',
        type: 'link',
        href: '#',
        id: '#finance_accounts',
        icon: <Layers className="size-4" />,
        items: [
            {
                key: 'expenses',
                icon: <Coins className="size-4" />,
                label: 'Expenses',
                href: '/expenses',
                type: 'link',
            },
            {
                key: 'insight',
                icon: <Brain className="size-4" />,
                label: 'Business Insight',
                href: '/insight',
                type: 'link',
            },
        ],
    },
    {
        title: 'Reports',
        type: 'link',
        href: '#',
        id: '#reports',
        icon: <Layers className="size-4" />,
        items: [
            {
                key: 'sales_report',
                icon: <ChartBar className="size-4" />,
                label: 'Sales Report',
                href: '/sales_report',
                type: 'link',
            },
            {
                key: 'purchase_report',
                icon: <Wallet className="size-4" />,
                label: 'Purchase Report',
                href: '/purchase_report',
                type: 'link',
            },
            {
                key: 'inventory_report',
                icon: <Book className="size-4" />,
                label: 'Inventory Report',
                href: '/inventory_report',
                type: 'link',
            },
            {
                key: 'supplier_report',
                icon: <SupplierChain className="size-4" />,
                label: 'Supplier Report',
                href: '/supplier_report',
                type: 'link',
            },
            {
                key: 'customer_report',
                icon: <ChartColumnIncreasing className="size-4" />,
                label: 'Customer Report',
                href: '/customer_report',
                type: 'link',
            },
        ],
    },
];

function SidebarNode({
    item,
    depth = 0,
}: {
    item: SidebarItem | SidebarSubItem;
    depth?: number;
}) {
    const { url } = usePage();
    const hasChildren = item.items && item.items.length > 0;

    const [collapsed, setCollapsed] = useState(true);
    const isActive = item.href ? url === item.href : false;

    const paddingLeftClass =
        depth > 0 ? `pl-[${12 + depth * 8}px]` : 'px-[12px]';

    if (hasChildren) {
        return (
            <div className="w-full">
                {/* Collapsible Trigger */}
                <button
                    type="button"
                    onClick={() => setCollapsed((c) => !c)}
                    className={cn(
                        'flex w-full items-center justify-between rounded-md py-[8px] text-sm font-medium text-[#0B1B3D]/65 transition-all hover:bg-[#0B1B3D]/6 hover:text-[#0B1B3D]',
                        paddingLeftClass,
                    )}
                >
                    <div className="flex items-center gap-2.5">
                        <span className="shrink-0">{item.icon}</span>
                        <span>{item.label}</span>
                    </div>
                    {item.type === 'collapse' && (
                        <ChevronDown
                            className={cn(
                                'h-3.5 w-3.5 text-[#092C4C]/30 transition-transform duration-200',
                                !collapsed && 'rotate-180',
                            )}
                        />
                    )}
                </button>

                {/* Recursive Child Container */}
                {!collapsed && (
                    <div className="mt-0.5 ml-6 space-y-0.5">
                        {item.items!.map((subItem) => (
                            <SidebarNode
                                key={subItem.key}
                                item={subItem}
                                depth={depth + 1}
                            />
                        ))}
                    </div>
                )}
            </div>
        );
    }

    return (
        <Link
            href={item.href || '#'}
            className={cn(
                'flex items-center gap-2.5 rounded-md py-[8px] text-sm font-medium transition-all',
                paddingLeftClass,
                isActive
                    ? 'bg-[#FFF6EE] text-[#FE9F43]'
                    : 'text-[#0B1B3D]/65 hover:bg-[#0B1B3D]/6 hover:text-[#0B1B3D]',
            )}
        >
            <span className={cn('shrink-0', isActive ? 'text-[#FE9F43]' : '')}>
                {item.icon}
            </span>
            <span>{item.label}</span>
        </Link>
    );
}

/**
 * Handles Top-level Master Structural Groups (e.g., 'Main', 'Operations')
 */
function SidebarNavGroup({
    title,
    items,
}: {
    title: string;
    items: SidebarItem[];
}) {
    const [collapsed, setCollapsed] = useState(false);

    return (
        <div className="space-y-1">
            <button
                type="button"
                onClick={() => setCollapsed((c) => !c)}
                className="flex w-full items-center justify-between px-3 py-1.5 text-left"
            >
                <span className="text-xs font-bold tracking-widest text-[#092C4C] capitalize">
                    {title}
                </span>
            </button>

            {!collapsed && (
                <div className="mt-1 space-y-0.5">
                    {items.map((item) => (
                        <SidebarNode key={item.key} item={item} />
                    ))}
                </div>
            )}
        </div>
    );
}

export function MainSidebar() {
    return (
        <div className="">
            {NAV_GROUPS.map((group) => (
                <SidebarNavGroup
                    key={group.title}
                    title={group.title}
                    items={group.items}
                />
            ))}
        </div>
    );
}
