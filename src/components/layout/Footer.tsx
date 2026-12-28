"use client";

import React from "react";
import { ArrowUp, RotateCcw } from "lucide-react";
import { useAnimationConfig } from "../animations/LenisGsapProvider";
import { useWelcomeIntroState } from "./WelcomeIntro";
import { DEFAULT_SECTION_COPY, type SectionCopyConfig } from "@/lib/section-copy";

interface FooterProps {
  logoText: string;
  ownerName: string;
  socialLinks: Array<{ id: string; label: string; url: string; icon: string }>;
  hasExperience?: boolean;
  showArchive?: boolean;
  doodlesVisible: boolean;
  copy?: SectionCopyConfig["footer"];
  variant?: "light" | "dark";
}

/**
 * Minimalist Centered Footer supporting both Light Zone (subpages) and Dark Zone (homepage closing)
 */
export function Footer({
  logoText,
  ownerName,
  socialLinks,
  hasExperience = true,
  showArchive = true,
  doodlesVisible,
  copy,
  variant = "light",
}: FooterProps) {
  void logoText;
  void socialLinks;
  void hasExperience;
  void showArchive;
  void doodlesVisible;

  const c = copy ?? DEFAULT_SECTION_COPY.footer;
  const { scrollTo } = useAnimationConfig();
  const { replayIntro } = useWelcomeIntroState();
  const year = new Date().getFullYear();
  const isDark = variant === "dark";

  return (
    <footer className="relative z-10 w-full pb-[calc(2.5rem+env(safe-area-inset-bottom))]">
      <div className="page-container">
        <hr
          className={
            isDark ? "border-white/10 mb-8" : "border-zinc-200/90 mb-8"
          }
        />
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 text-center sm:text-left">
          <p className={isDark ? "text-sm text-zinc-400" : "text-sm text-zinc-500"}>
            &copy; {year}{" "}
            <button
              type="button"
              onClick={() => scrollTo(0)}
              className={
                isDark
                  ? "font-medium text-zinc-200 hover:text-[#60a5fa] hover:underline transition-colors"
                  : "font-medium text-zinc-700 hover:text-[#2c67ed] hover:underline transition-colors"
              }
            >
              {ownerName}&trade;
            </button>
            . All Rights Reserved.
          </p>

          <div className="flex items-center gap-3 sm:gap-5">
            <button
              type="button"
              onClick={replayIntro}
              className={
                isDark
                  ? "inline-flex items-center gap-1.5 min-h-[44px] px-2 text-sm font-medium text-zinc-400 hover:text-[#60a5fa] transition-colors"
                  : "inline-flex items-center gap-1.5 min-h-[44px] px-2 text-sm font-medium text-zinc-500 hover:text-[#2c67ed] transition-colors"
              }
            >
              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Replay Intro</span>
            </button>
            <button
              type="button"
              onClick={() => scrollTo(0)}
              className={
                isDark
                  ? "inline-flex items-center gap-1.5 min-h-[44px] px-2 text-sm font-medium text-zinc-400 hover:text-[#60a5fa] transition-colors"
                  : "inline-flex items-center gap-1.5 min-h-[44px] px-2 text-sm font-medium text-zinc-500 hover:text-[#2c67ed] transition-colors"
              }
            >
              <span>{c.backToTopLabel || "Back to top"}</span>
              <ArrowUp className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
}
