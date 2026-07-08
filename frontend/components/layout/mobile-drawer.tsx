"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Sheet, SheetContent, SheetTitle } from "@/components/ui/sheet";
import { ThemeToggle } from "@/components/theme-toggle";
import { MoveLeftIcon } from "@/components/animate-ui/icons/move-left";
import { cn } from "@/lib/utils";
import type { SidebarProps } from "./sidebar";

type MobileDrawerProps = Omit<SidebarProps, "onNavClick">;

export function MobileDrawer({
    title,
    logoHref,
    navItems,
    backHref = "/",
    backLabel = "Back",
    onBackClick,
}: MobileDrawerProps) {
    const [open, setOpen] = useState(false);
    const pathname = usePathname();
    const close = () => setOpen(false);

    return (
        <>
            {/* Sticky top bar */}
            <div className="md:hidden fixed top-0 inset-x-0 z-40 h-14 bg-background/80 backdrop-blur-sm border-b flex items-center justify-between px-4">
                <button
                    onClick={() => setOpen(true)}
                    aria-label="Open navigation"
                    className="p-2 -ml-1.5 rounded-md text-muted-foreground active:bg-muted/60 transition-colors"
                >
                    {open ? (
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                        </svg>
                    ) : (
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                        </svg>
                    )}
                </button>

                <Link href={logoHref} onClick={close} className="flex items-center gap-2 absolute left-1/2 -translate-x-1/2">
                    <span className="text-xl" role="img" aria-label="Convenience store">🏪</span>
                    <span className="text-base font-bold text-primary">{title}</span>
                </Link>

                <ThemeToggle />
            </div>

            {/* Drop-down sheet */}
            <Sheet open={open} onOpenChange={setOpen}>
                <SheetContent
                    side="top"
                    className="p-0 h-auto rounded-b-2xl overflow-hidden border-b shadow-xl"
                >
                    <SheetTitle className="sr-only">{title} navigation</SheetTitle>

                    <nav className="px-4 pt-16 pb-2 space-y-1">
                        {navItems.map((item) => {
                            const active = pathname === item.href;
                            return (
                                <Link
                                    key={item.name}
                                    href={item.href}
                                    onClick={close}
                                    className={cn(
                                        "flex items-center gap-4 px-4 py-4 rounded-xl text-lg font-medium transition-colors active:scale-[0.98]",
                                        active
                                            ? "sidebar-active"
                                            : "text-muted-foreground hover:bg-muted/50 hover:text-foreground"
                                    )}
                                >
                                    <item.icon className={cn("h-6 w-6 shrink-0", item.color)} />
                                    {item.name}
                                </Link>
                            );
                        })}
                    </nav>

                    <div className="border-t mt-2 mx-4 mb-4" />
                    {onBackClick ? (
                        <button
                            onClick={() => { close(); onBackClick(); }}
                            className="flex items-center gap-3 mx-4 mb-5 px-4 py-3.5 rounded-xl text-sm font-medium text-muted-foreground hover:bg-muted/50 hover:text-foreground transition-colors w-[calc(100%-2rem)]"
                        >
                            <MoveLeftIcon className="w-4 h-4 shrink-0" />
                            {backLabel}
                        </button>
                    ) : (
                        <Link
                            href={backHref}
                            onClick={close}
                            className="flex items-center gap-3 mx-4 mb-5 px-4 py-3.5 rounded-xl text-sm font-medium text-muted-foreground hover:bg-muted/50 hover:text-foreground transition-colors"
                        >
                            <MoveLeftIcon className="w-4 h-4 shrink-0" />
                            {backLabel}
                        </Link>
                    )}
                </SheetContent>
            </Sheet>
        </>
    );
}
