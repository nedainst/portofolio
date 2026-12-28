import React, { Suspense } from "react";
import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  Calendar,
  Code2,
  ExternalLink,
  Layers,
  Sparkles,
} from "lucide-react";
import { getPortfolioData, getProjectBySlug } from "@/lib/portfolio";
import { SiteShell } from "@/components/layout/SiteShell";
import { SocialPlatformIcon } from "@/components/ui/SocialBrandBadge";

async function ProjectDetailContent({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [result, portfolioData] = await Promise.all([
    getProjectBySlug(slug),
    getPortfolioData("PUBLISHED"),
  ]);

  if (!result) {
    notFound();
  }

  const { project, prevProject, nextProject, projectDetailCopy: pd } = result;

  return (
    <SiteShell data={portfolioData}>
      <article className="py-8 sm:py-12 pb-16 sm:pb-24">
        <div className="page-container">
          {/* Top Breadcrumb Strip */}
          <div className="flex flex-wrap items-center justify-between gap-4 mb-8 sm:mb-10">
            <Link
              href="/works/projects"
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white border border-zinc-200/90 text-sm font-semibold text-zinc-700 hover:text-[#2c67ed] hover:border-[#2c67ed]/40 shadow-xs transition-all"
            >
              <ArrowLeft className="w-4 h-4" aria-hidden="true" />
              <span>Back to Projects</span>
            </Link>

            <div className="flex items-center gap-2">
              <span className="px-3.5 py-1.5 rounded-full bg-[#2c67ed]/10 text-[#2c67ed] text-xs font-semibold">
                {project.category}
              </span>
              {project.completionDate && (
                <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white border border-zinc-200/80 text-xs font-medium text-zinc-600 tabular-nums">
                  <Calendar className="w-3.5 h-3.5 text-zinc-400" aria-hidden="true" />
                  <span>{project.completionDate}</span>
                </span>
              )}
            </div>
          </div>

          {/* Hero Showcase Header + Lead Visual Card */}
          <header className="mb-10 sm:mb-12">
            <div className="max-w-4xl space-y-5">
              <h1 className="font-display font-black tracking-[-0.03em] leading-[1.02] text-[clamp(2rem,5.4vw,4rem)] text-zinc-950 break-words">
                {project.title}
              </h1>

              {project.shortDescription && (
                <p className="text-base sm:text-lg text-zinc-600 leading-relaxed max-w-3xl">
                  {project.shortDescription}
                </p>
              )}

              {(project.projectUrl || project.githubUrl) && (
                <div className="flex flex-wrap items-center gap-3 pt-2">
                  {project.projectUrl && (
                    <a
                      href={project.projectUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-2 min-h-[46px] px-6 py-2.5 rounded-xl bg-[#2c67ed] hover:bg-[#1d4ed8] text-white text-sm font-semibold brand-blue-glow hover:scale-[1.02] active:scale-[0.98] transition-all"
                    >
                      <ExternalLink className="w-4 h-4" aria-hidden="true" />
                      <span>{pd.liveLabel || "Live Demo"}</span>
                    </a>
                  )}
                  {project.githubUrl && (
                    <a
                      href={project.githubUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-2 min-h-[46px] px-6 py-2.5 rounded-xl bg-white border border-zinc-200/90 hover:border-[#2c67ed]/50 text-zinc-900 hover:text-[#2c67ed] text-sm font-semibold shadow-xs transition-all"
                    >
                      <SocialPlatformIcon
                        presetKey="github"
                        className="w-4 h-4"
                      />
                      <span>{pd.sourceLabel || "GitHub Repository"}</span>
                    </a>
                  )}
                </div>
              )}
            </div>

            {/* Lead Visual Card (Pure white rounded-2xl frame matching main Portofolio) */}
            <div className="mt-8 sm:mt-10 rounded-2xl light-elevated-card p-3 sm:p-4">
              <div className="relative aspect-[16/9] w-full rounded-xl overflow-hidden bg-zinc-100">
                {project.thumbnail ? (
                  <Image
                    src={project.thumbnail}
                    alt={project.title}
                    fill
                    sizes="(max-width: 1024px) 94vw, 1120px"
                    className="object-cover"
                    priority
                  />
                ) : (
                  <div className="w-full h-full flex flex-col items-center justify-center p-8 text-center bg-gradient-to-br from-zinc-100 to-zinc-200/80">
                    <Code2 className="w-10 h-10 text-[#2c67ed] mb-3" aria-hidden="true" />
                    <p className="font-display font-bold text-2xl sm:text-4xl text-zinc-900">
                      {project.title}
                    </p>
                    {project.technologiesList.length > 0 && (
                      <p className="mt-2 text-xs font-medium text-zinc-500">
                        {project.technologiesList.join(" · ")}
                      </p>
                    )}
                  </div>
                )}
              </div>
            </div>
          </header>

          {/* 2-Column Case Study Bento */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
            {/* LEFT 8 COLS: Overview, Challenge, Solution, Gallery */}
            <div className="lg:col-span-8 space-y-6 min-w-0">
              {project.overview && (
                <section className="rounded-2xl light-elevated-card p-6 sm:p-8 space-y-3">
                  <h2 className="font-display font-bold text-xl text-zinc-950">
                    Overview
                  </h2>
                  <p className="text-sm sm:text-base leading-relaxed text-zinc-600 whitespace-pre-line">
                    {project.overview}
                  </p>
                </section>
              )}

              {project.challenge && (
                <section className="rounded-2xl light-elevated-card p-6 sm:p-8 space-y-3">
                  <h2 className="font-display font-bold text-xl text-zinc-950">
                    Challenge &amp; Background
                  </h2>
                  <p className="text-sm sm:text-base leading-relaxed text-zinc-600 whitespace-pre-line">
                    {project.challenge}
                  </p>
                </section>
              )}

              {project.solution && (
                <section className="rounded-2xl light-elevated-card p-6 sm:p-8 space-y-3">
                  <h2 className="font-display font-bold text-xl text-zinc-950">
                    Solution &amp; Process
                  </h2>
                  <p className="text-sm sm:text-base leading-relaxed text-zinc-600 whitespace-pre-line">
                    {project.solution}
                  </p>
                </section>
              )}

              {project.images.length > 0 && (
                <section className="rounded-2xl light-elevated-card p-6 sm:p-8 space-y-5">
                  <h2 className="font-display font-bold text-xl text-zinc-950">
                    {pd.galleryHeading || "Project Gallery"}
                  </h2>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {project.images.map((img) => (
                      <figure key={img.id} className="space-y-2">
                        <div className="relative aspect-[16/10] rounded-xl overflow-hidden bg-zinc-100 border border-zinc-200/70">
                          <Image
                            src={img.url}
                            alt={img.alt || project.title}
                            fill
                            sizes="(max-width: 640px) 92vw, 40vw"
                            className="object-cover"
                          />
                        </div>
                        {img.caption && (
                          <figcaption className="text-xs text-zinc-500">
                            {img.caption}
                          </figcaption>
                        )}
                      </figure>
                    ))}
                  </div>
                </section>
              )}
            </div>

            {/* RIGHT 4 COLS: Sticky Tech Stack & Key Features Cards */}
            <aside className="lg:col-span-4 space-y-6 min-w-0 lg:sticky lg:top-28">
              {project.technologiesList.length > 0 && (
                <div className="rounded-2xl light-elevated-card p-6 space-y-4">
                  <div className="flex items-center gap-2.5">
                    <span className="w-8 h-8 rounded-xl bg-[#2c67ed]/10 text-[#2c67ed] flex items-center justify-center shrink-0">
                      <Layers className="w-4 h-4" aria-hidden="true" />
                    </span>
                    <h2 className="font-display font-bold text-base text-zinc-950">
                      {pd.techHeading || "Technologies Used"}
                    </h2>
                  </div>

                  <ul className="flex flex-wrap gap-2">
                    {project.technologiesList.map((tech) => (
                      <li
                        key={tech}
                        className="px-3 py-1.5 rounded-xl bg-zinc-100/90 border border-zinc-200/70 text-xs font-semibold text-zinc-800"
                      >
                        {tech}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {project.featuresList.length > 0 && (
                <div className="rounded-2xl light-elevated-card p-6 space-y-4">
                  <div className="flex items-center gap-2.5">
                    <span className="w-8 h-8 rounded-xl bg-[#2c67ed]/10 text-[#2c67ed] flex items-center justify-center shrink-0">
                      <Sparkles className="w-4 h-4" aria-hidden="true" />
                    </span>
                    <h2 className="font-display font-bold text-base text-zinc-950">
                      {pd.featuresHeading || "Key Features"}
                    </h2>
                  </div>

                  <ul className="space-y-3 text-sm text-zinc-600">
                    {project.featuresList.map((feat, idx) => (
                      <li key={idx} className="flex items-start gap-3">
                        <span className="w-6 h-6 rounded-full bg-[#2c67ed]/10 text-[#2c67ed] font-mono text-[11px] font-bold flex items-center justify-center shrink-0 mt-0.5 tabular-nums">
                          {idx + 1}
                        </span>
                        <span className="leading-relaxed">{feat}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </aside>
          </div>

          {/* Previous & Next Project Cards */}
          {(prevProject || nextProject) && (
            <nav
              aria-label="Project Pagination"
              className="mt-12 sm:mt-16 grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6"
            >
              {prevProject ? (
                <Link
                  href={`/projects/${prevProject.slug}`}
                  className="group rounded-2xl light-elevated-card p-5 sm:p-6 flex flex-col gap-1.5 transition-transform duration-200 hover:-translate-y-0.5"
                >
                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-zinc-500">
                    <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Previous Project</span>
                  </span>
                  <span className="font-display font-bold text-lg sm:text-xl text-zinc-950 group-hover:text-[#2c67ed] transition-colors">
                    {prevProject.title}
                  </span>
                </Link>
              ) : (
                <div />
              )}

              {nextProject && (
                <Link
                  href={`/projects/${nextProject.slug}`}
                  className="group rounded-2xl light-elevated-card p-5 sm:p-6 flex flex-col sm:items-end gap-1.5 sm:text-right transition-transform duration-200 hover:-translate-y-0.5"
                >
                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-zinc-500">
                    <span>{pd.nextLabel || "Next Project"}</span>
                    <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </span>
                  <span className="font-display font-bold text-lg sm:text-xl text-zinc-950 group-hover:text-[#2c67ed] transition-colors">
                    {nextProject.title}
                  </span>
                </Link>
              )}
            </nav>
          )}
        </div>
      </article>
    </SiteShell>
  );
}

export default function ProjectDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  return (
    <Suspense
      fallback={<div className="min-h-screen bg-[#fafafa]" aria-hidden="true" />}
    >
      <ProjectDetailContent params={params} />
    </Suspense>
  );
}
