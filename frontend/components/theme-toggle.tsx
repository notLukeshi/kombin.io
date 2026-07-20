"use client";

import { useEffect, useState } from "react";
import { flushSync } from "react-dom";
import { Moon, Sun, Ban } from "lucide-react";
import { motion } from "framer-motion";
import { useTheme } from "next-themes";
import { Button } from "@/components/ui/button";
import { useStyle } from "@/components/style/StyleProvider";
import { getBackgroundById } from "@/components/backgrounds/registry";
import { useIsMobile } from "@/hooks/use-mobile";

type Direction = "ltr" | "rtl" | "ttb" | "btt";

function getClipKeyframes(direction: Direction): [string, string] {
  switch (direction) {
    case "ltr":
      return ["inset(0 100% 0 0)", "inset(0 0 0 0)"];
    case "rtl":
      return ["inset(0 0 0 100%)", "inset(0 0 0 0)"];
    case "ttb":
      return ["inset(0 0 100% 0)", "inset(0 0 0 0)"];
    case "btt":
      return ["inset(100% 0 0 0)", "inset(0 0 0 0)"];
  }
}

interface ViewTransition {
  ready: Promise<void>;
  finished: Promise<void>;
  updateCallbackDone: Promise<void>;
}

export function ThemeToggle() {
  const { theme, resolvedTheme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);
  const { backgroundId } = useStyle();
  const bgEntry = getBackgroundById(backgroundId);
  const isThemeForced = !!bgEntry?.requiredTheme;
  const isMobile = useIsMobile();

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return null;
  }

  if (isThemeForced) {
    return (
      <Button variant="outline" size="icon" disabled aria-label="Theme locked by background">
        <Ban className="h-4 w-4" />
      </Button>
    );
  }

  const isDark = (theme === "system" ? resolvedTheme : theme) === "dark";
  const nextTheme = isDark ? "light" : "dark";
  const direction: Direction = isMobile
    ? isDark
      ? "btt"
      : "ttb"
    : isDark
      ? "rtl"
      : "ltr";
  const travel = isMobile ? "y" : "x";

  const handleToggle = async () => {
    const doc = document as Document & {
      startViewTransition?: (callback: () => void) => ViewTransition;
    };

    if (!doc.startViewTransition) {
      setTheme(nextTheme);
      return;
    }

    const transition = doc.startViewTransition(() => {
      flushSync(() => {
        setTheme(nextTheme);
        document.documentElement.classList.toggle("dark", nextTheme === "dark");
      });
    });

    await transition.ready;

    const [fromClip, toClip] = getClipKeyframes(direction);
    document.documentElement.animate(
      { clipPath: [fromClip, toClip] },
      {
        duration: 700,
        easing: "ease-in-out",
        pseudoElement: "::view-transition-new(root)",
      },
    );

    // Animate the button's new snapshot with the same spring-like motion that
    // Framer Motion would produce, so the icon swap is visible DURING the wipe
    // (the live DOM is hidden during view transitions, so Framer Motion alone
    // wouldn't be visible — we must animate the pseudo-element).
    const goingDark = nextTheme === "dark";
    const travelAxis = isMobile ? "translateY" : "translateX";
    const startOffset = goingDark ? -18 : 18;
    const startRotate = goingDark ? -35 : 35;
    document.documentElement.animate(
      {
        transform: [
          `${travelAxis}(${startOffset}px) rotate(${startRotate}deg) scale(0.62)`,
          `${travelAxis}(0px) rotate(0deg) scale(1)`,
        ],
        opacity: [0, 1],
      },
      {
        duration: 300,
        // Approximates the Framer Motion spring (stiffness 520, damping 30,
        // mass 0.65) — underdamped with a small overshoot.
        easing: "cubic-bezier(0.34, 1.56, 0.64, 1)",
        pseudoElement: "::view-transition-new(theme-toggle-button)",
      },
    );
  };

  return (
    <Button
      variant="outline"
      size="icon"
      onClick={handleToggle}
      aria-label="Toggle theme"
      className="relative h-10 w-10 overflow-hidden rounded-md [view-transition-name:theme-toggle-button]"
    >
      <motion.span
        key={isDark ? "dark" : "light"}
        initial={{
          [travel]: isDark ? -18 : 18,
          opacity: 0,
          rotate: isDark ? -35 : 35,
          scale: 0.62,
        }}
        animate={{ x: 0, y: 0, opacity: 1, rotate: 0, scale: 1 }}
        transition={{ type: "spring", stiffness: 520, damping: 30, mass: 0.65 }}
        className="flex items-center justify-center"
      >
        {isDark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
      </motion.span>
    </Button>
  );
}
