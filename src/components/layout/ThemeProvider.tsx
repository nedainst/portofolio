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
  theme: "light",
  toggleTheme: () => {},
  setTheme: () => {},
});

export function usePortfolioTheme() {
  return useContext(ThemeContext);
}

const useIsomorphicLayoutEffect =
  typeof window !== "undefined" ? useLayoutEffect : useEffect;

export function ThemeProvider({
  children,
  settings,
}: {
  children: React.ReactNode;
  settings: ThemeSettingsInput;
}) {
  const router = useRouter();
  const [theme, setThemeState] = useState<"light" | "dark">(
    settings.defaultTheme === "dark" ? "dark" : "light"
  );

  const applyThemeTokens = useCallback(
    (targetTheme: "light" | "dark") => {
      if (typeof document === "undefined") return;
      const root = document.documentElement;
      if (targetTheme === "dark") {
        root.classList.add("dark");
        root.style.setProperty("--bg-canvas", settings.darkBackground);
        root.style.setProperty("--bg-paper", settings.darkPaper || "#17171D");
        root.style.setProperty("--fg-primary", settings.darkPrimary);
        root.style.setProperty("--fg-muted", settings.darkMuted || "#9C9CAA");
        root.style.setProperty("--accent-primary", settings.darkAccent);
        root.style.setProperty(
          "--accent-secondary",
          settings.darkSecondary || "#EB7C4E"
        );
        root.style.setProperty(
          "--accent-lavender",
          settings.darkLavender || "#292244"
        );
        root.style.setProperty("--border-ink", settings.darkPrimary);
      } else {
        root.classList.remove("dark");
        root.style.setProperty("--bg-canvas", settings.lightBackground);
        root.style.setProperty("--bg-paper", settings.lightPaper || "#FDFBF5");
        root.style.setProperty("--fg-primary", settings.lightPrimary);
        root.style.setProperty("--fg-muted", settings.lightMuted || "#5B5B67");
        root.style.setProperty("--accent-primary", settings.lightAccent);
        root.style.setProperty(
          "--accent-secondary",
          settings.lightSecondary || "#D95D2B"
        );
        root.style.setProperty(
          "--accent-lavender",
          settings.lightLavender || "#DCD4FF"
        );
        root.style.setProperty("--border-ink", settings.lightPrimary);
      }
      root.style.setProperty(
        "--texture-opacity",
        String(Math.max(0, Math.min(0.12, settings.textureIntensity / 1000)))
      );
      root.style.setProperty("--card-radius", `${settings.roundedness}px`);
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

  // Hidden keyboard shortcut Ctrl + Shift + K -> /studio
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.shiftKey && e.key.toLowerCase() === "k") {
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
