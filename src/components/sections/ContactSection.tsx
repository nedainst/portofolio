"use client";

import React, { useEffect, useState } from "react";
import { ArrowUpRight, Check, ChevronUp, Copy, Send } from "lucide-react";
import { SectionHeader } from "../ui/SectionHeader";
import { DEFAULT_SECTION_COPY, type SectionCopyConfig } from "@/lib/section-copy";
import {
  SocialPlatformIcon,
  detectSocialPreset,
} from "../ui/SocialBrandBadge";
import { cn } from "@/lib/utils";

interface SocialItem {
  id: string;
  label: string;
  url: string;
  icon: string;
}

const SITE_UPVOTE_KEY = "portfolio_site_upvoted_v1";

export function ContactSection({
  email,
  socialLinks,
  doodlesVisible,
  copy,
}: {
  email: string;
  socialLinks: SocialItem[];
  doodlesVisible: boolean;
  copy?: SectionCopyConfig["contact"];
}) {
  void doodlesVisible;
  const c = copy ?? DEFAULT_SECTION_COPY.contact;

  const [isAnonymous, setIsAnonymous] = useState(false);
  const [authorName, setAuthorName] = useState("");
  const [message, setMessage] = useState("");
  const [formError, setFormError] = useState("");
  const [submitState, setSubmitState] = useState<
    "idle" | "loading" | "success" | "error"
  >("idle");

  const [siteUpvotes, setSiteUpvotes] = useState<number | null>(null);
  const [hasUpvotedSite, setHasUpvotedSite] = useState(false);
  const [upvoting, setUpvoting] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    let active = true;
    const rafId = window.requestAnimationFrame(() => {
      if (!active) return;
      try {
        setHasUpvotedSite(localStorage.getItem(SITE_UPVOTE_KEY) === "1");
      } catch {
        // ignore storage errors
      }
    });

    fetch("/api/feedback/site-upvote", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (active && data && typeof data.upvotes === "number") {
          setSiteUpvotes(data.upvotes);
        }
      })
      .catch(() => {});

    return () => {
      active = false;
      window.cancelAnimationFrame(rafId);
    };
  }, []);

  const handleToggleSiteUpvote = async () => {
    if (upvoting) return;
    setUpvoting(true);

    const nextVoted = !hasUpvotedSite;
    const action: "up" | "down" = nextVoted ? "up" : "down";
    const delta = nextVoted ? 1 : -1;

    setHasUpvotedSite(nextVoted);
    setSiteUpvotes((prev) => Math.max(0, (prev ?? 0) + delta));
    try {
      localStorage.setItem(SITE_UPVOTE_KEY, nextVoted ? "1" : "0");
    } catch {
      // ignore storage errors
    }

    try {
      const res = await fetch("/api/feedback/site-upvote", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action }),
      });
      if (res.ok) {
        const data = await res.json();
        if (typeof data.upvotes === "number") {
          setSiteUpvotes(data.upvotes);
        }
      }
    } catch {
      setHasUpvotedSite(!nextVoted);
      setSiteUpvotes((prev) => Math.max(0, (prev ?? 0) - delta));
      try {
        localStorage.setItem(SITE_UPVOTE_KEY, !nextVoted ? "1" : "0");
      } catch {
        // ignore storage errors
      }
    } finally {
      setUpvoting(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError("");

    const finalAuthor = isAnonymous ? "Anonim" : authorName.trim();
    if (!finalAuthor || finalAuthor.length < 2) {
      setFormError(
        c.nameMinError ||
          "Isi nama minimal 2 karakter, atau centang Kirim Anonim."
      );
      return;
    }
    if (message.trim().length < 4) {
      setFormError(
        c.messageMinError || "Tulis saran atau kritik minimal 4 karakter."
      );
      return;
    }

    setSubmitState("loading");
    try {
      const res = await fetch("/api/feedback", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          authorName: finalAuthor,
          category: "SARAN",
          message: message.trim(),
        }),
      });
      const body = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(body.error || "Gagal mengirim masukan.");
      }

      setAuthorName("");
      setMessage("");
      setSubmitState("success");
      window.setTimeout(() => setSubmitState("idle"), 4500);
    } catch (err) {
      setSubmitState("error");
      setFormError(
        err instanceof Error ? err.message : "Terjadi kesalahan saat mengirim."
      );
    }
  };

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(email);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // ignore clipboard errors
    }
  };

  const inputCls =
    "w-full min-h-[44px] px-0 py-3 bg-transparent border-0 border-b border-ink/20 rounded-none text-sm text-ink placeholder:text-muted/65 focus:border-ink focus:outline-none transition-colors";

  return (
    <section
      id="contact"
      className="section-pad overflow-x-clip bg-transparent"
    >
      <div className="page-container">
        <SectionHeader
          title={c.heading || "Contact & Feedback."}
          aside={
            <p>
              {c.availabilityAnnotation ||
                "Masukan kamu dikirim langsung ke pemilik website."}
            </p>
          }
        />

        <div className="grid grid-cols-1 md:grid-cols-12 gap-12 lg:gap-16 items-start">
          {/* LEFT 5 COLS: Upvote + Direct Email & Socials */}
          <div className="md:col-span-5 space-y-10 min-w-0">
            <p className="font-display font-medium text-xl sm:text-2xl tracking-[-0.02em] leading-snug text-ink text-balance">
              {c.leadCopy ||
                "Suka dengan website ini? Beri upvote atau kirim saran dan kritik secara privat."}
            </p>

            {/* Hairline Website Upvote Row */}
            <div className="py-5 border-y border-ink/10 flex items-center justify-between gap-4">
              <div className="min-w-0">
                <p className="text-xs text-muted">
                  {c.upvoteEyebrow || "Apresiasi"}
                </p>
                <p className="mt-0.5 font-display font-semibold text-base text-ink">
                  {hasUpvotedSite
                    ? c.upvoteThanks || "Terima kasih atas upvote-nya"
                    : c.upvotePrompt || "Dukung website ini"}
                </p>
              </div>

              <button
                type="button"
                onClick={handleToggleSiteUpvote}
                disabled={upvoting}
                aria-pressed={hasUpvotedSite}
                aria-label={
                  hasUpvotedSite
                    ? "Batalkan upvote website"
                    : "Upvote website ini"
                }
                className={cn(
                  "shrink-0 min-w-[68px] min-h-[54px] px-3 py-2 border flex flex-col items-center justify-center gap-0.5 transition-all active:scale-95 focus:outline-none focus-visible:ring-2 focus-visible:ring-ink",
                  hasUpvotedSite
                    ? "bg-ink text-canvas border-ink font-bold"
                    : "bg-transparent text-ink border-ink/20 hover:border-ink"
                )}
              >
                <ChevronUp
                  className={cn(
                    "w-4 h-4 transition-transform",
                    hasUpvotedSite && "-translate-y-0.5"
                  )}
                  aria-hidden="true"
                />
                <span className="font-mono text-xs font-semibold tabular-nums">
                  {siteUpvotes === null ? "..." : siteUpvotes}
                </span>
              </button>
            </div>

            {/* Direct Email & Social Directory */}
            <div className="space-y-4">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs text-muted">
                  {c.directLabel || "Direct email"}
                </span>
                <button
                  type="button"
                  onClick={handleCopyEmail}
                  aria-label="Copy email address"
                  className="inline-flex items-center gap-1.5 min-h-[38px] text-xs text-muted hover:text-ink transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-ink"
                >
                  {copied ? (
                    <>
                      <Check
                        className="w-3.5 h-3.5 text-emerald-500"
                        aria-hidden="true"
                      />
                      <span>{c.copiedLabel}</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>{c.copyLabel}</span>
                    </>
                  )}
                </button>
              </div>

              <a
                href={`mailto:${email}`}
                className="font-display text-lg font-semibold tracking-tight flex items-center justify-between gap-2 min-h-[44px] underline underline-offset-4 decoration-ink/25 hover:decoration-ink transition-colors min-w-0"
              >
                <span className="min-w-0 truncate">{email}</span>
                <ArrowUpRight className="w-4 h-4 shrink-0" aria-hidden="true" />
              </a>

              {socialLinks.length > 0 && (
                <div className="pt-4 border-t border-ink/10 divide-y divide-ink/10">
                  {socialLinks.map((s) => {
                    const preset = detectSocialPreset(s);
                    return (
                      <a
                        key={s.id}
                        href={s.url}
                        target={s.url.startsWith("http") ? "_blank" : undefined}
                        rel={s.url.startsWith("http") ? "noreferrer" : undefined}
                        className="group flex items-center justify-between gap-3 py-3 min-h-[44px] text-ink hover:opacity-75 transition-opacity"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <SocialPlatformIcon
                            presetKey={preset.key}
                            className="w-4 h-4 text-muted group-hover:text-ink transition-colors shrink-0"
                          />
                          <span className="font-sans font-medium text-sm truncate">
                            {s.label}
                          </span>
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
                          <span className="hidden sm:inline text-xs text-muted">
                            {preset.tagline}
                          </span>
                          <ArrowUpRight
                            className="w-3.5 h-3.5 text-muted group-hover:text-ink transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                            aria-hidden="true"
                          />
                        </div>
                      </a>
                    );
                  })}
                </div>
              )}
            </div>
          </div>

          {/* RIGHT 7 COLS: Unboxed Architectural Private Form */}
          <div className="md:col-span-7 min-w-0">
            <form
              onSubmit={handleSubmit}
              noValidate
              className="space-y-7"
            >
              <div className="border-b border-ink/10 pb-4">
                <h3 className="font-display font-semibold text-xl tracking-tight text-ink">
                  {c.formHeading || "Kirim Saran & Kritik"}
                </h3>
                <p className="text-sm text-muted mt-1">
                  {c.formNote ||
                    "Masukan dikirim secara privat ke dashboard pemilik dan tidak ditampilkan ke publik."}
                </p>
              </div>

              {/* Field 1: Nama */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <label
                    htmlFor="fb-author"
                    className="text-xs text-muted"
                  >
                    {(c.nameLabel || "Nama").replace(/^\d+\s*\/\s*/, "")}
                  </label>
                  <label className="inline-flex items-center gap-2 text-xs text-muted select-none cursor-pointer">
                    <input
                      type="checkbox"
                      checked={isAnonymous}
                      onChange={(e) => setIsAnonymous(e.target.checked)}
                      className="w-4 h-4 accent-ink"
                    />
                    <span>{c.anonymousLabel || "Kirim Anonim"}</span>
                  </label>
                </div>
                <input
                  id="fb-author"
                  type="text"
                  disabled={isAnonymous}
                  value={isAnonymous ? "Anonim" : authorName}
                  onChange={(e) => setAuthorName(e.target.value)}
                  placeholder={c.namePlaceholder || "Nama kamu"}
                  maxLength={80}
                  className={cn(inputCls, isAnonymous && "opacity-50")}
                />
              </div>

              {/* Field 2: Saran / Kritik */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <label
                    htmlFor="fb-message"
                    className="text-xs text-muted"
                  >
                    {(c.messageLabel || "Saran & Kritik").replace(/^\d+\s*\/\s*/, "")}
                  </label>
                  <span className="font-mono text-[11px] text-muted tabular-nums">
                    {message.length}/2000
                  </span>
                </div>
                <textarea
                  id="fb-message"
                  rows={5}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder={
                    c.messagePlaceholder ||
                    "Tulis saran atau kritik kamu untuk website ini..."
                  }
                  maxLength={2000}
                  className={cn(inputCls, "resize-y min-h-[130px]")}
                />
              </div>

              {formError && (
                <p
                  role="alert"
                  className="text-xs text-red-500 border-l-2 border-red-500 pl-3 py-1"
                >
                  {formError}
                </p>
              )}

              {submitState === "success" && (
                <p
                  role="status"
                  className="text-xs text-emerald-500 border-l-2 border-emerald-500 pl-3 py-1"
                >
                  {c.successMessage ||
                    "Terima kasih! Saran dan kritik kamu sudah tersimpan untuk pemilik website."}
                </p>
              )}

              <button
                type="submit"
                disabled={submitState === "loading"}
                className="w-full sm:w-auto min-h-[48px] px-7 bg-ink text-canvas font-medium text-sm inline-flex items-center justify-center gap-2 hover:opacity-80 active:scale-[0.99] transition-all disabled:opacity-50"
              >
                <Send className="w-4 h-4" aria-hidden="true" />
                <span>
                  {submitState === "loading"
                    ? c.submittingLabel || "Mengirim..."
                    : c.submitLabel || "Kirim Saran & Kritik"}
                </span>
              </button>
            </form>
          </div>
        </div>
      </div>
    </section>
  );
}
