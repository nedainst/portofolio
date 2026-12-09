import React, { Suspense } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getPortfolioData, getShortFilmBySlug } from "@/lib/portfolio";
import { SiteShell } from "@/components/layout/SiteShell";
import { FilmDetailClient } from "@/components/works/FilmDetailClient";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const [data, detail] = await Promise.all([
    getPortfolioData("PUBLISHED"),
    getShortFilmBySlug(slug),
  ]);
  if (!detail) {
    return { title: `Short Film - ${data.siteSettings.ownerName}` };
  }
  return {
    title: `${detail.film.title} - ${data.siteSettings.ownerName}`,
    description:
      detail.film.shortDescription?.slice(0, 160) ||
      `Short film by ${data.siteSettings.ownerName}.`,
  };
}

async function FilmDetailLoader({ slug }: { slug: string }) {
  const [data, detail] = await Promise.all([
    getPortfolioData("PUBLISHED"),
    getShortFilmBySlug(slug),
  ]);

  if (!detail) {
    notFound();
  }

  return (
    <SiteShell data={data}>
      <FilmDetailClient
        film={detail.film}
        index={detail.index}
        total={detail.total}
        prevFilm={detail.prevFilm}
        nextFilm={detail.nextFilm}
        doodlesVisible={data.themeSettings.doodleVisibility}
      />
    </SiteShell>
  );
}

export default async function ShortFilmDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  return (
    <Suspense fallback={<div className="min-h-screen bg-canvas" aria-hidden="true" />}>
      <FilmDetailLoader slug={slug} />
    </Suspense>
  );
}
