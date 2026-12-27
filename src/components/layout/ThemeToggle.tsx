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
        "w-10 h-10 rounded-[3px] border border-ink/15 bg-paper text-ink flex items-center justify-center hover:border-accent hover:text-accent transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-accent [&_svg]:w-4 [&_svg]:h-4",
        className
      )}
    />
  );
}
