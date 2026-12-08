"use client";

import React from "react";
import { AnimatedThemeToggler } from "@/components/ui/animated-theme-toggler";
import { usePortfolioTheme } from "./ThemeProvider";
import { cn } from "@/lib/utils";

export function ThemeToggle({ className }: { className?: string }) {
  const { theme, setTheme } = usePortfolioTheme();

  return (
    <AnimatedThemeToggler
      variant="circle"
      duration={500}
      fromCenter={false}
      theme={theme}
      onThemeChange={setTheme}
      aria-label="Toggle light and dark theme"
      className={cn(
        "w-11 h-11 rounded-full border border-ink/20 bg-paper text-ink flex items-center justify-center hover:border-ink hover:bg-lavender/50 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-accent [&_svg]:w-4 [&_svg]:h-4",
        className
      )}
    />
  );
}
