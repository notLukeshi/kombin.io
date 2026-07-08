"use client";

import React, { createContext, useContext, useEffect, useMemo, useState } from "react";
import { BACKGROUNDS } from "@/components/backgrounds/registry";
import { THEMES, getThemeById } from "@/components/style/themes";

export type StyleState = {
  backgroundId: string;
  themeId: string;
};

export type StyleContextValue = StyleState & {
  setBackgroundId: (id: string) => void;
  setThemeId: (id: string) => void;
  backgrounds: typeof BACKGROUNDS;
  themes: typeof THEMES;
  reloadTheme: () => void;
};

const StyleContext = createContext<StyleContextValue | null>(null);

const STORAGE_KEY = "aurora.style.preferences";
const THEME_LINK_ID = "dynamic-theme-css";

function applyTheme(themeId: string) {
  if (typeof window === "undefined") return;
  const theme = getThemeById(themeId);
  const existing = document.getElementById(THEME_LINK_ID) as HTMLLinkElement | null;
  if (!theme || !theme.href) {
    if (existing && existing.parentNode) {
      existing.parentNode.removeChild(existing);
    }
    return;
  }
  if (existing) {
    if (existing.href.endsWith(theme.href)) {
      return; // already applied
    }
    existing.href = theme.href;
    return;
  }
  const link = document.createElement("link");
  link.id = THEME_LINK_ID;
  link.rel = "stylesheet";
  link.href = theme.href;
  document.head.appendChild(link);
}

export function StyleProvider({ children }: { children: React.ReactNode }) {
  const [backgroundId, setBackgroundId] = useState<string>("none");
  const [themeId, setThemeId] = useState<string>("default");

  // hydrate from localStorage
  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<StyleState>;
        if (parsed.backgroundId) setBackgroundId(parsed.backgroundId);
        if (parsed.themeId) setThemeId(parsed.themeId);
      }
    } catch {
      // ignore
    }
  }, []);

  // persist
  useEffect(() => {
    const payload: StyleState = { backgroundId, themeId };
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch {
      // ignore
    }
  }, [backgroundId, themeId]);

  // apply theme on change
  useEffect(() => {
    applyTheme(themeId);
  }, [themeId]);

  const value: StyleContextValue = useMemo(
    () => ({
      backgroundId,
      themeId,
      setBackgroundId,
      setThemeId,
      backgrounds: BACKGROUNDS,
      themes: THEMES,
      reloadTheme: () => applyTheme(themeId),
    }),
    [backgroundId, themeId]
  );

  return <StyleContext.Provider value={value}>{children}</StyleContext.Provider>;
}

export function useStyle() {
  const ctx = useContext(StyleContext);
  if (!ctx) throw new Error("useStyle must be used within a StyleProvider");
  return ctx;
}
