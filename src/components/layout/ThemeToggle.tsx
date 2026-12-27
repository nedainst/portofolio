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
      duration={460}
      fromCenter={false}
      theme={theme}
      onThemeChange={setTheme}
      aria-label="Toggle light and dark theme"
      className={cn(
        "w-10 h-10 inline-flex items-center justify-center text-muted hover:text-ink transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-ink [&_svg]:w-[17px] [&_svg]:h-[17px]",
        className
      )}
    />
  );
}
