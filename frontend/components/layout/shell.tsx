/**
 * SectionShell — shared responsive layout for the konbini hub.
 * Desktop: fixed left sidebar (18rem) + scrollable main with matching offset.
 * Mobile: hidden sidebar + sticky top bar + slide-in Sheet drawer.
 */

import { MobileDrawer } from "./mobile-drawer";
import { Sidebar, type SidebarProps } from "./sidebar";

const SIDEBAR_W = "18rem";

type SectionShellProps = SidebarProps & {
    children: React.ReactNode;
};

export function SectionShell({ children, ...sidebar }: SectionShellProps) {
    return (
        <div
            className="h-[100dvh] overflow-hidden"
            style={{ "--sw": SIDEBAR_W } as React.CSSProperties}
        >
            {/* Desktop sidebar */}
            <aside className="hidden md:flex md:flex-col md:fixed inset-y-0 left-0 z-30 w-[var(--sw)]">
                <Sidebar {...sidebar} />
            </aside>

            {/* Mobile top bar + sheet drawer */}
            <MobileDrawer {...sidebar} />

            {/* Main content */}
            <main className="md:pl-[var(--sw)] pt-14 md:pt-0 h-full overflow-y-auto">
                {children}
            </main>
        </div>
    );
}
