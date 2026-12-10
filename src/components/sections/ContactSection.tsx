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
  const c = copy ?? DEFAULT_SECTION_COPY.contact;

  // Private 2-field Saran & Kritik form state
  const [isAnonymous, setIsAnonymous] = useState(false);
  const [authorName, setAuthorName] = useState("");
  const [message, setMessage] = useState("");
  const [formError, setFormError] = useState("");
  const [submitState, setSubmitState] = useState<
    "idle" | "loading" | "success" | "error"
  >("idle");

  // Website Upvote state
  const [siteUpvotes, setSiteUpvotes] = useState<number | null>(null);
  const [hasUpvotedSite, setHasUpvotedSite] = useState(false);
  const [upvoting, setUpvoting] = useState(false);

  // Copy email state
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    try {
      setHasUpvotedSite(localStorage.getItem(SITE_UPVOTE_KEY) === "1");
    } catch {
      // ignore storage errors
    }

    fetch("/api/feedback/site-upvote", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (data && typeof data.upvotes === "number") {
          setSiteUpvotes(data.upvotes);
        }
      })
      .catch(() => {});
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
    "w-full min-h-[44px] px-3.5 py-2.5 bg-canvas border border-ink/20 rounded-[3px] text-sm text-ink focus:border-accent focus:outline-none transition-colors";

  return (
    <section
      id="contact"
      className="section-pad border-t border-ink/15 overflow-x-clip"
    >
      <div className="page-container">
        <SectionHeader
          number="08"
          eyebrow={c.eyebrow || "FEEDBACK / SARAN & KRITIK"}
          title={c.heading || "Saran, Kritik & Upvote."}
          aside={
            doodlesVisible ? (
              <span className="font-hand text-xl text-accent">
                {c.availabilityAnnotation || "masukan kamu masuk langsung ke pemilik web"}
              </span>
            ) : undefined
          }
        />

        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 lg:gap-14 items-start">
          {/* LEFT 5 COLS: Upvote Website + Direct Email & Socials */}
          <div className="md:col-span-5 space-y-6 min-w-0">
            <p className="font-display text-xl sm:text-2xl font-bold tracking-tight leading-snug text-balance">
              {c.leadCopy || "Suka dengan website ini? Beri upvote atau kirim saran dan kritik secara privat."}
            </p>

            {/* Tactile Website Upvote Card */}
            <div className="border border-ink/15 bg-paper p-5 rounded-[4px] flex items-center justify-between gap-4">
              <div className="min-w-0">
                <p className="font-display font-bold text-base text-ink">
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
                  "shrink-0 min-w-[68px] min-h-[58px] px-3 py-2 rounded-[4px] border flex flex-col items-center justify-center gap-0.5 transition-all active:scale-95",
                  hasUpvotedSite
                    ? "bg-accent text-white border-accent font-bold"
                    : "bg-canvas text-ink border-ink/25 hover:border-accent hover:text-accent"
                )}
              >
                <ChevronUp
                  className={cn(
                    "w-5 h-5 transition-transform",
                    hasUpvotedSite && "-translate-y-0.5"
                  )}
                  aria-hidden="true"
                />
                <span className="font-mono text-xs font-bold tabular-nums">
                  {siteUpvotes === null ? "..." : siteUpvotes}
                </span>
              </button>
            </div>

            {/* Direct Email & Social Links */}
            <div className="border border-ink/15 bg-paper p-5 rounded-[4px] space-y-4">
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-muted">
                  {c.directLabel || "Direct Email"}
                </span>
                <button
                  type="button"
                  onClick={handleCopyEmail}
                  aria-label="Copy email address"
                  className="inline-flex items-center gap-1.5 min-h-[44px] px-3 border border-ink/25 rounded-[3px] text-[11px] font-mono uppercase tracking-[0.14em] hover:border-accent hover:text-accent active:scale-[0.97] transition-all"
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
                className="font-sans text-sm sm:text-base font-bold tracking-tight flex items-center justify-between gap-2 min-h-[44px] underline underline-offset-4 decoration-ink/35 hover:text-accent hover:decoration-accent transition-colors min-w-0"
              >
                <span className="min-w-0 truncate">{email}</span>
                <ArrowUpRight className="w-4 h-4 shrink-0" aria-hidden="true" />
              </a>

              {socialLinks.length > 0 && (
                <div className="pt-3 border-t border-ink/10 grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {socialLinks.map((s) => {
                    const preset = detectSocialPreset(s);
                    return (
                      <a
                        key={s.id}
                        href={s.url}
                        target={s.url.startsWith("http") ? "_blank" : undefined}
                        rel={s.url.startsWith("http") ? "noreferrer" : undefined}
                        className={cn(
                          "group flex items-center justify-between gap-2.5 min-h-[48px] px-3 py-2 rounded-lg border border-ink/15 bg-canvas transition-all duration-200 hover:-translate-y-0.5",
                          preset.hoverBorder
                        )}
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <span
                            className={cn(
                              "w-8 h-8 rounded-md flex items-center justify-center shrink-0 transition-transform duration-200 group-hover:scale-105",
                              preset.badgeBg
                            )}
                          >
                            <SocialPlatformIcon presetKey={preset.key} className="w-4 h-4" />
                          </span>
                          <div className="min-w-0">
                            <span
                              className={cn(
                                "block font-display font-bold text-xs text-ink truncate transition-colors",
                                preset.hoverText
                              )}
                            >
                              {s.label}
                            </span>
                            <span className="block font-mono text-[10px] text-muted truncate">
                              {preset.tagline}
                            </span>
                          </div>
                        </div>
                        <ArrowUpRight
                          className={cn(
                            "w-3.5 h-3.5 text-muted shrink-0 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5",
                            preset.hoverText
                          )}
                          aria-hidden="true"
                        />
                      </a>
                    );
                  })}
                </div>
              )}
            </div>
          </div>

          {/* RIGHT 7 COLS: Clean Private 2-Field Form (Nama + Saran & Kritik) */}
          <div className="md:col-span-7 min-w-0">
            <form
              onSubmit={handleSubmit}
              noValidate
              className="border border-ink/15 bg-paper p-5 sm:p-7 rounded-[4px] space-y-5"
            >
              <div className="border-b border-ink/10 pb-3.5">
                <h3 className="font-display font-bold text-lg sm:text-xl tracking-tight">
                  {c.formHeading || "Kirim Saran & Kritik"}
                </h3>
                <p className="text-xs sm:text-sm text-muted mt-1">
                  {c.formNote ||
                    "Masukan dikirim secara privat ke dashboard pemilik dan tidak ditampilkan ke publik."}
                </p>
              </div>

              {/* Field 1: Nama */}
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <label
                    htmlFor="fb-author"
                    className="text-xs font-medium text-muted"
                  >
                    {(c.nameLabel || "Nama").replace(/^\d+\s*\/\s*/, "")}
                  </label>
                  <label className="inline-flex items-center gap-2 text-xs text-muted select-none">
                    <input
                      type="checkbox"
                      checked={isAnonymous}
                      onChange={(e) => setIsAnonymous(e.target.checked)}
                      className="w-4 h-4 accent-accent rounded"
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
                  className={cn(inputCls, isAnonymous && "opacity-60")}
                />
              </div>

              {/* Field 2: Saran / Kritik */}
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <label
                    htmlFor="fb-message"
                    className="text-xs font-medium text-muted"
                  >
                    {(c.messageLabel || "Saran & Kritik").replace(/^\d+\s*\/\s*/, "")}
                  </label>
                  <span className="font-mono text-[10px] text-muted tabular-nums">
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
                  className="text-xs font-medium text-accent border border-accent/35 bg-accent/10 px-3.5 py-2.5 rounded-[3px]"
                >
                  {formError}
                </p>
              )}

              {submitState === "success" && (
                <p
                  role="status"
                  className="text-xs font-medium text-emerald-500 border border-emerald-500/35 bg-emerald-500/10 px-3.5 py-2.5 rounded-[3px]"
                >
                  {c.successMessage ||
                    "Terima kasih! Saran dan kritik kamu sudah tersimpan untuk pemilik website."}
                </p>
              )}

              <button
                type="submit"
                disabled={submitState === "loading"}
                className="w-full sm:w-auto min-h-[48px] px-7 rounded-[3px] bg-ink text-canvas font-display font-bold text-sm tracking-wide inline-flex items-center justify-center gap-2 hover:bg-accent hover:text-white active:scale-[0.99] transition-all disabled:opacity-60"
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
