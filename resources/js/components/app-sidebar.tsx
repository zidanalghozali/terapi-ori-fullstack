import { Link } from '@inertiajs/react';
import {
    CalendarDays,
    ClipboardList,
    FileText,
    History,
    LayoutDashboard,
    Users,
} from 'lucide-react';
import AppLogo from '@/components/app-logo';
import { NavMain } from '@/components/nav-main';
import { NavUser } from '@/components/nav-user';
import {
    Sidebar,
    SidebarContent,
    SidebarFooter,
    SidebarHeader,
    SidebarMenu,
    SidebarMenuButton,
    SidebarMenuItem,
} from '@/components/ui/sidebar';
import { dashboard } from '@/routes';
import type { NavItem } from '@/types';

const mainNavItems: NavItem[] = [
    {
        title: 'Dashboard Admin',
        href: dashboard(),
        icon: LayoutDashboard,
    },
    {
        title: 'Riwayat Kunjungan',
        href: '/riwayat-kunjungan',
        icon: History,
    },
    {
        title: 'Kalender Jadwal',
        href: '/kalender-jadwal',
        icon: CalendarDays,
    },
    {
        title: 'Data Pasien',
        href: '/pasien',
        icon: Users,
    },
    {
        title: 'Laporan Pendaftaran',
        href: '/laporan',
        icon: FileText,
    },
    {
        title: 'Laporan Keuangan',
        href: '/laporan-keuangan',
        icon: ClipboardList,
    },
];

export function AppSidebar() {
    return (
        <Sidebar collapsible="icon" variant="inset">
            <SidebarHeader>
                <SidebarMenu>
                    <SidebarMenuItem>
                        <SidebarMenuButton size="lg" asChild>
                            <Link href={dashboard()} prefetch>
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
