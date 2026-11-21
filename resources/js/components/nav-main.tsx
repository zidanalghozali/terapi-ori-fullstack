import { Link } from '@inertiajs/react';
import {
    SidebarGroup,
    SidebarGroupLabel,
    SidebarMenu,
    SidebarMenuButton,
    SidebarMenuItem,
} from '@/components/ui/sidebar';
import { useCurrentUrl } from '@/hooks/use-current-url';
import type { NavItem } from '@/types';

export function NavMain({ items }: { items: NavItem[] }) {
    const { currentUrl, isCurrentUrl } = useCurrentUrl();

    const isMenuActive = (href: NavItem['href']) => {
        const path = new URL(
            typeof href === 'string' ? href : href.url,
            window.location.origin,
        ).pathname;

        if (path === '/laporan') {
            return (
                currentUrl === '/laporan' ||
                currentUrl === '/laporan-keuangan'
            );
        }

        if (path === '/pasien') {
            return (
                currentUrl === '/pasien' ||
                currentUrl.startsWith('/patients/')
            );
        }

        return isCurrentUrl(href);
    };

    return (
        <SidebarGroup className="px-2 py-0">
            <SidebarGroupLabel>MENU UTAMA</SidebarGroupLabel>

            <SidebarMenu>
                {items.map((item) => (
                    <SidebarMenuItem key={item.title}>
                        <SidebarMenuButton
                            asChild
                            isActive={isMenuActive(item.href)}
                            tooltip={{ children: item.title }}
                        >
                            <Link href={item.href} prefetch>
                                {item.icon && <item.icon />}
                                <span>{item.title}</span>
                            </Link>
                        </SidebarMenuButton>
                    </SidebarMenuItem>
                ))}
            </SidebarMenu>
        </SidebarGroup>
    );
}
