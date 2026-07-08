"use client";

import React, { useEffect, useRef } from "react";
import { useStyle } from "@/components/style/StyleProvider";
import { getBackgroundById } from "@/components/backgrounds/registry";
import { useTheme } from "next-themes";

export const GlobalBackground: React.FC = () => {
  const { backgroundId } = useStyle();
  const hostRef = useRef<HTMLDivElement | null>(null);
  const { resolvedTheme, setTheme } = useTheme();

  const entry = getBackgroundById(backgroundId);
  const Comp = (entry?.component ?? null) as React.ComponentType<Record<string, unknown>> | null;
  const compProps = (entry?.props ?? {}) as Record<string, unknown>;

  // Forward global pointer/touch events to the mounted background root element
  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;

    let raf = 0;
    let entered = false;

    const getTargets = (): HTMLElement[] => {
      const targets: HTMLElement[] = [];
      const direct = host.firstElementChild as HTMLElement | null;
      if (direct) targets.push(direct);
      const lights = host.querySelector("#lights") as HTMLElement | null;
      if (lights && !targets.includes(lights)) targets.push(lights);
      host.querySelectorAll("canvas").forEach((c) => targets.push(c as HTMLCanvasElement));
      return targets;
    };

    const dispatchEnter = () => {
      const evt = new MouseEvent("mouseenter", { bubbles: true, cancelable: true });
      getTargets().forEach((t) => t.dispatchEvent(evt));
    };

    const dispatchLeave = () => {
      const evt = new MouseEvent("mouseleave", { bubbles: true, cancelable: true });
      getTargets().forEach((t) => t.dispatchEvent(evt));
    };

    const dispatchMouse = (type: string, x: number, y: number, src: MouseEvent | Touch | null) => {
      const init: MouseEventInit = {
        bubbles: true,
        cancelable: true,
        clientX: x,
        clientY: y,
        button: src && 'button' in src ? (src as MouseEvent).button : 0,
      };
      const evt = new MouseEvent(type, init);
      getTargets().forEach((t) => t.dispatchEvent(evt));
    };

    const onMouseMove = (e: MouseEvent) => {
      if (!e.isTrusted) return; // avoid re-dispatch loops
      if (!entered) {
        dispatchEnter();
        entered = true;
      }
      if (raf) return;
      raf = requestAnimationFrame(() => {
        raf = 0;
        dispatchMouse("mousemove", e.clientX, e.clientY, e);
      });
    };
    const onMouseDown = (e: MouseEvent) => {
      if (!e.isTrusted) return;
      if (!entered) {
        dispatchEnter();
        entered = true;
      }
      dispatchMouse("mousedown", e.clientX, e.clientY, e);
    };
    const onMouseUp = (e: MouseEvent) => {
      if (!e.isTrusted) return;
      dispatchMouse("mouseup", e.clientX, e.clientY, e);
    };

    // Detect leaving the window to synthesize a mouseleave for backgrounds
    const onWindowMouseOut = (e: MouseEvent) => {
      if (!e.isTrusted) return;
      const to = e.relatedTarget as Node | null;
      if (to === null) {
        // left the window
        if (entered) {
          dispatchLeave();
          entered = false;
        }
      }
    };

    const onTouchMove = (e: TouchEvent) => {
      if (!e.isTrusted) return;
      const t = e.touches[0] || e.changedTouches[0];
      if (!t) return;
      if (raf) return;
      raf = requestAnimationFrame(() => {
        raf = 0;
        dispatchMouse("mousemove", t.clientX, t.clientY, t);
      });
    };
    const onTouchStart = (e: TouchEvent) => {
      if (!e.isTrusted) return;
      const t = e.touches[0];
      if (!t) return;
      if (!entered) {
        dispatchEnter();
        entered = true;
      }
      dispatchMouse("mousedown", t.clientX, t.clientY, t);
    };
    const onTouchEnd = (e: TouchEvent) => {
      if (!e.isTrusted) return;
      const t = e.changedTouches[0];
      if (!t) return;
      dispatchMouse("mouseup", t.clientX, t.clientY, t);
      if (entered) {
        dispatchLeave();
        entered = false;
      }
    };

    window.addEventListener("mousemove", onMouseMove);
    window.addEventListener("mousedown", onMouseDown);
    window.addEventListener("mouseup", onMouseUp);
    window.addEventListener("mouseout", onWindowMouseOut);
    window.addEventListener("touchmove", onTouchMove, { passive: true });
    window.addEventListener("touchstart", onTouchStart, { passive: true });
    window.addEventListener("touchend", onTouchEnd, { passive: true });

    return () => {
      if (raf) cancelAnimationFrame(raf);
      window.removeEventListener("mousemove", onMouseMove);
      window.removeEventListener("mousedown", onMouseDown);
      window.removeEventListener("mouseup", onMouseUp);
      window.removeEventListener("mouseout", onWindowMouseOut);
      window.removeEventListener("touchmove", onTouchMove);
      window.removeEventListener("touchstart", onTouchStart);
      window.removeEventListener("touchend", onTouchEnd);
    };
  }, [entry?.id]);

  // If a background requires a specific theme (light/dark), enforce it.
  useEffect(() => {
    if (!entry || entry.id === "none") return;
    if (!entry.requiredTheme) return;
    if (resolvedTheme && entry.requiredTheme !== resolvedTheme) {
      // Force switch to the required theme so the background displays correctly.
      setTheme(entry.requiredTheme);
    }
  }, [entry, resolvedTheme, setTheme]);

  // Force backgrounds that rely on window resize to recenter after mount and on theme changes
  useEffect(() => {
    // No background or none: nothing to do
    if (!entry || entry.id === "none") return;
    const fireResize = () => window.dispatchEvent(new Event("resize"));
    const raf1 = requestAnimationFrame(fireResize);
    const t1 = window.setTimeout(fireResize, 120);
    const t2 = window.setTimeout(fireResize, 400);
    return () => {
      cancelAnimationFrame(raf1);
      clearTimeout(t1);
      clearTimeout(t2);
    };
  }, [entry, resolvedTheme]);

  if (!entry || entry.id === "none" || !Comp) return null;

  return (
    <div ref={hostRef} className="fixed inset-0 -z-10 overflow-hidden pointer-events-none" aria-hidden>
      {/* Background fills the viewport area excluding the sidebar on md+ */}
      <Comp {...compProps} />
    </div>
  );
};
