import { usePage } from '@inertiajs/react';
import { useEffect } from 'react';
import { toast } from 'sonner';
import { AppContent } from '@/components/app-content';
import { AppShell } from '@/components/app-shell';
import { AppSidebar } from '@/components/app-sidebar';
import { AppSidebarHeader } from '@/components/app-sidebar-header';
import { Toaster } from '@/components/ui/sonner';
import type { AppLayoutProps } from '@/types';

type ToastVariant = "success" | "error" | "warning" | "info";
type AppNotification = {
    title: string;
    description?: string;
    variant?: ToastVariant;
};


export default function AppSidebarLayout({
    children,
    breadcrumbs = [],
}: AppLayoutProps) {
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
        <AppShell variant="sidebar">
            <AppSidebar />
            <AppContent variant="sidebar" className="overflow-x-hidden">
                <AppSidebarHeader breadcrumbs={breadcrumbs} />
                {children}
            </AppContent>
            <Toaster richColors position="top-center" />
        </AppShell>
    );
}
