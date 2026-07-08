"use client";

import { useEffect, useState } from "react";
import { Moon, Sun, Ban } from "lucide-react";
import { useTheme } from "next-themes";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { useStyle } from "@/components/style/StyleProvider";
import { getBackgroundById } from "@/components/backgrounds/registry";
import { useIsMobile } from "@/hooks/use-mobile";

export function ThemeToggle() {
  const { theme, resolvedTheme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);
  const { backgroundId } = useStyle();
  const bgEntry = getBackgroundById(backgroundId);
  const isThemeForced = !!bgEntry?.requiredTheme;
  const isMobile = useIsMobile();

  useEffect(() => { setMounted(true); }, []);
  if (!mounted) return null;

  if (isThemeForced) {
    return (
      <Button variant="outline" size="icon" disabled aria-label="Theme locked by background">
        <Ban className="h-4 w-4" />
      </Button>
    );
  }

  const isDark = (theme === "system" ? resolvedTheme : theme) === "dark";
  const travel = isMobile ? "y" : "x";

  return (
    <Button
      variant="outline"
      size="icon"
      onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
      aria-label="Toggle theme"
      className="relative h-10 w-10 overflow-hidden rounded-md"
    >
      <motion.span
        key={isDark ? "dark" : "light"}
        initial={{ [travel]: isDark ? -18 : 18, opacity: 0, rotate: isDark ? -35 : 35, scale: 0.62 }}
        animate={{ x: 0, y: 0, opacity: 1, rotate: 0, scale: 1 }}
        transition={{ type: "spring", stiffness: 520, damping: 30, mass: 0.65 }}
        className="flex items-center justify-center"
      >
        {isDark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
      </motion.span>
    </Button>
  );
}
