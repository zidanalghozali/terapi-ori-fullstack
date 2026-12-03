import type { ReactNode } from 'react';
import { Head, Link } from '@inertiajs/react';
import {
    LayoutDashboard,
    CalendarPlus,
    History,
    UserRound,
    Headset,
} from 'lucide-react';

import AppLogo from '@/components/app-logo';
import { NavMain } from '@/components/nav-main';
import { NavUser } from '@/components/nav-user';
import { AppContent } from '@/components/app-content';
import { AppShell } from '@/components/app-shell';
import { AppSidebarHeader } from '@/components/app-sidebar-header';
import {
    Sidebar,
    SidebarContent,
    SidebarFooter,
    SidebarHeader,
    SidebarMenu,
    SidebarMenuButton,
    SidebarMenuItem,
} from '@/components/ui/sidebar';

import type { NavItem } from '@/types';

interface Props {
    children: ReactNode;
}

const mainNavItems: NavItem[] = [
    {
        title: 'Dashboard',
        href: '/dashboard-pasien',
        icon: LayoutDashboard,
    },
    {
        title: 'Daftar Kunjungan',
        href: '/pendaftaran',
        icon: CalendarPlus,
    },
    {
        title: 'Riwayat Kunjungan',
        href: '/dashboard-pasien/riwayat-kunjungan',
        icon: History,
    },
    {
        title: 'Profil Saya',
        href: '/profil-pasien',
        icon: UserRound,
    },
    {
        title: 'Pusat Bantuan',
        href: '/dashboard-pasien/bantuan',
        icon: Headset,
    },
];

function PasienSidebar() {
    return (
        <Sidebar collapsible="icon" variant="inset">
            <SidebarHeader>
                <SidebarMenu>
                    <SidebarMenuItem>
                        <SidebarMenuButton size="lg" asChild>
                            <Link href="/dashboard-pasien" prefetch>
                                <AppLogo />
                            </Link>
                        </SidebarMenuButton>
                    </SidebarMenuItem>
                </SidebarMenu>
            </SidebarHeader>

            <SidebarContent>
                <NavMain items={mainNavItems} />
            </SidebarContent>

            <SidebarFooter>
                <NavUser />
            </SidebarFooter>
        </Sidebar>
    );
}

export default function PasienLayout({ children }: Props) {
    return (
        <>
            <Head title="Portal Pasien - Terapi Ori" />

            <AppShell variant="sidebar">
                <PasienSidebar />

                <AppContent
                    variant="sidebar"
                    className="min-w-0 overflow-x-clip"
                >
                    <AppSidebarHeader />
                    {children}
                </AppContent>
            </AppShell>
        </>
    );
}
