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
}

/**
 * Minimalist Centered Light-Zone Footer (matching reference aesthetic)
 */
export function Footer({
  logoText,
  ownerName,
  socialLinks,
  hasExperience = true,
  showArchive = true,
  doodlesVisible,
  copy,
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

  return (
    <footer className="relative z-10 w-full pb-10">
      <div className="page-container">
        <hr className="border-zinc-200/90 mb-8" />
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 text-center sm:text-left">
          <p className="text-sm text-zinc-500">
            &copy; {year}{" "}
            <button
              type="button"
              onClick={() => scrollTo(0)}
              className="font-medium text-zinc-700 hover:text-[#2c67ed] hover:underline transition-colors"
            >
              {ownerName}&trade;
            </button>
            . All Rights Reserved.
          </p>

          <div className="flex items-center gap-5">
            <button
              type="button"
              onClick={replayIntro}
              className="inline-flex items-center gap-1.5 text-sm font-medium text-zinc-500 hover:text-[#2c67ed] transition-colors"
            >
              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Replay Intro</span>
            </button>
            <button
              type="button"
              onClick={() => scrollTo(0)}
              className="inline-flex items-center gap-1.5 text-sm font-medium text-zinc-500 hover:text-[#2c67ed] transition-colors"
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
