import React, { createContext, useContext, useEffect, useMemo, useState } from "react";

export type NudaThemeId = "mono" | "lavender" | "rose" | "mint" | "sky";
export type NudaColorMode = "system" | "light" | "dark";

export interface NudaPaletteTokens {
  primary: string;
  primarySoft: string;
  primaryText: string;
  accent: string;
  bgFrom: string;
  bgVia: string;
  bgTo: string;
  orb1: string;
  orb2: string;
  orb3: string;
  ring: string;
}

export interface NudaThemePreset {
  id: NudaThemeId;
  name: string;
  dotGradient: string;
  light: NudaPaletteTokens;
  dark: NudaPaletteTokens;
}

export const NUDA_THEMES: Record<NudaThemeId, NudaThemePreset> = {
  mono: {
    id: "mono",
    name: "极简白",
    dotGradient: "linear-gradient(135deg, #e2e8f0 0%, #334155 100%)",
    light: {
      primary: "#18181b",
      primarySoft: "rgba(24, 24, 27, 0.08)",
      primaryText: "#ffffff",
      accent: "#3f3f46",
      bgFrom: "#f3f5f9",
      bgVia: "#eef1f7",
      bgTo: "#e6ebf3",
      orb1: "rgba(100, 116, 139, 0.22)",
      orb2: "rgba(148, 163, 184, 0.30)",
      orb3: "rgba(71, 85, 105, 0.14)",
      ring: "#18181b",
    },
    dark: {
      primary: "#f4f4f5",
      primarySoft: "rgba(244, 244, 245, 0.14)",
      primaryText: "#09090b",
      accent: "#a1a1aa",
      bgFrom: "#09090b",
      bgVia: "#111113",
      bgTo: "#18181b",
      orb1: "rgba(161, 161, 170, 0.16)",
      orb2: "rgba(82, 82, 91, 0.22)",
      orb3: "rgba(228, 228, 231, 0.08)",
      ring: "#f4f4f5",
    },
  },
  lavender: {
    id: "lavender",
    name: "淡紫",
    dotGradient: "linear-gradient(135deg, #c4b5fd 0%, #6d28d9 100%)",
    light: {
      primary: "#7c3aed",
      primarySoft: "rgba(124, 58, 237, 0.10)",
      primaryText: "#ffffff",
      accent: "#8b5cf6",
      bgFrom: "#f5f3ff",
      bgVia: "#faf8ff",
      bgTo: "#ede9fe",
      orb1: "rgba(167, 139, 250, 0.32)",
      orb2: "rgba(196, 181, 253, 0.36)",
      orb3: "rgba(124, 58, 237, 0.16)",
      ring: "#7c3aed",
    },
    dark: {
      primary: "#a78bfa",
      primarySoft: "rgba(167, 139, 250, 0.16)",
      primaryText: "#0f0a1e",
      accent: "#c4b5fd",
      bgFrom: "#0c0a15",
      bgVia: "#120f20",
      bgTo: "#17122a",
      orb1: "rgba(139, 92, 246, 0.24)",
      orb2: "rgba(109, 40, 217, 0.18)",
      orb3: "rgba(196, 181, 253, 0.10)",
      ring: "#a78bfa",
    },
  },
  rose: {
    id: "rose",
    name: "柔粉",
    dotGradient: "linear-gradient(135deg, #fda4af 0%, #e11d48 100%)",
    light: {
      primary: "#e11d48",
      primarySoft: "rgba(225, 29, 72, 0.10)",
      primaryText: "#ffffff",
      accent: "#f43f5e",
      bgFrom: "#fff1f2",
      bgVia: "#fff7f8",
      bgTo: "#ffe4e6",
      orb1: "rgba(251, 113, 133, 0.28)",
      orb2: "rgba(253, 164, 175, 0.34)",
      orb3: "rgba(225, 29, 72, 0.14)",
      ring: "#e11d48",
    },
    dark: {
      primary: "#fb7185",
      primarySoft: "rgba(251, 113, 133, 0.16)",
      primaryText: "#1c080d",
      accent: "#fda4af",
      bgFrom: "#140a0d",
      bgVia: "#1b0d12",
      bgTo: "#221017",
      orb1: "rgba(244, 63, 94, 0.22)",
      orb2: "rgba(190, 18, 60, 0.18)",
      orb3: "rgba(253, 164, 175, 0.10)",
      ring: "#fb7185",
    },
  },
  mint: {
    id: "mint",
    name: "青绿",
    dotGradient: "linear-gradient(135deg, #6ee7b7 0%, #059669 100%)",
    light: {
      primary: "#059669",
      primarySoft: "rgba(5, 150, 105, 0.10)",
      primaryText: "#ffffff",
      accent: "#10b981",
      bgFrom: "#ecfdf5",
      bgVia: "#f4fdf9",
      bgTo: "#d1fae5",
      orb1: "rgba(52, 211, 153, 0.28)",
      orb2: "rgba(110, 231, 183, 0.34)",
      orb3: "rgba(5, 150, 105, 0.14)",
      ring: "#059669",
    },
    dark: {
      primary: "#34d399",
      primarySoft: "rgba(52, 211, 153, 0.16)",
      primaryText: "#041b13",
      accent: "#6ee7b7",
      bgFrom: "#07130f",
      bgVia: "#0b1b15",
      bgTo: "#0f231b",
      orb1: "rgba(16, 185, 129, 0.22)",
      orb2: "rgba(5, 150, 105, 0.18)",
      orb3: "rgba(110, 231, 183, 0.10)",
      ring: "#34d399",
    },
  },
  sky: {
    id: "sky",
    name: "晴蓝",
    dotGradient: "linear-gradient(135deg, #7dd3fc 0%, #0284c7 100%)",
    light: {
      primary: "#0284c7",
      primarySoft: "rgba(2, 132, 199, 0.10)",
      primaryText: "#ffffff",
      accent: "#0ea5e9",
      bgFrom: "#f0f9ff",
      bgVia: "#f6fbff",
      bgTo: "#e0f2fe",
      orb1: "rgba(56, 189, 248, 0.28)",
      orb2: "rgba(125, 211, 252, 0.34)",
      orb3: "rgba(2, 132, 199, 0.14)",
      ring: "#0284c7",
    },
    dark: {
      primary: "#38bdf8",
      primarySoft: "rgba(56, 189, 248, 0.16)",
      primaryText: "#051622",
      accent: "#7dd3fc",
      bgFrom: "#07111a",
      bgVia: "#0b1824",
      bgTo: "#0f2030",
      orb1: "rgba(14, 165, 233, 0.22)",
      orb2: "rgba(2, 132, 199, 0.18)",
      orb3: "rgba(125, 211, 252, 0.10)",
      ring: "#38bdf8",
    },
  },
};

export const NUDA_THEME_LIST: NudaThemePreset[] = Object.values(NUDA_THEMES);

const THEME_STORAGE_KEY = "nuda_site_theme_v2";
const MODE_STORAGE_KEY = "nuda_site_mode_v2";

interface ThemeContextValue {
  themeId: NudaThemeId;
  themeObj: NudaThemePreset;
  colorMode: NudaColorMode;
  isDark: boolean;
  palette: NudaPaletteTokens;
  setThemeId: (id: NudaThemeId) => void;
  setColorMode: (mode: NudaColorMode) => void;
  toggleDark: () => void;
}

const ThemeContext = createContext<ThemeContextValue | null>(null);

function normalizeSavedTheme(raw: string | null): NudaThemeId {
  if (!raw) return "rose";
  if (raw in NUDA_THEMES) return raw as NudaThemeId;
  if (raw === "white") return "mono";
  if (raw === "pink") return "rose";
  if (raw === "green") return "mint";
  if (raw === "blue") return "sky";
  return "rose";
}

function readInitialTheme(): NudaThemeId {
  try {
    return normalizeSavedTheme(window.localStorage.getItem(THEME_STORAGE_KEY));
  } catch {
    return "rose";
  }
}

function readInitialColorMode(): NudaColorMode {
  try {
    const saved = window.localStorage.getItem(MODE_STORAGE_KEY);
    if (saved === "light" || saved === "dark" || saved === "system") return saved;
  } catch {
    // ignore
  }
  return "system";
}

function readSystemDark(): boolean {
  if (typeof window !== "undefined" && window.matchMedia) {
    return window.matchMedia("(prefers-color-scheme: dark)").matches;
  }
  return false;
}

export const ThemeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [themeId, setThemeId] = useState<NudaThemeId>(readInitialTheme);
  const [colorMode, setColorMode] = useState<NudaColorMode>(readInitialColorMode);
  const [systemDark, setSystemDark] = useState<boolean>(readSystemDark);

  useEffect(() => {
    if (typeof window === "undefined" || !window.matchMedia) return;
    const mql = window.matchMedia("(prefers-color-scheme: dark)");
    const onChange = (e: MediaQueryListEvent) => setSystemDark(e.matches);
    setSystemDark(mql.matches);
    mql.addEventListener("change", onChange);
    return () => mql.removeEventListener("change", onChange);
  }, []);

  const isDark = colorMode === "system" ? systemDark : colorMode === "dark";

  const themeObj = NUDA_THEMES[themeId] ?? NUDA_THEMES.rose;
  const palette = isDark ? themeObj.dark : themeObj.light;

  useEffect(() => {
    const root = document.documentElement;
    root.setAttribute("data-theme", themeId);
    root.setAttribute("data-mode", isDark ? "dark" : "light");
    root.classList.toggle("dark", isDark);
    root.style.setProperty("--primary", palette.primary);
    root.style.setProperty("--on-primary", palette.primaryText);
    root.style.setProperty("--primary-soft", palette.primarySoft);
    root.style.setProperty("--primary-border", `${palette.primary}38`);
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, themeId);
      window.localStorage.setItem(MODE_STORAGE_KEY, colorMode);
    } catch {
      // ignore
    }
  }, [themeId, colorMode, isDark, palette]);

  const value = useMemo<ThemeContextValue>(
    () => ({
      themeId,
      themeObj,
      colorMode,
      isDark,
      palette,
      setThemeId,
      setColorMode,
      toggleDark: () => setColorMode(isDark ? "light" : "dark"),
    }),
    [themeId, themeObj, colorMode, isDark, palette],
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
};

export function useNudaTheme(): ThemeContextValue {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error("useNudaTheme must be used inside ThemeProvider");
  return ctx;
}
