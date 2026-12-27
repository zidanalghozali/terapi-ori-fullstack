import { createInertiaApp, usePage } from '@inertiajs/react';
import type { ReactNode } from 'react';
import { Toaster } from '@/components/ui/sonner';
import { TooltipProvider } from '@/components/ui/tooltip';
import { initializeTheme } from '@/hooks/use-appearance';
import AppLayout from '@/layouts/app-layout';
import AuthLayout from '@/layouts/auth-layout';
import SettingsLayout from '@/layouts/settings/layout';
import PasienLayout from '@/layouts/pasien-layout';
import type { Auth } from '@/types';

const appName = import.meta.env.VITE_APP_NAME || 'Laravel';

function RoleBasedSettingsShell({ children }: { children: ReactNode }) {
    const { auth } = usePage<{ auth: Auth | null }>().props;

    if (auth?.user?.role !== 'admin') {
        return <PasienLayout>{children}</PasienLayout>;
    }

    return <AppLayout>{children}</AppLayout>;
}

const standalonePages = new Set([
    'welcome',
    'tentangkami',
    'jadwal',
    'pendaftaran',
    'payments/receipt',
    'auth/register',
]);

void createInertiaApp({
    title: (title) => (title ? `${title} - ${appName}` : appName),
    layout: (name) => {
        switch (true) {
            case standalonePages.has(name):
                return null;
            case name.startsWith('auth/'):
                return AuthLayout;
            case name.startsWith('pasien/'):
                return PasienLayout;
            case name.startsWith('settings/'):
                return [RoleBasedSettingsShell, SettingsLayout];
            default:
                return AppLayout;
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
    progress: {
        color: '#4B5563',
    },
});

// This will set light / dark mode on load...
initializeTheme();
