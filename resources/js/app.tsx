import { createInertiaApp } from '@inertiajs/react';
import { Toaster } from '@/components/ui/sonner';
import { TooltipProvider } from '@/components/ui/tooltip';
import { initializeTheme } from '@/hooks/use-appearance';
import SwiftStockLayout from '@/layouts/SwiftStockLayout';
import AuthLayout from '@/layouts/auth-layout';
import SettingsLayout from '@/layouts/settings/layout';
import { sync } from '@/lib/sync';

const appName = import.meta.env.VITE_APP_NAME || 'SwiftStock';

createInertiaApp({
    title: (title) => (title ? `${title} - ${appName}` : appName),
    layout: (name) => {
        switch (true) {
            case name === 'welcome':
                return null;
            case name.startsWith('auth/'):
                return AuthLayout;
            case name.startsWith('settings/'):
                return [SwiftStockLayout, SettingsLayout];
            default:
                return SwiftStockLayout;
        }
    },
    strictMode: true,
    withApp(app) {
        return (
            <TooltipProvider delayDuration={0}>
                {app}
                <Toaster />
            </TooltipProvider>
        );
    },
    progress: { color: '#10b981' }, // emerald-500
});

// Kick off background sync after page load
if (typeof window !== 'undefined') {
    window.addEventListener('load', () => {
        // Small delay so the page renders first
        setTimeout(() => sync().catch(() => {}), 1500);
    });
}

initializeTheme();
