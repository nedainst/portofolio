import React, { Suspense } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getPortfolioData } from "@/lib/portfolio";
import { SiteShell } from "@/components/layout/SiteShell";
import { SteamGameDetailClient } from "@/components/steam/SteamGameDetailClient";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ appid: string }>;
}): Promise<Metadata> {
  const { appid } = await params;
  const data = await getPortfolioData("PUBLISHED");
  return {
    title: `Steam Game #${appid} - ${data.siteSettings.ownerName}`,
    description: `Playtime, achievement progress, and Steam stats for App #${appid}.`,
  };
}

async function SteamGameLoader({ appid }: { appid: number }) {
  const data = await getPortfolioData("PUBLISHED");
  const steamId = data.siteSettings.sectionCopyConfig.steam?.steamId || "";

  return (
    <SiteShell data={data}>
      <SteamGameDetailClient appid={appid} steamId={steamId} />
    </SiteShell>
  );
}

export default async function SteamGameDetailPage({
  params,
}: {
  params: Promise<{ appid: string }>;
}) {
  const { appid: rawAppId } = await params;
  const appid = Number(rawAppId);
  if (!Number.isInteger(appid) || appid <= 0) {
    notFound();
  }

  return (
    <Suspense
      fallback={<div className="min-h-screen bg-canvas" aria-hidden="true" />}
    >
      <SteamGameLoader appid={appid} />
    </Suspense>
  );
}
