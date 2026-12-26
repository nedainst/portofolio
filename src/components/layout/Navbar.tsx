"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import {
  ArrowUp,
  Briefcase,
  FolderKanban,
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
  showArchive = true,
  doodlesVisible,
  copy,
}: {
  logoText: string;
  availabilityText: string;
  isAvailable: boolean;
  hasExperience?: boolean;
  showArchive?: boolean;
  doodlesVisible: boolean;
  copy?: SectionCopyConfig["nav"];
  lightAccent?: string;
  darkAccent?: string;
}) {
  void availabilityText;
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
    items.push({ id: "contact", label: c.contact, href: "/#contact", icon: Mail });
    return items;
  }, [hasExperience, showArchive, c]);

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
      setScrolled(y > 32);

      const docHeight =
        document.documentElement.scrollHeight - window.innerHeight;
      setScrollProgress(
        docHeight > 0 ? Math.max(0, Math.min(1, y / docHeight)) : 0
      );

      if (pathname !== "/") return;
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

  const currentActiveId =
    pathname?.startsWith("/projects/") || pathname?.startsWith("/works/")
      ? "works"
      : activeSection;

  return (
    <>
      {/* TOP HEADER (Morphs into a centered floating precision bar on scroll on desktop) */}
      <header
        className={cn(
          "fixed top-0 inset-x-0 z-50 transition-all duration-300 pointer-events-none",
          scrolled ? "pt-2.5 sm:pt-3.5 px-3 sm:px-5" : "pt-0 px-0"
        )}
      >
        <div
          className={cn(
            "pointer-events-auto relative mx-auto transition-all duration-300 overflow-hidden",
            scrolled
              ? "max-w-[920px] rounded-[12px] border border-ink/15 bg-paper/85 dark:bg-[#141312]/88 backdrop-blur-xl shadow-[0_14px_38px_-14px_rgba(0,0,0,0.5)] px-3.5 sm:px-4 py-1.5"
              : "page-container border-b border-transparent bg-transparent py-3.5 sm:py-4"
          )}
        >
          <div className="flex items-center justify-between gap-3">
            {/* Brand Wordmark */}
            <Link
              href="/"
              onClick={handleLogoClick}
              className="group inline-flex items-center gap-2 font-display text-sm sm:text-[15px] font-bold tracking-[-0.03em] text-ink select-none min-h-[40px] min-w-0 shrink"
            >
              <span
                aria-hidden="true"
                className={cn(
                  "w-2 h-2 rounded-full shrink-0 transition-transform group-hover:scale-125",
                  isAvailable ? "bg-accent" : "bg-ink/40"
                )}
              />
              <span className="truncate">{logoText}</span>
            </Link>

            {/* Desktop Precision Segmented Navigation */}
            <nav
              aria-label="Primary Navigation"
              className="hidden lg:flex items-center gap-0.5 p-1 rounded-[8px] border border-ink/10 bg-canvas/55 dark:bg-white/[0.03]"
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
                      "relative px-3.5 py-1.5 rounded-[6px] text-xs font-medium transition-colors whitespace-nowrap select-none",
                      isActive
                        ? "text-canvas font-semibold"
                        : "text-muted hover:text-ink"
                    )}
                  >
                    {isActive && (
                      <motion.span
                        layoutId="desktop-nav-active-pill"
                        transition={
                          reducedMotion
                            ? { duration: 0 }
                            : { type: "spring", stiffness: 460, damping: 34 }
                        }
                        className="absolute inset-0 rounded-[6px] bg-ink"
                      />
                    )}
                    <span className="relative z-10 inline-flex items-center gap-1.5">
                      <span>{item.label}</span>
                    </span>
                  </Link>
                );
              })}
            </nav>

            {/* Right Utility Cluster */}
            <div className="flex items-center gap-2 shrink-0">
              <AnimatePresence>
                {scrolled && (
                  <motion.button
                    type="button"
                    initial={
                      reducedMotion ? false : { opacity: 0, scale: 0.85 }
                    }
                    animate={{ opacity: 1, scale: 1 }}
                    exit={reducedMotion ? undefined : { opacity: 0, scale: 0.85 }}
                    transition={{ duration: 0.2 }}
                    onClick={() => scrollTo("#home")}
                    aria-label="Kembali ke atas"
                    title="Back to top"
                    className="hidden lg:inline-flex items-center justify-center w-9 h-9 rounded-[8px] border border-ink/15 bg-canvas/70 hover:border-ink/40 text-muted hover:text-ink transition-colors"
                  >
                    <ArrowUp className="w-3.5 h-3.5" />
                  </motion.button>
                )}
              </AnimatePresence>
              <ThemeToggle />
            </div>
          </div>

          {/* Razor-Thin Live Scroll Progress Line along bottom edge when scrolled */}
          {scrolled && (
            <span
              aria-hidden="true"
              style={{ transform: `scaleX(${scrollProgress})` }}
              className="pointer-events-none absolute bottom-0 left-0 right-0 h-[2px] origin-left bg-accent/90 transition-transform duration-75"
            />
          )}
        </div>
      </header>

      {/* Mobile & Tablet Floating Dynamic Capsule Dock */}
      <nav
        aria-label="Mobile Dock Navigation"
        className="lg:hidden fixed bottom-0 inset-x-0 z-[60] pointer-events-none flex items-center justify-center gap-2 px-3 pb-[max(0.95rem,env(safe-area-inset-bottom))]"
      >
        <motion.div
          layout
          initial={reducedMotion ? false : { y: 32, opacity: 0, scale: 0.94 }}
          animate={{ y: 0, opacity: 1, scale: 1 }}
          transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
          className="pointer-events-auto relative flex items-center gap-1 p-1.5 rounded-full border border-ink/15 bg-paper/85 dark:bg-[#141312]/90 backdrop-blur-2xl ring-1 ring-white/10 shadow-[0_20px_50px_-14px_rgba(0,0,0,0.6)] max-w-[calc(100vw-4.5rem)]"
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
                  "relative flex items-center justify-center h-11 rounded-full transition-colors select-none active:scale-90",
                  isActive
                    ? "px-3.5 text-canvas"
                    : "w-10 text-muted hover:text-ink"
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
                    className="absolute inset-0 rounded-full bg-ink shadow-[0_6px_18px_-4px_rgba(0,0,0,0.45)]"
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
                        transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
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
              className="pointer-events-auto w-11 h-11 rounded-full border border-ink/15 bg-paper/85 dark:bg-[#141312]/90 backdrop-blur-2xl ring-1 ring-white/10 shadow-[0_16px_38px_-10px_rgba(0,0,0,0.55)] inline-flex items-center justify-center text-ink hover:text-accent active:scale-90 transition-colors shrink-0"
            >
              <ArrowUp className="w-4 h-4" />
            </motion.button>
          )}
        </AnimatePresence>
      </nav>
    </>
  );
}
