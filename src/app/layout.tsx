import React, { Suspense } from "react";
import type { Metadata } from "next";
import { Geist, Geist_Mono, Instrument_Serif } from "next/font/google";
import "./globals.css";
import { GlobalSmoothCursor } from "@/components/ui/GlobalSmoothCursor";
import { PageTransitionProvider } from "@/components/layout/PageTransition";
import { Analytics } from "@vercel/analytics/next";
import { getPortfolioData } from "@/lib/portfolio";
import { cn } from "@/lib/utils";

const geistSans = Geist({
  subsets: ["latin"],
  variable: "--font-geist-sans",
  weight: ["400", "500", "600", "700", "800"],
});

const geistMono = Geist_Mono({
  subsets: ["latin"],
  variable: "--font-geist-mono",
  weight: ["400", "500", "600"],
});

const editorialSerif = Instrument_Serif({
  subsets: ["latin"],
  variable: "--font-editorial-serif",
  weight: ["400"],
  style: ["normal", "italic"],
});

export async function generateMetadata(): Promise<Metadata> {
  const baseUrl = new URL(
    process.env.NEXT_PUBLIC_SITE_URL || "https://thieyyproject.vercel.app"
  );

  try {
    const data = await getPortfolioData("PUBLISHED");
    const { siteSettings } = data;
    const title =
      siteSettings.seoTitle ||
      siteSettings.websiteTitle ||
      "Thieyy / Creative Developer & Digital Playground";
    const description =
      siteSettings.seoDescription ||
      siteSettings.websiteDescription ||
      "Hand-drawn digital playground, interactive 3D web experiences, and experimental Swiss-grid interfaces.";
    const faviconUrl = siteSettings.favicon?.trim() || undefined;
    const ogImageUrl = siteSettings.ogImage?.trim() || undefined;

    return {
      metadataBase: baseUrl,
      title,
      description,
      icons: faviconUrl
        ? {
            icon: [{ url: faviconUrl }],
            shortcut: [{ url: faviconUrl }],
            apple: [{ url: faviconUrl }],
          }
        : undefined,
      openGraph: {
        title,
        description,
        type: "website",
        images: ogImageUrl ? [{ url: ogImageUrl }] : undefined,
      },
      twitter: {
        card: ogImageUrl ? "summary_large_image" : "summary",
        title,
        description,
        images: ogImageUrl ? [ogImageUrl] : undefined,
      },
    };
  } catch {
    return {
      metadataBase: baseUrl,
      title: "Thieyy / Creative Developer & Digital Playground",
      description:
        "Hand-drawn digital playground, interactive 3D web experiences, and experimental Swiss-grid interfaces.",
    };
  }
}

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={cn(
        "dark",
        "antialiased",
        geistSans.variable,
        geistMono.variable,
        editorialSerif.variable,
        "font-sans"
      )}
    >
      <body className="min-h-screen flex flex-col paper-grain bg-canvas text-ink selection:bg-accent selection:text-white relative">
        <div aria-hidden="true" className="topo-bg-layer" />
        <script
          dangerouslySetInnerHTML={{
            __html:
              "try{if(localStorage.getItem('portfolio_theme')==='light'){document.documentElement.classList.remove('dark');}else{document.documentElement.classList.add('dark');}var forceIntro=window.location.search.indexOf('intro=1')!==-1;if(forceIntro){sessionStorage.removeItem('portfolio_welcome_seen');delete document.documentElement.dataset.skipWelcome;}else if(sessionStorage.getItem('portfolio_welcome_seen')==='1'||window.matchMedia('(prefers-reduced-motion: reduce)').matches){document.documentElement.dataset.skipWelcome='1';}}catch(e){}",
          }}
        />
        <Suspense fallback={null}>
          <PageTransitionProvider>{children}</PageTransitionProvider>
        </Suspense>
        <div id="cursor-root">
          <Suspense fallback={null}>
            <GlobalSmoothCursor />
          </Suspense>
        </div>
        <Analytics />
      </body>
    </html>
  );
}
