import type { InertiaLinkProps } from '@inertiajs/react';
import type { LucideIcon } from 'lucide-react';
import type React from 'react';

export type BreadcrumbItem = {
    title: string;
    href: NonNullable<InertiaLinkProps['href']>;
};

export type NavItem = {
    title: string;
    href: NonNullable<InertiaLinkProps['href']>;
    icon?: LucideIcon | null;
    isActive?: boolean;
};

export interface SidebarSubItem {
    label: string;
    href?: string;
    key: string;
    icon: React.ReactNode;
    type: string;
    items?: SidebarSubItem[];
}

export interface SidebarItem {
    label: string;
    href?: string;
    key: string;
    icon: React.ReactNode;
    items?: SidebarSubItem[];
    type?: string;
}

export interface SidebarGroup {
    title: string;
    type: string;
    id?: string,
    href?: string;
    icon: React.ReactNode;
    items: SidebarItem[];
}
