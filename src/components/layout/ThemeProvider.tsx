"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useLayoutEffect,
  useState,
} from "react";
import { useRouter } from "next/navigation";

interface ThemeSettingsInput {
  defaultTheme: string;
  lightPrimary: string;
  lightAccent: string;
  lightBackground: string;
  lightPaper?: string;
  lightMuted?: string;
  lightSecondary?: string;
  lightLavender?: string;
  darkPrimary: string;
  darkAccent: string;
  darkBackground: string;
  darkPaper?: string;
  darkMuted?: string;
  darkSecondary?: string;
  darkLavender?: string;
  textureIntensity: number;
  roundedness: number;
}

interface ThemeContextValue {
  theme: "light" | "dark";
  toggleTheme: () => void;
  setTheme: (t: "light" | "dark") => void;
}

const ThemeContext = createContext<ThemeContextValue>({
  theme: "dark",
  toggleTheme: () => {},
  setTheme: () => {},
});

export function usePortfolioTheme() {
  return useContext(ThemeContext);
}

const useIsomorphicLayoutEffect =
  typeof window !== "undefined" ? useLayoutEffect : useEffect;

/**
 * Legacy seeded default colors from pre-redesign versions.
 * When a CMS record still carries one of these legacy defaults, we seamlessly resolve
 * it to the unified Swiss-Cinematic palette (#0A0A0A / #F1F0EC / #A58B69), while
 * preserving any deliberate custom color the owner chooses in /studio.
 */
const LEGACY_SEEDED_TOKENS = new Set([
  "#1a1a20",
  "#2b59ff",
  "#f6f3eb",
  "#fdfbf5",
  "#5b5b67",
  "#d95d2b",
  "#dcd4ff",
  "#f3f0e8",
  "#9d7bff",
  "#101014",
  "#17171d",
  "#9c9caa",
  "#eb7c4e",
  "#292244",
  "#c94a22",
  "#e85d32",
  "#f6f2ea",
  "#fbf8f2",
  "#161513",
  "#5f5a52",
  "#0e0d0c",
  "#f2ece1",
  "#9a948a",
  "#625d56",
  "#9e988e",
  "#9e3616",
  "#0a0a0a",
  "#151515",
  "#f1f0ec",
  "#929292",
  "#a58b69",
  "#8c7356",
  "#5f5d58",
  "#111111",
  "#ffffff",
  "#080808",
  "#f2f2f0",
  "#8a8a86",
  "#f5f5f3",
  "#0d0d0d",
  "#62625e",
]);

function resolvePaletteToken(
  raw: string | undefined,
  swissDefault: string
): string {
  const clean = (raw || "").trim();
  if (!clean || LEGACY_SEEDED_TOKENS.has(clean.toLowerCase())) {
    return swissDefault;
  }
  return clean;
}

export function ThemeProvider({
  children,
  settings,
}: {
  children: React.ReactNode;
  settings: ThemeSettingsInput;
}) {
  const router = useRouter();
  const [theme, setThemeState] = useState<"light" | "dark">("dark");

  const applyThemeTokens = useCallback(
    (targetTheme: "light" | "dark") => {
      if (typeof document === "undefined") return;
      const root = document.documentElement;
      if (targetTheme === "dark") {
        root.classList.add("dark");
        const bg = resolvePaletteToken(settings.darkBackground, "#030712");
        const paper = resolvePaletteToken(settings.darkPaper, "#0b1120");
        const primary = resolvePaletteToken(settings.darkPrimary, "#f0f0ff");
        const muted = resolvePaletteToken(settings.darkMuted, "#a1a1aa");
        const accent = resolvePaletteToken(settings.darkAccent, "#2c67ed");
        root.style.setProperty("--bg-canvas", bg);
        root.style.setProperty("--bg-paper", paper);
        root.style.setProperty("--bg-surface-2", "#111827");
        root.style.setProperty("--fg-primary", primary);
        root.style.setProperty("--fg-muted", muted);
        root.style.setProperty("--accent-primary", accent);
        root.style.setProperty("--accent-secondary", "#1d4ed8");
        root.style.setProperty("--accent-lavender", "#111c3a");
        root.style.setProperty("--border-ink", primary);
      } else {
        root.classList.remove("dark");
        const bg = resolvePaletteToken(settings.lightBackground, "#fafafa");
        const paper = resolvePaletteToken(settings.lightPaper, "#ffffff");
        const primary = resolvePaletteToken(settings.lightPrimary, "#09090b");
        const muted = resolvePaletteToken(settings.lightMuted, "#71717a");
        const accent = resolvePaletteToken(settings.lightAccent, "#2c67ed");
        root.style.setProperty("--bg-canvas", bg);
        root.style.setProperty("--bg-paper", paper);
        root.style.setProperty("--bg-surface-2", "#f4f4f5");
        root.style.setProperty("--fg-primary", primary);
        root.style.setProperty("--fg-muted", muted);
        root.style.setProperty("--accent-primary", accent);
        root.style.setProperty("--accent-secondary", "#1d4ed8");
        root.style.setProperty("--accent-lavender", "#eff4ff");
        root.style.setProperty("--border-ink", primary);
      }
      root.style.setProperty(
        "--texture-opacity",
        String(Math.max(0, Math.min(0.05, settings.textureIntensity / 1600)))
      );
      root.style.setProperty("--card-radius", "16px");
    },
    [settings]
  );

  useEffect(() => {
    const saved = localStorage.getItem("portfolio_theme");
    if (saved === "light" || saved === "dark") {
      setThemeState(saved);
      applyThemeTokens(saved);
    }
  }, [applyThemeTokens]);

  useIsomorphicLayoutEffect(() => {
    applyThemeTokens(theme);
  }, [theme, applyThemeTokens]);

  // Preserved hidden studio shortcut: Ctrl + Shift + K -> /studio
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (
        (e.ctrlKey || e.metaKey) &&
        e.shiftKey &&
        e.key.toLowerCase() === "k"
      ) {
        e.preventDefault();
        router.push("/studio");
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [router]);

  const setTheme = useCallback(
    (t: "light" | "dark") => {
      applyThemeTokens(t);
      setThemeState(t);
      try {
        localStorage.setItem("portfolio_theme", t);
      } catch {
        // Ignore storage errors
      }
    },
    [applyThemeTokens]
  );

  const toggleTheme = useCallback(() => {
    setTheme(theme === "light" ? "dark" : "light");
  }, [theme, setTheme]);

  return (
    <ThemeContext.Provider value={{ theme, toggleTheme, setTheme }}>
      {children}
    </ThemeContext.Provider>
  );
}
