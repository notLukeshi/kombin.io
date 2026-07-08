"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { ThemeToggle } from "@/components/theme-toggle";
import { AnimateIcon } from "@/components/animate-ui/icons/icon";
import { MoveLeftIcon } from "@/components/animate-ui/icons/move-left";

export interface SidebarNavItem {
    name: string;
    href: string;
    icon: React.ComponentType<{ className?: string }>;
    color?: string;
}

export interface SidebarProps {
    title: string;
    logoHref: string;
    navItems: SidebarNavItem[];
    backHref?: string;
    backLabel?: string;
    onNavClick?: () => void;
    onBackClick?: () => void;
}

export function Sidebar({
    title,
    logoHref,
    navItems,
    backHref = "/",
    backLabel = "Back",
    onNavClick,
    onBackClick,
}: SidebarProps) {
    const pathname = usePathname();

    return (
        <div className="h-full flex flex-col border-r shadow-sm bg-background/70 backdrop-blur-sm">
            <div className="relative flex flex-col items-center justify-center py-7 px-4 border-b gap-3">
                <div className="absolute top-3 right-3">
                    <ThemeToggle />
                </div>

                <Link
                    href={logoHref}
                    onClick={onNavClick}
                    className="flex flex-col items-center gap-2"
                >
                    <span className="text-5xl" role="img" aria-label="Convenience store">🏪</span>
                    <h1 className="text-4xl font-bold text-primary text-center leading-tight">
                        {title}
                    </h1>
                </Link>
            </div>

            <nav className="flex-1 px-4 py-8 space-y-2.5 overflow-y-auto">
                {navItems.map((item) => (
                    <AnimateIcon animateOnHover key={item.name}>
                        <Link
                            href={item.href}
                            onClick={onNavClick}
                            className={cn(
                                "flex items-center px-3.5 py-4 text-lg font-medium rounded-md transition-colors",
                                pathname === item.href
                                    ? "sidebar-active"
                                    : "text-muted-foreground hover:bg-muted/50 hover:text-foreground"
                            )}
                        >
                            <item.icon className={cn("h-8 w-8 mr-3.5 shrink-0", item.color)} />
                            <span>{item.name}</span>
                        </Link>
                    </AnimateIcon>
                ))}
            </nav>

            <AnimateIcon animateOnHover>
                {onBackClick ? (
                    <button
                        onClick={onBackClick}
                        className="flex w-full items-center gap-3 px-6 py-4 border-t bg-muted/20 hover:bg-muted/50 text-sm font-medium text-muted-foreground hover:text-foreground transition-colors"
                    >
                        <MoveLeftIcon className="w-4 h-4 shrink-0" />
                        {backLabel}
                    </button>
                ) : (
                    <Link
                        href={backHref}
                        onClick={onNavClick}
                        className="flex items-center gap-3 px-6 py-4 border-t bg-muted/20 hover:bg-muted/50 text-sm font-medium text-muted-foreground hover:text-foreground transition-colors"
                    >
                        <MoveLeftIcon className="w-4 h-4 shrink-0" />
                        {backLabel}
                    </Link>
                )}
            </AnimateIcon>
        </div>
    );
}
