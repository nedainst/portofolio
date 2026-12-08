"use client";

import React, { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { TargetCursor } from "@/components/TargetCursor";

const CURSOR_SETTING_EVENT = "portfolio:cursor-setting";

let globalCmsCursorEnabled = true;

export function syncPortfolioCursorEnabled(enabled: boolean) {
  globalCmsCursorEnabled = enabled;
  if (typeof window !== "undefined") {
    window.dispatchEvent(
      new CustomEvent(CURSOR_SETTING_EVENT, { detail: enabled })
    );
  }
}

export function GlobalSmoothCursor() {
  const pathname = usePathname();
  const [reducedMotion, setReducedMotion] = useState(false);
  const [cmsEnabled, setCmsEnabled] = useState(globalCmsCursorEnabled);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReducedMotion(mq.matches);
    const onMqChange = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener("change", onMqChange);

    const onSetting = (e: Event) => {
      const customEvent = e as CustomEvent<boolean>;
      setCmsEnabled(Boolean(customEvent.detail));
    };
    window.addEventListener(CURSOR_SETTING_EVENT, onSetting);

    return () => {
      mq.removeEventListener("change", onMqChange);
      window.removeEventListener(CURSOR_SETTING_EVENT, onSetting);
    };
  }, []);

  useEffect(() => {
    if (pathname?.startsWith("/projects/") || pathname?.startsWith("/works/")) {
      globalCmsCursorEnabled = true;
      setCmsEnabled(true);
    }
  }, [pathname]);

  const isStudioRoute = pathname?.startsWith("/studio");

  if (isStudioRoute || reducedMotion || !cmsEnabled) {
    return null;
  }

  return (
    <TargetCursor
      spinDuration={2.2}
      hoverDuration={0.2}
      hideDefaultCursor
      parallaxOn
    />
  );
}
