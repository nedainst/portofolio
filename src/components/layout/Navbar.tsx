"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import {
  ArrowUp,
  ArrowUpRight,
  FolderKanban,
  Home,
  Image as ImageIcon,
  Mail,
  Menu,
  X,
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
  group: "core" | "personal";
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
  void doodlesVisible;

  const c = copy ?? DEFAULT_SECTION_COPY.nav;
  const { scrollTo, reducedMotion, setScrollLocked } = useAnimationConfig();
  const pathname = usePathname();
  const router = useRouter();
  const { navigateWithTransition, prefetchRoute } = usePageTransition();

  const [scrolled, setScrolled] = useState(false);
  const [scrollProgress, setScrollProgress] = useState(0);
  const [activeSection, setActiveSection] = useState("home");
  const [menuOpen, setMenuOpen] = useState(false);

  // Preserved hidden studio shortcut: 5 rapid logo clicks opens /studio
  const clickCountRef = useRef(0);
  const clickTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Complete chapter registry (drives scroll spy & Fullscreen Editorial Directory)
  const allChapters = useMemo<NavRouteItem[]>(() => {
    const items: NavRouteItem[] = [
      { id: "home", label: c.home || "Home", href: "/#home", group: "core" },
      { id: "about", label: c.about || "About", href: "/#about", group: "core" },
      { id: "skills", label: "Skills", href: "/#skills", group: "core" },
      { id: "works", label: c.works || "Works", href: "/#works", group: "core" },
    ];
    if (hasExperience) {
      items.push({
        id: "experience",
        label: c.experience || "Experience",
        href: "/#experience",
        group: "core",
      });
    }
    if (showArchive) {
      items.push({
        id: "archive",
        label: c.archive || "Archive",
        href: "/#archive",
        group: "core",
      });
    }
    if (showGithub) {
      items.push({
        id: "github",
        label: c.github || "GitHub",
        href: "/#github",
        group: "personal",
      });
    }
    if (showSteam) {
      items.push({
        id: "steam",
        label: c.steam || "Steam",
        href: "/#steam",
        group: "personal",
      });
    }
    if (showMusic) {
      items.push({
        id: "music",
        label: c.music || "Music",
        href: "/#music",
        group: "personal",
      });
    }
    items.push({
      id: "contact",
      label: c.contact || "Contact",
      href: "/#contact",
      group: "core",
    });
    return items;
  }, [hasExperience, showGithub, showSteam, showMusic, showArchive, c]);

  // Curated 5 primary links for the Desktop floating bar (airy, balanced, never cramped)
  const primaryDesktopLinks = useMemo<NavRouteItem[]>(() => {
    const allowedIds = new Set(["about", "skills", "works", "archive", "contact"]);
    return allChapters.filter((item) => allowedIds.has(item.id));
  }, [allChapters]);

  // Curated 4 spacious links for the Mobile floating quick bar (short labels prevent overflow on 320px screens)
  const mobileQuickLinks = useMemo(
    () => [
      { id: "home", label: "Home", href: "/#home", icon: Home },
      { id: "works", label: "Works", href: "/#works", icon: FolderKanban },
      ...(showArchive
        ? [
            {
              id: "archive",
              label: "Archive",
              href: "/#archive",
              icon: ImageIcon,
            },
          ]
        : []),
      { id: "contact", label: "Contact", href: "/#contact", icon: Mail },
    ],
    [showArchive]
  );

  const coreDirectory = useMemo(
    () => allChapters.filter((item) => item.group === "core"),
    [allChapters]
  );

  const personalDirectory = useMemo(
    () => allChapters.filter((item) => item.group === "personal"),
    [allChapters]
  );

  const closeMenu = useCallback(() => {
    setMenuOpen(false);
  }, []);

  // Lock page & Lenis scroll while Fullscreen Directory is open + handle Escape key
  useEffect(() => {
    if (!menuOpen) return;
    setScrollLocked(true);

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        setMenuOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      setScrollLocked(false);
    };
  }, [menuOpen, setScrollLocked]);

  const handleNavClick = useCallback(
    (e: React.MouseEvent<HTMLElement>, item: { id: string; label: string; href: string }) => {
      setMenuOpen(false);
      if (pathname === "/" && item.href.startsWith("/#")) {
        e.preventDefault();
        setActiveSection(item.id);
        // Let Lenis unlock cleanly before scrolling when triggered from directory overlay
        window.requestAnimationFrame(() => {
          scrollTo(`#${item.id}`);
        });
      } else {
        e.preventDefault();
        navigateWithTransition(item.href, item.label.toUpperCase());
      }
    },
    [pathname, scrollTo, navigateWithTransition]
  );

  const handleRouteJump = useCallback(
    (e: React.MouseEvent<HTMLElement>, href: string, label: string) => {
      e.preventDefault();
      setMenuOpen(false);
      navigateWithTransition(href, label.toUpperCase());
    },
    [navigateWithTransition]
  );

  const handleLogoClick = (e: React.MouseEvent) => {
    setMenuOpen(false);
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
      setScrolled(y > 28);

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

      const threshold = 200;
      let current = "home";
      for (let i = allChapters.length - 1; i >= 0; i--) {
        const el = document.getElementById(allChapters[i].id);
        if (el && el.getBoundingClientRect().top <= threshold) {
          current = allChapters[i].id;
          break;
        }
      }
      setActiveSection(current);
    };

    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [allChapters, pathname]);

  const currentActiveId = pathname?.startsWith("/steam/")
    ? "steam"
    : pathname?.startsWith("/projects/") || pathname?.startsWith("/works/")
      ? "works"
      : activeSection;

  const activeChapterIdx = Math.max(
    0,
    allChapters.findIndex((item) => item.id === currentActiveId)
  );
  const activeChapter = allChapters[activeChapterIdx] ?? allChapters[0];

  return (
    <>
      {/* =====================================================================
          FLOATING ARCHITECTURAL HEADER BAR (Desktop, Tablet & Mobile)
         ===================================================================== */}
      <header className="fixed top-0 inset-x-0 z-50 pointer-events-none pt-3 sm:pt-4 px-3 sm:px-6">
        <div
          className={cn(
            "pointer-events-auto relative mx-auto max-w-[1360px] h-14 sm:h-[60px] px-4 sm:px-5 rounded-[6px] flex items-center justify-between gap-4 overflow-hidden transition-all duration-300",
            scrolled || menuOpen
              ? "bg-paper/92 border border-ink/15 shadow-[0_14px_38px_-18px_rgba(0,0,0,0.45)] backdrop-blur-md"
              : "bg-canvas/70 border border-ink/10 backdrop-blur-sm"
          )}
        >
          {/* Left: Brand Wordmark + Live Chapter Telemetry */}
          <div className="flex items-center gap-3.5 min-w-0">
            <Link
              href="/"
              onClick={handleLogoClick}
              className="font-display text-sm sm:text-[15px] font-bold tracking-[-0.03em] text-ink hover:text-accent transition-colors select-none shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-accent rounded-[2px]"
            >
              {logoText}
            </Link>

            {activeChapter && (
              <div className="hidden sm:flex items-center gap-2.5 min-w-0">
                <span aria-hidden="true" className="w-px h-3.5 bg-ink/15 shrink-0" />
                <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-muted truncate tabular-nums">
                  <span className="text-accent">
                    {String(activeChapterIdx + 1).padStart(2, "0")}
                  </span>{" "}
                  {activeChapter.label}
                </span>
              </div>
            )}
          </div>

          {/* Center (Desktop lg+): 5 Airy Primary Chapter Links */}
          <nav
            aria-label="Primary Navigation"
            className="hidden lg:flex items-center gap-1"
          >
            {primaryDesktopLinks.map((item) => {
              const isActive = currentActiveId === item.id;
              return (
                <Link
                  key={item.id}
                  href={item.href}
                  onClick={(e) => handleNavClick(e, item)}
                  aria-current={isActive ? "page" : undefined}
                  className={cn(
                    "relative px-3.5 py-2 rounded-[4px] font-mono text-[11px] uppercase tracking-[0.16em] transition-colors whitespace-nowrap select-none focus:outline-none focus-visible:ring-2 focus-visible:ring-accent",
                    isActive ? "text-canvas font-semibold" : "text-muted hover:text-ink"
                  )}
                >
                  {isActive && (
                    <motion.span
                      layoutId="desktop-floating-nav-pill"
                      transition={
                        reducedMotion
                          ? { duration: 0 }
                          : { type: "spring", stiffness: 420, damping: 34 }
                      }
                      className="absolute inset-0 rounded-[4px] bg-ink"
                    />
                  )}
                  <span className="relative z-10">{item.label}</span>
                </Link>
              );
            })}
          </nav>

          {/* Right Utilities: Theme Toggle + Editorial Index Trigger */}
          <div className="flex items-center gap-2 shrink-0">
            <ThemeToggle className="w-9 h-9 sm:w-10 sm:h-10 rounded-[4px]" />

            <button
              type="button"
              onClick={() => setMenuOpen((prev) => !prev)}
              aria-expanded={menuOpen}
              aria-controls="site-directory-overlay"
              aria-label={menuOpen ? "Close site index" : "Open site index"}
              className={cn(
                "inline-flex items-center gap-2 h-9 sm:h-10 px-3 sm:px-3.5 rounded-[4px] border font-mono text-[11px] uppercase tracking-[0.18em] transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-accent",
                menuOpen
                  ? "bg-ink text-canvas border-ink"
                  : "bg-canvas/70 text-ink border-ink/15 hover:border-accent hover:text-accent"
              )}
            >
              {menuOpen ? (
                <>
                  <X className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Close</span>
                </>
              ) : (
                <>
                  <Menu className="w-3.5 h-3.5" aria-hidden="true" />
                  <span className="hidden sm:inline">Index</span>
                </>
              )}
            </button>
          </div>

          {/* Integrated Razor-Thin Scroll Progress Bar */}
          <span
            aria-hidden="true"
            style={{
              transform: `scaleX(${scrolled ? scrollProgress : 0})`,
            }}
            className="pointer-events-none absolute bottom-0 left-0 right-0 h-[1.5px] origin-left bg-accent transition-opacity duration-300"
          />
        </div>
      </header>

      {/* =====================================================================
          FULLSCREEN SWISS EDITORIAL DIRECTORY OVERLAY (Desktop & Mobile)
         ===================================================================== */}
      <AnimatePresence>
        {menuOpen && (
          <motion.div
            id="site-directory-overlay"
            role="dialog"
            aria-modal="true"
            aria-label="Site Directory"
            data-lenis-prevent
            initial={reducedMotion ? { opacity: 1 } : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={reducedMotion ? { opacity: 0 } : { opacity: 0 }}
            transition={{ duration: reducedMotion ? 0 : 0.24, ease: "easeOut" }}
            className="fixed inset-0 z-[48] bg-canvas/98 overflow-y-auto overscroll-contain pt-24 pb-28 sm:pt-28 sm:pb-16"
          >
            <div className="page-container">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16">
                {/* Column 1: Core Chapters (Large Editorial Numbered Links) */}
                <div className="lg:col-span-7">
                  <p className="mb-5 font-mono text-[11px] uppercase tracking-[0.24em] text-accent">
                    01 / Chapters
                  </p>
                  <nav aria-label="Full Chapter Directory" className="divide-y divide-ink/10 border-y border-ink/10">
                    {coreDirectory.map((item, idx) => {
                      const isActive = currentActiveId === item.id;
                      return (
                        <Link
                          key={`dir-${item.id}`}
                          href={item.href}
                          onClick={(e) => handleNavClick(e, item)}
                          aria-current={isActive ? "page" : undefined}
                          className="group flex items-baseline justify-between gap-4 py-4 sm:py-5 min-h-[56px] focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-accent"
                        >
                          <div className="flex items-baseline gap-4 sm:gap-6 min-w-0">
                            <span
                              className={cn(
                                "font-mono text-xs tracking-[0.2em] tabular-nums shrink-0",
                                isActive ? "text-accent" : "text-muted"
                              )}
                            >
                              {String(idx + 1).padStart(2, "0")}
                            </span>
                            <span
                              className={cn(
                                "font-display font-bold tracking-[-0.03em] text-2xl sm:text-4xl transition-colors truncate",
                                isActive
                                  ? "text-accent"
                                  : "text-ink group-hover:text-accent"
                              )}
                            >
                              {item.label}
                            </span>
                          </div>

                          <ArrowUpRight
                            className={cn(
                              "w-5 h-5 shrink-0 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5",
                              isActive
                                ? "text-accent"
                                : "text-muted group-hover:text-accent"
                            )}
                            aria-hidden="true"
                          />
                        </Link>
                      );
                    })}
                  </nav>
                </div>

                {/* Column 2: Personal Integrations + Works Sub-Pages */}
                <div className="lg:col-span-5 flex flex-col justify-between gap-10">
                  <div className="space-y-10">
                    {personalDirectory.length > 0 && (
                      <div>
                        <p className="mb-4 font-mono text-[11px] uppercase tracking-[0.24em] text-muted">
                          02 / Personal Spaces
                        </p>
                        <div className="divide-y divide-ink/10 border-y border-ink/10">
                          {personalDirectory.map((item) => {
                            const isActive = currentActiveId === item.id;
                            return (
                              <Link
                                key={`pers-${item.id}`}
                                href={item.href}
                                onClick={(e) => handleNavClick(e, item)}
                                className="group flex items-center justify-between gap-3 py-3.5 min-h-[48px] text-ink hover:text-accent transition-colors"
                              >
                                <span
                                  className={cn(
                                    "font-display font-semibold text-lg sm:text-xl",
                                    isActive && "text-accent"
                                  )}
                                >
                                  {item.label}
                                </span>
                                <ArrowUpRight
                                  className="w-4 h-4 text-muted group-hover:text-accent transition-colors"
                                  aria-hidden="true"
                                />
                              </Link>
                            );
                          })}
                        </div>
                      </div>
                    )}

                    <div>
                      <p className="mb-4 font-mono text-[11px] uppercase tracking-[0.24em] text-muted">
                        03 / Dedicated Collections
                      </p>
                      <div className="grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-1 gap-2.5">
                        {[
                          { label: "All Projects", href: "/works/projects" },
                          { label: "Photography", href: "/works/photography" },
                          { label: "Short Films", href: "/works/films" },
                        ].map((col) => (
                          <Link
                            key={col.href}
                            href={col.href}
                            onMouseEnter={() => prefetchRoute(col.href)}
                            onClick={(e) =>
                              handleRouteJump(e, col.href, col.label)
                            }
                            className="group flex items-center justify-between gap-3 px-4 py-3 min-h-[46px] rounded-[4px] border border-ink/12 bg-paper hover:border-accent transition-colors"
                          >
                            <span className="font-mono text-xs uppercase tracking-[0.16em] text-ink group-hover:text-accent transition-colors">
                              {col.label}
                            </span>
                            <ArrowUpRight
                              className="w-3.5 h-3.5 text-muted group-hover:text-accent"
                              aria-hidden="true"
                            />
                          </Link>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Quiet Status Footnote */}
                  {availabilityText && (
                    <div className="pt-6 border-t border-ink/10 flex items-center justify-between gap-4 font-mono text-[11px] uppercase tracking-[0.18em] text-muted">
                      <span className="inline-flex items-center gap-2">
                        {isAvailable && (
                          <span
                            aria-hidden="true"
                            className="w-1.5 h-1.5 rounded-full bg-accent"
                          />
                        )}
                        <span>{availabilityText}</span>
                      </span>
                      <button
                        type="button"
                        onClick={closeMenu}
                        className="text-ink hover:text-accent transition-colors"
                      >
                        ESC
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* =====================================================================
          MOBILE COMPACT 4-ITEM QUICK BAR (< lg, spacious, zero overflow)
         ===================================================================== */}
      {!menuOpen && (
        <nav
          aria-label="Mobile Quick Navigation"
          className="lg:hidden fixed bottom-0 inset-x-0 z-[55] pointer-events-none flex items-center justify-center gap-2 px-3 pb-[max(0.9rem,env(safe-area-inset-bottom))]"
        >
          <div className="pointer-events-auto flex items-center gap-1 p-1.5 rounded-[6px] border border-ink/15 bg-paper/94 shadow-[0_16px_38px_-14px_rgba(0,0,0,0.55)] backdrop-blur-md">
            {mobileQuickLinks.map((item) => {
              const Icon = item.icon;
              const isActive = currentActiveId === item.id;
              return (
                <Link
                  key={`mob-nav-${item.id}`}
                  href={item.href}
                  onClick={(e) => handleNavClick(e, item)}
                  aria-current={isActive ? "page" : undefined}
                  className={cn(
                    "relative inline-flex items-center justify-center gap-1.5 min-h-[42px] px-3 rounded-[4px] font-mono text-[10px] uppercase tracking-[0.14em] transition-colors select-none active:scale-95",
                    isActive
                      ? "bg-ink text-canvas font-semibold"
                      : "text-muted hover:text-ink"
                  )}
                >
                  <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </div>

          <AnimatePresence>
            {scrolled && (
              <motion.button
                type="button"
                initial={reducedMotion ? false : { scale: 0.7, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={reducedMotion ? undefined : { scale: 0.7, opacity: 0 }}
                transition={{ duration: 0.2 }}
                onClick={() => scrollTo("#home")}
                aria-label="Kembali ke atas"
                className="pointer-events-auto w-11 h-11 rounded-[6px] border border-ink/15 bg-paper/94 shadow-[0_14px_32px_-12px_rgba(0,0,0,0.5)] backdrop-blur-md inline-flex items-center justify-center text-ink hover:text-accent active:scale-95 transition-colors shrink-0"
              >
                <ArrowUp className="w-4 h-4" aria-hidden="true" />
              </motion.button>
            )}
          </AnimatePresence>
        </nav>
      )}
    </>
  );
}
