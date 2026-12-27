"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import { ArrowUpRight } from "lucide-react";
import { ThemeToggle } from "./ThemeToggle";
import { usePageTransition } from "./PageTransition";
import { useAnimationConfig } from "../animations/LenisGsapProvider";
import { DEFAULT_SECTION_COPY, type SectionCopyConfig } from "@/lib/section-copy";
import { cn } from "@/lib/utils";

interface NavChapter {
  id: string;
  label: string;
  href: string;
  group: "main" | "more";
}

/**
 * Raw Minimal Editorial Navbar:
 * - Zero floating box, zero backdrop-blur, zero sliding active pill, zero bordered buttons
 * - Zero mobile bottom dock blocking the viewport
 * - Pure typographic top strip directly over the canvas (solid flat canvas on scroll)
 * - Clean fullscreen typographic Menu overlay for accessing all chapters & collections
 */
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
  const { scrollTo, reducedMotion, setScrollLocked } = useAnimationConfig();
  const pathname = usePathname();
  const router = useRouter();
  const { navigateWithTransition, prefetchRoute } = usePageTransition();

  const [scrolled, setScrolled] = useState(false);
  const [activeSection, setActiveSection] = useState("home");
  const [menuOpen, setMenuOpen] = useState(false);

  // Preserved hidden studio shortcut: 5 rapid logo clicks opens /studio
  const clickCountRef = useRef(0);
  const clickTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const allChapters = useMemo<NavChapter[]>(() => {
    const items: NavChapter[] = [
      { id: "home", label: c.home || "Home", href: "/#home", group: "main" },
      { id: "about", label: c.about || "About", href: "/#about", group: "main" },
      { id: "skills", label: "Skills", href: "/#skills", group: "more" },
      { id: "works", label: c.works || "Works", href: "/#works", group: "main" },
    ];
    if (hasExperience) {
      items.push({
        id: "experience",
        label: c.experience || "Experience",
        href: "/#experience",
        group: "more",
      });
    }
    if (showArchive) {
      items.push({
        id: "archive",
        label: c.archive || "Archive",
        href: "/#archive",
        group: "main",
      });
    }
    if (showGithub) {
      items.push({
        id: "github",
        label: c.github || "GitHub",
        href: "/#github",
        group: "more",
      });
    }
    if (showSteam) {
      items.push({
        id: "steam",
        label: c.steam || "Steam",
        href: "/#steam",
        group: "more",
      });
    }
    if (showMusic) {
      items.push({
        id: "music",
        label: c.music || "Music",
        href: "/#music",
        group: "more",
      });
    }
    items.push({
      id: "contact",
      label: c.contact || "Contact",
      href: "/#contact",
      group: "main",
    });
    return items;
  }, [hasExperience, showGithub, showSteam, showMusic, showArchive, c]);

  // Quiet, balanced 4-link primary bar on desktop
  const primaryLinks = useMemo<NavChapter[]>(() => {
    const ids = new Set(["about", "works", "archive", "contact"]);
    return allChapters.filter((item) => ids.has(item.id));
  }, [allChapters]);

  const secondaryChapters = useMemo<NavChapter[]>(
    () => allChapters.filter((item) => item.group === "more"),
    [allChapters]
  );

  // Lock page & Lenis scroll while fullscreen menu is open + Escape close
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
    (
      e: React.MouseEvent<HTMLElement>,
      item: { id: string; label: string; href: string }
    ) => {
      setMenuOpen(false);
      if (pathname === "/" && item.href.startsWith("/#")) {
        e.preventDefault();
        setActiveSection(item.id);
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
      setScrolled(y > 32);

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

  return (
    <>
      {/* Pure Typographic Top Strip (Zero box, zero blur, zero pill) */}
      <header
        className={cn(
          "fixed top-0 inset-x-0 z-50 h-16 flex items-center transition-colors duration-250",
          scrolled || menuOpen ? "bg-canvas" : "bg-transparent"
        )}
      >
        <div className="page-container w-full flex items-center justify-between gap-6">
          {/* Left: Raw Wordmark */}
          <Link
            href="/"
            onClick={handleLogoClick}
            className="font-display text-[15px] font-semibold tracking-[-0.03em] text-ink hover:opacity-70 transition-opacity select-none shrink-0 focus:outline-none focus-visible:underline"
          >
            {logoText}
          </Link>

          {/* Right: Quiet Human-Case Links + Bare Theme Icon + Bare Menu Trigger */}
          <div className="flex items-center gap-6 sm:gap-8">
            <nav
              aria-label="Primary Navigation"
              className="hidden md:flex items-center gap-7"
            >
              {primaryLinks.map((item) => {
                const isActive = currentActiveId === item.id;
                return (
                  <Link
                    key={item.id}
                    href={item.href}
                    onClick={(e) => handleNavClick(e, item)}
                    aria-current={isActive ? "page" : undefined}
                    className={cn(
                      "py-1 text-[13.5px] tracking-[-0.01em] transition-colors whitespace-nowrap select-none focus:outline-none focus-visible:underline",
                      isActive
                        ? "text-ink font-medium underline underline-offset-[6px] decoration-ink/60"
                        : "text-muted hover:text-ink"
                    )}
                  >
                    {item.label}
                  </Link>
                );
              })}
            </nav>

            <div className="flex items-center gap-3 sm:gap-4">
              <ThemeToggle className="w-9 h-9" />

              <button
                type="button"
                onClick={() => setMenuOpen((prev) => !prev)}
                aria-expanded={menuOpen}
                aria-controls="editorial-nav-overlay"
                className="min-h-[40px] px-1 text-[13.5px] font-medium tracking-[-0.01em] text-ink hover:opacity-65 transition-opacity focus:outline-none focus-visible:underline"
              >
                {menuOpen ? "Close" : "Menu"}
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Fullscreen Solid Monochrome Typographic Menu (Desktop & Mobile) */}
      <AnimatePresence>
        {menuOpen && (
          <motion.div
            id="editorial-nav-overlay"
            role="dialog"
            aria-modal="true"
            aria-label="Site Menu"
            data-lenis-prevent
            initial={reducedMotion ? { opacity: 1 } : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: reducedMotion ? 0 : 0.2, ease: "easeOut" }}
            className="fixed inset-0 z-[48] bg-canvas text-ink overflow-y-auto overscroll-contain pt-24 pb-16 sm:pt-32"
          >
            <div className="page-container">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-14 lg:gap-16">
                {/* Main Chapters */}
                <nav
                  aria-label="Primary Sections"
                  className="lg:col-span-7 flex flex-col items-start gap-2 sm:gap-3"
                >
                  {allChapters
                    .filter((item) => item.group === "main")
                    .map((item) => {
                      const isActive = currentActiveId === item.id;
                      return (
                        <Link
                          key={`menu-${item.id}`}
                          href={item.href}
                          onClick={(e) => handleNavClick(e, item)}
                          aria-current={isActive ? "page" : undefined}
                          className={cn(
                            "py-1.5 font-display font-semibold tracking-[-0.04em] leading-[1.05] text-[clamp(2.25rem,7vw,4.5rem)] transition-opacity hover:opacity-60 focus:outline-none focus-visible:underline",
                            isActive ? "text-ink" : "text-muted hover:text-ink"
                          )}
                        >
                          {item.label}
                        </Link>
                      );
                    })}
                </nav>

                {/* Secondary Chapters & Collections */}
                <div className="lg:col-span-5 flex flex-col justify-between gap-10 lg:pt-3">
                  {secondaryChapters.length > 0 && (
                    <div className="space-y-3">
                      <p className="text-xs text-muted">More on this page</p>
                      <div className="flex flex-col items-start gap-1.5">
                        {secondaryChapters.map((item) => {
                          const isActive = currentActiveId === item.id;
                          return (
                            <Link
                              key={`more-${item.id}`}
                              href={item.href}
                              onClick={(e) => handleNavClick(e, item)}
                              className={cn(
                                "py-1.5 min-h-[44px] inline-flex items-center text-lg sm:text-xl font-medium tracking-[-0.02em] transition-colors",
                                isActive
                                  ? "text-ink underline underline-offset-4"
                                  : "text-muted hover:text-ink"
                              )}
                            >
                              {item.label}
                            </Link>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  <div className="space-y-3 pt-6 border-t border-ink/10">
                    <p className="text-xs text-muted">Collections</p>
                    <div className="flex flex-col items-start gap-1.5">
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
                          className="py-1.5 min-h-[44px] inline-flex items-center gap-2 text-base text-ink hover:opacity-65 transition-opacity"
                        >
                          <span>{col.label}</span>
                          <ArrowUpRight className="w-4 h-4 text-muted" aria-hidden="true" />
                        </Link>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
