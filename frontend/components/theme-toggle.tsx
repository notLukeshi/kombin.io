"use client";

import { useEffect, useState } from "react";
import { Moon, Sun, Ban } from "lucide-react";
import { useTheme } from "next-themes";
import { Button } from "@/components/ui/button";
import { useStyle } from "@/components/style/StyleProvider";
import { getBackgroundById } from "@/components/backgrounds/registry";

export function ThemeToggle() {
  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);
  const { backgroundId } = useStyle();
  const bgEntry = getBackgroundById(backgroundId);
  const isThemeForced = !!bgEntry?.requiredTheme;

  useEffect(() => { setMounted(true); }, []);
  if (!mounted) return null;

  if (isThemeForced) {
    return (
      <Button variant="outline" size="icon" disabled aria-label="Theme locked by background">
        <Ban className="h-4 w-4" />
      </Button>
    );
  }

  return (
    <Button
      variant="outline"
      size="icon"
      onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
      aria-label="Toggle theme"
    >
      {theme === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
    </Button>
  );
}
