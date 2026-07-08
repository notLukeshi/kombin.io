export type ThemeEntry = { id: string; name: string; href?: string };

export const THEMES: ThemeEntry[] = [{ id: "default", name: "Default" }];

export function getThemeById(id: string) {
  return THEMES.find((t) => t.id === id);
}
