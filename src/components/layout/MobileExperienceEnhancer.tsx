"use client";

import React, { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Monitor, X } from "lucide-react";
import { useWelcomeIntroState } from "./WelcomeIntro";
import { useAnimationConfig } from "../animations/LenisGsapProvider";

const REMINDER_DISMISSED_KEY = "portfolio_mobile_desktop_reminder_dismissed_v1";

/**
 * Mobile-focused liveliness + friendly desktop reminder:
 * 1. Razor-thin GPU-composited scroll progress bar along the top edge on mobile/tablet
 * 2. Dismissible floating reminder pill above the Mobile Dock:
 *    "jangan komplain web nya kaku, kalau experience mau lebih, buka lewat desktop ya ;)"
 */
export function MobileExperienceEnhancer() {
  const { introActive } = useWelcomeIntroState();
  const { reducedMotion } = useAnimationConfig();
  const progressRef = useRef<HTMLDivElement>(null);
  const [showReminder, setShowReminder] = useState(false);

  // Smooth GPU-composited scroll progress bar (mobile & tablet)
  useEffect(() => {
    const bar = progressRef.current;
    if (!bar) return;

    let rafId = 0;
    const update = () => {
      rafId = 0;
      const doc = document.documentElement;
      const scrollable = Math.max(1, doc.scrollHeight - window.innerHeight);
      const ratio = Math.min(1, Math.max(0, window.scrollY / scrollable));
      bar.style.transform = `scaleX(${ratio.toFixed(4)})`;
    };

    const onScroll = () => {
      if (!rafId) rafId = requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  // Show mobile-only reminder gently after Welcome Intro finishes
  useEffect(() => {
    if (introActive) return;
    try {
      if (sessionStorage.getItem(REMINDER_DISMISSED_KEY) === "1") return;
    } catch {
      // ignore storage errors
    }

    const timer = window.setTimeout(() => {
      setShowReminder(true);
    }, 900);

    return () => window.clearTimeout(timer);
  }, [introActive]);

  useEffect(() => {
    if (!showReminder) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") dismiss();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [showReminder]);

  const dismiss = () => {
    setShowReminder(false);
    try {
      sessionStorage.setItem(REMINDER_DISMISSED_KEY, "1");
    } catch {
      // ignore
    }
  };

  return (
    <>
      {/* Razor-thin Mobile/Tablet Scroll Momentum Hairline */}
      <div
        aria-hidden="true"
        className="lg:hidden fixed top-0 inset-x-0 z-[65] h-[2px] bg-ink/10 pointer-events-none"
      >
        <div
          ref={progressRef}
          style={{ transform: "scaleX(0)" }}
          className="h-full w-full bg-accent origin-left will-change-transform"
        />
      </div>

      {/* Mobile-only Friendly Desktop Experience Reminder (sits cleanly above Bottom Dock) */}
      <AnimatePresence>
        {showReminder && (
          <motion.aside
            role="status"
            aria-live="polite"
            initial={reducedMotion ? { opacity: 1 } : { opacity: 0, y: 20, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={reducedMotion ? { opacity: 0 } : { opacity: 0, y: 16, scale: 0.96 }}
            transition={{ type: "spring", stiffness: 360, damping: 28 }}
            className="md:hidden fixed inset-x-3 bottom-[calc(5.2rem+env(safe-area-inset-bottom))] z-[58] flex justify-center pointer-events-none"
          >
            <div className="pointer-events-auto w-full max-w-[356px] rounded-2xl border border-ink/15 bg-paper/88 dark:bg-[#111115]/90 backdrop-blur-2xl ring-1 ring-white/15 dark:ring-white/10 shadow-[0_18px_44px_-14px_rgba(0,0,0,0.55)] px-3.5 py-2.5 flex items-center gap-3">
              <span className="w-8 h-8 rounded-lg bg-accent/15 text-accent flex items-center justify-center shrink-0">
                <Monitor className="w-4 h-4" aria-hidden="true" />
              </span>
              <p className="text-xs leading-snug text-ink/90 flex-1">
                jangan komplain web nya kaku, kalau experience mau lebih, buka lewat desktop ya ;)
              </p>
              <button
                type="button"
                onClick={dismiss}
                aria-label="Tutup pengingat"
                className="w-11 h-11 -mr-1.5 inline-flex items-center justify-center rounded-lg text-muted hover:text-ink active:scale-90 transition-all shrink-0"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          </motion.aside>
        )}
      </AnimatePresence>
    </>
  );
}
