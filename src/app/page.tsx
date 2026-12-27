import React, { Suspense } from "react";
import type { Metadata } from "next";
import { getPortfolioData } from "@/lib/portfolio";
import { PortfolioShell } from "@/components/PortfolioShell";
import { WelcomeHomeGate } from "@/components/layout/WelcomeIntro";

export async function generateMetadata(): Promise<Metadata> {
  const data = await getPortfolioData("PUBLISHED");
  const { siteSettings } = data;
  return {
    title: siteSettings.seoTitle || siteSettings.websiteTitle,
    description: siteSettings.seoDescription || siteSettings.websiteDescription,
    openGraph: {
      title: siteSettings.seoTitle || siteSettings.websiteTitle,
      description:
        siteSettings.seoDescription || siteSettings.websiteDescription,
      type: "website",
      images: siteSettings.ogImage ? [{ url: siteSettings.ogImage }] : undefined,
    },
  };
}

async function PortfolioLoader() {
  const data = await getPortfolioData("PUBLISHED");
  const { siteSettings, themeSettings, galleryImages, aboutContent } = data;
  const previewImages = Array.from(
    new Set(
      [
        ...galleryImages.map((img) => img.url),
        aboutContent.profileImage || "",
      ].filter(Boolean)
    )
  ).slice(0, 2);

  return (
    <WelcomeHomeGate
      initialMeta={{
        logoText: siteSettings.logoText,
        ownerName: siteSettings.ownerName,
        mainRole: siteSettings.mainRole,
        doodlesVisible: themeSettings.doodleVisibility,
        previewImages,
        copy: siteSettings.sectionCopyConfig.welcome,
      }}
    >
      <PortfolioShell data={data} />
    </WelcomeHomeGate>
  );
}

export default function HomePage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-canvas" aria-hidden="true" />}>
      <PortfolioLoader />
    </Suspense>
  );
}
