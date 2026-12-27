"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import {
  ArrowUp,
  Briefcase,
  Code2,
  Disc3,
  FolderKanban,
  Gamepad2,
  Home,
  Image as ImageIcon,
  Mail,
  User,
} from "lucide-react";
import { ThemeToggle } from "./ThemeToggle";
import { usePageTransition } from "./PageTransition";
import { useAnimationConfig } from "../animations/LenisGsapProvider";
import { DEFAULT_SECTION_COPY, type SectionCopyConfig } from "@/lib/section-copy";
import { cn } from "@/lib/utils";

interface NavRouteItem {
  id: string;
  label: string;
  href: string;
  icon: React.ComponentType<{ className?: string }>;
}

export function Navbar({
  logoText,
  availabilityText,
  isAvailable,
  hasExperience = false,
  showGithub = true,
  showSteam = true,
  showMusic = true,
  showArchive = true,
  doodlesVisible,
  copy,
}: {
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
  lightAccent?: string;
  darkAccent?: string;
}) {
  void availabilityText;
  void isAvailable;
  void doodlesVisible;

  const c = copy ?? DEFAULT_SECTION_COPY.nav;
  const { scrollTo, reducedMotion } = useAnimationConfig();
  const pathname = usePathname();
  const router = useRouter();
  const { navigateWithTransition } = usePageTransition();

  const [scrolled, setScrolled] = useState(false);
  const [scrollProgress, setScrollProgress] = useState(0);
  const [activeSection, setActiveSection] = useState("home");

  // Preserved hidden studio shortcut: 5 rapid logo clicks opens /studio
  const clickCountRef = useRef(0);
  const clickTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const navItems = useMemo<NavRouteItem[]>(() => {
    const items: NavRouteItem[] = [
      { id: "home", label: c.home, href: "/#home", icon: Home },
      { id: "about", label: c.about, href: "/#about", icon: User },
      { id: "skills", label: "Skills", href: "/#skills", icon: Code2 },
      { id: "works", label: c.works, href: "/#works", icon: FolderKanban },
    ];
    if (hasExperience) {
      items.push({
        id: "experience",
        label: c.experience,
        href: "/#experience",
        icon: Briefcase,
      });
    }
    if (showArchive) {
      items.push({
        id: "archive",
        label: c.archive,
        href: "/#archive",
        icon: ImageIcon,
      });
    }
    if (showGithub) {
      items.push({
        id: "github",
        label: c.github || "GitHub",
        href: "/#github",
        icon: Code2,
      });
    }
    if (showSteam) {
      items.push({
        id: "steam",
        label: c.steam || "Steam",
        href: "/#steam",
        icon: Gamepad2,
      });
    }
    if (showMusic) {
      items.push({
        id: "music",
        label: c.music || "Music",
        href: "/#music",
        icon: Disc3,
      });
    }
    items.push({ id: "contact", label: c.contact, href: "/#contact", icon: Mail });
    return items;
  }, [hasExperience, showGithub, showSteam, showMusic, showArchive, c]);

  const handleNavClick = (
    e: React.MouseEvent<HTMLElement>,
    item: NavRouteItem
  ) => {
    if (pathname === "/") {
      e.preventDefault();
      setActiveSection(item.id);
      scrollTo(`#${item.id}`);
    } else {
      e.preventDefault();
      navigateWithTransition(item.href, item.label.toUpperCase());
    }
  };

  const handleLogoClick = (e: React.MouseEvent) => {
    clickCountRef.current += 1;
    if (clickTimerRef.current) clearTimeout(clickTimerRef.current);
    if (clickCountRef.current >= 5) {
      e.preventDefault();
      clickCountRef.current = 0;
      router.push("/studio");
      return;
    }
    clickTimerRef.current = setTimeout(() => {
      clickCountRef.current = 0;
    }, 1200);
    if (pathname === "/") {
      e.preventDefault();
      scrollTo("#home");
    } else {
      e.preventDefault();
      navigateWithTransition("/#home", "HOME");
    }
  };

  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY;
      setScrolled(y > 24);

      const docHeight =
        document.documentElement.scrollHeight - window.innerHeight;
      setScrollProgress(
        docHeight > 0 ? Math.max(0, Math.min(1, y / docHeight)) : 0
      );

      if (pathname !== "/") return;
      const activeHorizontal =
        document.documentElement.dataset.activeHorizontalPanel;
      if (activeHorizontal) {
        setActiveSection(activeHorizontal);
        return;
      }
      if (y < 40) {
        setActiveSection("home");
        return;
      }
      const threshold = 180;
      let current = "home";
      for (let i = navItems.length - 1; i >= 0; i--) {
        const el = document.getElementById(navItems[i].id);
        if (el && el.getBoundingClientRect().top <= threshold) {
          current = navItems[i].id;
          break;
        }
      }
      setActiveSection(current);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [navItems, pathname]);

  const currentActiveId = pathname?.startsWith("/steam/")
    ? "steam"
    : pathname?.startsWith("/projects/") || pathname?.startsWith("/works/")
      ? "works"
      : activeSection;

  return (
    <>
      {/* Swiss-Cinematic Minimal Top Header */}
      <header
        className={cn(
          "fixed top-0 inset-x-0 z-50 h-16 flex items-center transition-colors duration-250",
          scrolled
            ? "bg-canvas/94 border-b border-ink/10"
            : "bg-transparent border-b border-transparent"
        )}
      >
        <div className="page-container w-full flex items-center justify-between gap-6">
          {/* Brand Wordmark */}
          <Link
            href="/"
            onClick={handleLogoClick}
            className="font-display text-sm sm:text-base font-bold tracking-[-0.03em] text-ink hover:text-accent transition-colors select-none min-w-0 shrink"
          >
            <span className="truncate">{logoText}</span>
          </Link>

          {/* Desktop Clean Text Links + Sliding Active Underline */}
          <nav
            aria-label="Primary Navigation"
            className="hidden lg:flex items-center gap-5 xl:gap-6"
          >
            {navItems.map((item) => {
              const isActive = currentActiveId === item.id;
              return (
                <Link
                  key={item.id}
                  href={item.href}
                  onClick={(e) => handleNavClick(e, item)}
                  aria-current={isActive ? "page" : undefined}
                  className={cn(
                    "relative py-2 font-mono text-[11px] uppercase tracking-[0.16em] transition-colors whitespace-nowrap select-none",
                    isActive ? "text-ink font-semibold" : "text-muted hover:text-ink"
                  )}
                >
                  <span>{item.label}</span>
                  {isActive && (
                    <motion.span
                      layoutId="desktop-nav-underline"
                      transition={
                        reducedMotion
                          ? { duration: 0 }
                          : { type: "spring", stiffness: 450, damping: 35 }
                      }
                      className="absolute left-0 right-0 -bottom-0.5 h-[1.5px] bg-accent"
                    />
                  )}
                </Link>
              );
            })}
          </nav>

          {/* Right Utility: Clean Theme Toggle */}
          <div className="flex items-center shrink-0">
            <ThemeToggle />
          </div>
        </div>

        {/* Hairline Scroll Progress Bar along bottom edge */}
        {scrolled && (
          <span
            aria-hidden="true"
            style={{ transform: `scaleX(${scrollProgress})` }}
            className="pointer-events-none absolute bottom-0 left-0 right-0 h-[1.5px] origin-left bg-accent/85"
          />
        )}
      </header>

      {/* Mobile & Tablet Floating Bottom Dock */}
      <nav
        aria-label="Mobile Dock Navigation"
        className="lg:hidden fixed bottom-0 inset-x-0 z-[60] pointer-events-none flex items-center justify-center gap-2 px-3 pb-[max(0.95rem,env(safe-area-inset-bottom))]"
      >
        <motion.div
          layout
          initial={reducedMotion ? false : { y: 32, opacity: 0, scale: 0.94 }}
          animate={{ y: 0, opacity: 1, scale: 1 }}
          transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
          className="pointer-events-auto relative flex items-center gap-0.5 p-1.5 rounded-full border border-ink/15 bg-paper/88 dark:bg-[#141312]/92 backdrop-blur-xl shadow-[0_18px_40px_-14px_rgba(0,0,0,0.55)] max-w-[calc(100vw-4.5rem)] overflow-x-auto overscroll-x-contain"
        >
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = currentActiveId === item.id;
            const activeLabel =
              item.id === "experience" && item.label.length > 9
                ? "Exp"
                : item.label.length > 10
                  ? item.label.split(" ")[0]
                  : item.label;

            return (
              <Link
                key={item.id}
                href={item.href}
                onClick={(e) => handleNavClick(e, item)}
                aria-current={isActive ? "page" : undefined}
                aria-label={item.label}
                className={cn(
                  "relative flex items-center justify-center h-10 shrink-0 rounded-full transition-colors select-none active:scale-90",
                  isActive
                    ? "px-3 text-canvas"
                    : "w-9 text-muted hover:text-ink"
                )}
              >
                {isActive && (
                  <motion.span
                    layoutId="mobile-dock-active-pill"
                    transition={
                      reducedMotion
                        ? { duration: 0 }
                        : { type: "spring", stiffness: 430, damping: 32 }
                    }
                    className="absolute inset-0 rounded-full bg-ink"
                  />
                )}
                <span className="relative z-10 flex items-center gap-1.5">
                  <Icon className="w-[18px] h-[18px] shrink-0" />
                  <AnimatePresence initial={false} mode="popLayout">
                    {isActive && (
                      <motion.span
                        key={item.id}
                        initial={reducedMotion ? false : { opacity: 0, width: 0 }}
                        animate={{ opacity: 1, width: "auto" }}
                        exit={reducedMotion ? undefined : { opacity: 0, width: 0 }}
                        transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
                        className="overflow-hidden whitespace-nowrap font-display text-[11px] font-semibold tracking-tight flex items-center gap-1.5"
                      >
                        <span>{activeLabel}</span>
                        <span
                          aria-hidden="true"
                          className="w-1.5 h-1.5 rounded-full bg-accent shrink-0"
                        />
                      </motion.span>
                    )}
                  </AnimatePresence>
                </span>
              </Link>
            );
          })}
        </motion.div>

        {/* Scroll-Aware Floating Back-to-Top Chip */}
        <AnimatePresence>
          {scrolled && (
            <motion.button
              type="button"
              initial={reducedMotion ? false : { scale: 0.6, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={reducedMotion ? undefined : { scale: 0.6, opacity: 0 }}
              transition={{ type: "spring", stiffness: 420, damping: 28 }}
              onClick={() => scrollTo("#home")}
              aria-label="Kembali ke atas"
              className="pointer-events-auto w-11 h-11 rounded-full border border-ink/15 bg-paper/88 dark:bg-[#141312]/92 backdrop-blur-xl shadow-[0_14px_34px_-12px_rgba(0,0,0,0.5)] inline-flex items-center justify-center text-ink hover:text-accent active:scale-90 transition-colors shrink-0"
            >
              <ArrowUp className="w-4 h-4" />
            </motion.button>
          )}
        </AnimatePresence>
      </nav>
    </>
  );
}
