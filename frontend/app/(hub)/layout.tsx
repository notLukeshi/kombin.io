"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { SectionShell } from "@/components/layout";
import { LayersIcon } from "@/components/animate-ui/icons/layers";
import { ChartLineIcon } from "@/components/animate-ui/icons/chart-line";
import { UsersIcon } from "@/components/animate-ui/icons/users";
import { useAuth } from "@/components/auth-provider";
import { canViewTransactions, canManageStaff } from "@/lib/rbac";
import type { SidebarNavItem } from "@/components/layout";

const ALL_NAV: SidebarNavItem[] = [
    { name: "Products",     href: "/products",     icon: LayersIcon,    color: "text-rose-500"   },
    { name: "Transactions", href: "/transactions", icon: ChartLineIcon, color: "text-amber-500"  },
    { name: "Staff",        href: "/staff",        icon: UsersIcon,     color: "text-indigo-500" },
];

export default function HubLayout({ children }: { children: React.ReactNode }) {
    const { user, loading, logout } = useAuth();
    const router = useRouter();

    useEffect(() => {
        if (!loading && !user) router.replace("/login");
    }, [loading, router, user]);

    if (loading) {
        return (
            <div className="h-[100dvh] grid place-items-center">
                <p className="text-muted-foreground text-sm">Loading...</p>
            </div>
        );
    }
    if (!user) {
        return null;
    }

    const navItems = ALL_NAV.filter((item) => {
        if (item.href === "/transactions") return canViewTransactions(user);
        if (item.href === "/staff") return canManageStaff(user);
        return true;
    });

    return (
        <SectionShell
            title="Konbin.io"
            logoHref="/products"
            navItems={navItems}
            backLabel="Sign out"
            onBackClick={logout}
        >
            {children}
        </SectionShell>
    );
}
