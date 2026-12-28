"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { motion } from "motion/react";
import { useAnimationConfig } from "../animations/LenisGsapProvider";
import { usePageTransition } from "./PageTransition";
import { DEFAULT_SECTION_COPY, type SectionCopyConfig } from "@/lib/section-copy";
import { cn } from "@/lib/utils";

interface NavbarProps {
  logoText: string;
  availabilityText: string;
  isAvailable: boolean;
  hasExperience?: boolean;
  showGithub?: boolean;
  showSteam?: boolean;
  showMusic?: boolean;
  showArchive?: boolean;
  doodlesVisible: boolean;
  copy?: SectionCopyConfig["nav"];
}

/**
 * Cute minimalist smiling white mascot peeking on top-right of the active blue nav pill
 */
function NavPillMascot() {
  return (
    <span
      aria-hidden="true"
      className="pointer-events-none absolute -top-[13px] -right-[6px] sm:-top-[15px] sm:-right-[7px] z-20 select-none"
    >
      <svg
        width="26"
        height="24"
        viewBox="0 0 28 26"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="w-[22px] h-[20px] sm:w-[26px] sm:h-[24px] drop-shadow-[0_3px_6px_rgba(3,7,18,0.28)]"
      >
        {/* Circular smiling head */}
        <circle
          cx="14"
          cy="11"
          r="9.5"
          fill="#FFFFFF"
          stroke="#E4E4E7"
          strokeWidth="1"
        />
        {/* Two crisp dark eyes */}
        <circle cx="10.8" cy="10.2" r="1.45" fill="#09090B" />
        <circle cx="17.2" cy="10.2" r="1.45" fill="#09090B" />
        {/* Tiny eye sparkles */}
        <circle cx="11.3" cy="9.7" r="0.45" fill="#FFFFFF" />
        <circle cx="17.7" cy="9.7" r="0.45" fill="#FFFFFF" />
        {/* Rosy pink cheeks */}
        <ellipse cx="8.4" cy="12.6" rx="1.65" ry="1.05" fill="#F9A8D4" opacity="0.85" />
        <ellipse cx="19.6" cy="12.6" rx="1.65" ry="1.05" fill="#F9A8D4" opacity="0.85" />
        {/* Gentle happy smile */}
        <path
          d="M11.6 13.2C12.3 14.4 15.7 14.4 16.4 13.2"
          stroke="#09090B"
          strokeWidth="1.35"
          strokeLinecap="round"
        />
        {/* Little white paw resting on top of the active blue pill */}
        <rect
          x="18.2"
          y="16.4"
          width="5.4"
          height="3.6"
          rx="1.8"
          transform="rotate(-14 18.2 16.4)"
          fill="#FFFFFF"
          stroke="#E4E4E7"
          strokeWidth="0.9"
        />
      </svg>
    </span>
  );
}

/**
 * Floating Adaptive Pill Navbar:
 * - Top-center rounded-full glass pill (4 clean sections, single row on desktop & mobile)
 * - Sliding solid electric blue (#2c67ed) active pill with soft blue glow + peeking mascot
 * - Automatically adapts between dark translucent glass (Dark Zone) and frosted white (Light Zone)
 * - Preserves hidden 5-click shortcut on Home link to open /studio
 */
export function Navbar({
  logoText,
  availabilityText,
  isAvailable,
  hasExperience = true,
  showGithub = true,
  showSteam = true,
  showMusic = true,
  showArchive = true,
  doodlesVisible,
  copy,
}: NavbarProps) {
  void logoText;
  void availabilityText;
  void isAvailable;
  void hasExperience;
  void showGithub;
  void showSteam;
  void showArchive;
  void doodlesVisible;

  const c = copy ?? DEFAULT_SECTION_COPY.nav;
  const router = useRouter();
  const pathname = usePathname();
  const isHomePage = !pathname || pathname === "/";
  const { scrollTo, reducedMotion } = useAnimationConfig();
  const { navigateWithTransition } = usePageTransition();

  const [activeId, setActiveId] = useState<string>(
    isHomePage ? "home" : "portfolio"
  );
  const [inLightZone, setInLightZone] = useState(!isHomePage);

  const secretClicks = useRef(0);
  const secretTimer = useRef<number | null>(null);

  const navItems = useMemo(() => {
    const rawContact = (c.contact || "Contact").trim();
    const compactContact =
      !rawContact ||
      rawContact.toLowerCase().includes("upvote") ||
      rawContact.length > 12
        ? "Contact"
        : rawContact;

    const base = [
      { id: "home", label: c.home || "Home", href: "#home" },
      { id: "about", label: c.about || "About", href: "#about" },
      {
        id: "portfolio",
        label: "Portfolio",
        href: "#portfolio-content",
      },
    ];

    if (showMusic) {
      base.push({
        id: "personal",
        label: "Personal",
        href: "#personal-zone",
      });
    }

    base.push({
      id: "contact",
      label: compactContact,
      href: "#contact",
    });

    return base;
  }, [c.home, c.about, c.contact, showMusic]);

  // Scroll-spy + automatic Dark Zone <-> Light Zone surface adaptation
  useEffect(() => {
    if (!isHomePage) {
      const raf = window.requestAnimationFrame(() => {
        setActiveId("portfolio");
        setInLightZone(true);
      });
      return () => window.cancelAnimationFrame(raf);
    }

    let rafId = 0;

    const measure = () => {
      rafId = 0;
      const navY = 64;
      const lightZoneEl = document.getElementById("light-zone-start");
      const personalZoneEl = document.getElementById("personal-zone");

      const insideElement = (el: HTMLElement | null) => {
        if (!el) return false;
        const r = el.getBoundingClientRect();
        return r.top <= navY && r.bottom > navY;
      };

      const isLight = insideElement(lightZoneEl);
      setInLightZone(isLight);

      const probe = 150;
      const contactEl = document.getElementById("contact");
      const portfolioStartEl =
        document.getElementById("portfolio-portal") ||
        document.getElementById("portfolio-content");
      const aboutEl = document.getElementById("about");

      if (contactEl && contactEl.getBoundingClientRect().top <= probe + 60) {
        setActiveId("contact");
      } else if (
        personalZoneEl &&
        personalZoneEl.getBoundingClientRect().top <= probe
      ) {
        setActiveId("personal");
      } else if (
        portfolioStartEl &&
        portfolioStartEl.getBoundingClientRect().top <= probe
      ) {
        setActiveId("portfolio");
      } else if (aboutEl && aboutEl.getBoundingClientRect().top <= probe) {
        setActiveId("about");
      } else {
        setActiveId("home");
      }
    };

    const onScroll = () => {
      if (!rafId) rafId = window.requestAnimationFrame(measure);
    };

    measure();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [isHomePage]);

  const handleNavClick = (
    e: React.MouseEvent<HTMLAnchorElement>,
    item: { id: string; label: string; href: string }
  ) => {
    e.preventDefault();

    // Preserved 5-click hidden shortcut on Home pill to open /studio
    if (item.id === "home") {
      secretClicks.current += 1;
      if (secretTimer.current) window.clearTimeout(secretTimer.current);
      if (secretClicks.current >= 5) {
        secretClicks.current = 0;
        router.push("/studio");
        return;
      }
      secretTimer.current = window.setTimeout(() => {
        secretClicks.current = 0;
      }, 2400);
    }

    if (!isHomePage) {
      const targetHref = item.href === "#home" ? "/" : `/${item.href}`;
      navigateWithTransition(
        targetHref,
        item.label.toUpperCase(),
        e.currentTarget.getBoundingClientRect()
      );
      return;
    }

    setActiveId(item.id);
    if (item.href === "#home") {
      scrollTo(0);
    } else {
      scrollTo(item.href);
    }
  };

  return (
    <header className="fixed top-[max(0.75rem,env(safe-area-inset-top))] md:top-5 inset-x-0 z-[60] flex justify-center px-2 sm:px-3 pointer-events-none">
      <nav
        aria-label="Primary"
        className={cn(
          "pointer-events-auto relative inline-flex items-center gap-0.5 sm:gap-1 p-1 sm:p-1.5 rounded-full backdrop-blur-xl transition-all duration-300 max-w-[calc(100vw-1rem)] overflow-x-auto no-scrollbar",
          inLightZone
            ? "bg-white/90 border border-zinc-200/90 shadow-[0_14px_34px_-14px_rgba(9,9,11,0.18)]"
            : "bg-[#0b1120]/78 border border-white/15 shadow-[0_14px_34px_-12px_rgba(0,0,0,0.65)]"
        )}
      >
        {navItems.map((item) => {
          const isActive = activeId === item.id;
          return (
            <a
              key={item.id}
              href={item.href}
              aria-current={isActive ? "page" : undefined}
              onClick={(e) => handleNavClick(e, item)}
              className={cn(
                "relative shrink-0 inline-flex items-center justify-center rounded-full min-h-[38px] sm:min-h-[42px] px-3 sm:px-5 py-1.5 sm:py-2 text-xs sm:text-sm font-semibold tracking-[-0.01em] active:scale-95 transition-all duration-200 select-none focus:outline-none focus-visible:ring-2 focus-visible:ring-[#2c67ed]",
                isActive
                  ? "text-white"
                  : inLightZone
                    ? "text-zinc-700 hover:text-zinc-950"
                    : "text-white/80 hover:text-white"
              )}
            >
              {isActive && (
                <motion.span
                  layoutId="active-nav-pill"
                  transition={
                    reducedMotion
                      ? { duration: 0.01 }
                      : { type: "spring", stiffness: 420, damping: 32 }
                  }
                  className="absolute inset-0 rounded-full bg-[#2c67ed] brand-blue-glow"
                >
                  <NavPillMascot />
                </motion.span>
              )}
              <span className="relative z-10">{item.label}</span>
            </a>
          );
        })}
      </nav>
    </header>
  );
}
