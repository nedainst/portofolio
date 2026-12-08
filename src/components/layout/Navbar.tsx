"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { motion } from "motion/react";
import {
  Briefcase,
  FolderKanban,
  Home,
  Image as ImageIcon,
  Mail,
  User,
} from "lucide-react";
import { usePortfolioTheme } from "./ThemeProvider";
import { ThemeToggle } from "./ThemeToggle";
import { usePageTransition } from "./PageTransition";
import PillNav from "../PillNav";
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
  void isAvailable;
  void doodlesVisible;

  const c = copy ?? DEFAULT_SECTION_COPY.nav;
  const { theme } = usePortfolioTheme();
  const { scrollTo, reducedMotion } = useAnimationConfig();
  const pathname = usePathname();
  const router = useRouter();
  const { navigateWithTransition } = usePageTransition();
  const [scrolled, setScrolled] = useState(false);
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
      setScrolled(window.scrollY > 24);
      if (pathname !== "/") return;
      const scrollPos = window.scrollY + 180;
      for (let i = navItems.length - 1; i >= 0; i--) {
        const el = document.getElementById(navItems[i].id);
        if (el && el.offsetTop <= scrollPos) {
          setActiveSection(navItems[i].id);
          break;
        }
      }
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
      <header
        className={cn(
          "fixed top-0 inset-x-0 z-50 transition-all duration-300",
          scrolled
            ? "bg-canvas/98 border-b border-ink/15 py-2.5"
            : "bg-transparent py-3.5 sm:py-5"
        )}
      >
        <div className="page-container flex items-center justify-between gap-4">
          {/* Brand */}
          <Link
            href="/"
            onClick={handleLogoClick}
            className="font-display font-extrabold text-xs sm:text-base tracking-tight flex items-center select-none min-h-[44px] min-w-0 shrink"
          >
            <span className="truncate">{logoText}</span>
          </Link>

          {/* Desktop React Bits PillNav */}
          <div className="hidden lg:flex items-center">
            <PillNav
              items={navItems.map((i) => ({ label: i.label, href: i.href }))}
              activeHref={`/#${currentActiveId}`}
              onItemClick={(_item, idx, e) => {
                const target = navItems[idx];
                if (target) handleNavClick(e, target);
              }}
              linkComponent={Link}
              theme={theme}
              size="sm"
              surface="none"
              itemStyle="pill"
              hoverEffect="glide"
              indicator="pill"
              highlightColor="var(--fg-primary)"
              highlightTextColor="var(--bg-canvas)"
              textColor="var(--fg-muted)"
              collapse="never"
              intro={!reducedMotion}
              ariaLabel="Primary Navigation"
            />
          </div>

          {/* Right Utilities */}
          <div className="flex items-center gap-2.5 sm:gap-3 shrink-0">
            <ThemeToggle />
          </div>
        </div>
      </header>

      {/* Mobile & Tablet Floating Glassmorphic Dock */}
      <nav
        aria-label="Mobile Dock Navigation"
        className="lg:hidden fixed bottom-0 inset-x-0 z-[60] pointer-events-none flex justify-center px-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]"
      >
        <motion.div
          initial={reducedMotion ? false : { y: 28, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
          className="pointer-events-auto relative flex items-center justify-between gap-0.5 sm:gap-1.5 px-1.5 sm:px-2 py-1.5 rounded-2xl border border-ink/20 bg-paper/88 backdrop-blur-xl shadow-[0_14px_38px_-10px_rgba(0,0,0,0.48)] w-full max-w-[366px] sm:w-auto sm:max-w-none"
        >
          {/* Specular top glass highlight */}
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-4 top-0 h-px bg-gradient-to-r from-transparent via-ink/25 to-transparent"
          />

          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = currentActiveId === item.id;
            const shortLabel =
              item.id === "experience" && item.label.length > 7
                ? "Exp"
                : item.label;

            return (
              <Link
                key={item.id}
                href={item.href}
                onClick={(e) => handleNavClick(e, item)}
                aria-current={isActive ? "page" : undefined}
                aria-label={item.label}
                className={cn(
                  "relative flex flex-1 sm:flex-none flex-col items-center justify-center gap-1 min-w-0 sm:min-w-[62px] min-h-[46px] px-1.5 sm:px-2 py-1.5 rounded-xl transition-colors select-none active:scale-90",
                  isActive ? "text-canvas" : "text-muted hover:text-ink"
                )}
              >
                {isActive && (
                  <motion.span
                    layoutId="mobile-dock-active-pill"
                    transition={
                      reducedMotion
                        ? { duration: 0 }
                        : { type: "spring", stiffness: 420, damping: 32 }
                    }
                    className="absolute inset-0 rounded-xl bg-ink shadow-[0_6px_16px_-4px_rgba(0,0,0,0.35)]"
                  />
                )}
                <Icon
                  className={cn(
                    "relative z-10 w-[18px] h-[18px] transition-transform duration-200",
                    isActive && "-translate-y-[1px]"
                  )}
                />
                <span className="relative z-10 font-mono text-[9px] sm:text-[10px] uppercase tracking-[0.06em] leading-none truncate max-w-[56px]">
                  {shortLabel}
                </span>
              </Link>
            );
          })}
        </motion.div>
      </nav>
    </>
  );
}
