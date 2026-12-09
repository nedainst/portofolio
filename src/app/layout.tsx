import React, { Suspense } from "react";
import type { Metadata } from "next";
import { Montserrat, Caveat, Geist, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import { GlobalSmoothCursor } from "@/components/ui/GlobalSmoothCursor";
import { PageTransitionProvider } from "@/components/layout/PageTransition";
import { cn } from "@/lib/utils";

const montserrat = Montserrat({
  subsets: ["latin"],
  variable: "--font-display",
  weight: ["500", "600", "700", "800"],
});

const geist = Geist({ subsets: ["latin"], variable: "--font-sans" });

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
  weight: ["400", "500", "600"],
});

const caveat = Caveat({
  subsets: ["latin"],
  variable: "--font-hand",
  weight: ["500", "600", "700"],
});

export const metadata: Metadata = {
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000"
  ),
  title: "Thieyy / Creative Developer & Digital Playground",
  description:
    "Hand-drawn digital playground, interactive 3D web experiences, and experimental Swiss-grid interfaces.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={cn(
        "dark",
        "h-full",
        "antialiased",
        montserrat.variable,
        caveat.variable,
        geist.variable,
        jetbrainsMono.variable,
        "font-sans"
      )}
    >
      <body className="min-h-full flex flex-col paper-grain bg-canvas text-ink selection:bg-accent selection:text-white">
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
      </body>
    </html>
  );
}
