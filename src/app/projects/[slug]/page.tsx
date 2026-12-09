import React, { Suspense } from "react";
import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, ExternalLink, GitBranch } from "lucide-react";
import { getPortfolioData, getProjectBySlug } from "@/lib/portfolio";
import { SiteShell } from "@/components/layout/SiteShell";
import {
  ScribbleUnderline,
  SketchFrame,
} from "@/components/ui/HandDrawnPrimitives";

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
  const doodlesVisible = portfolioData.themeSettings.doodleVisibility;
  const accent = project.accentColor || "var(--accent-primary)";

  return (
    <SiteShell data={portfolioData}>
      <article className="section-pad">
        <div className="page-container">
          {/* Top Breadcrumb Bar */}
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-ink/15 pb-5 mb-10 sm:mb-14">
            <Link
              href="/works/projects"
              className="inline-flex items-center gap-2 min-h-[44px] font-mono text-[11px] uppercase tracking-[0.2em] text-muted hover:text-ink transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Back to Projects</span>
            </Link>

            <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-muted">
              {pd.eyebrowPrefix} {project.category}
            </span>
          </div>

          {/* Editorial Header */}
          <header className="mb-12 sm:mb-16">
            <div className="flex flex-wrap items-center gap-3 mb-4 font-mono text-[11px] uppercase tracking-[0.2em]">
              <span className="text-accent font-semibold">
                {project.category}
              </span>
              {project.completionDate && (
                <>
                  <span className="text-muted">/</span>
                  <span className="font-hand text-xl text-muted normal-case tracking-normal">
                    {project.completionDate}
                  </span>
                </>
              )}
            </div>

            <h1 className="font-display text-[clamp(2rem,6vw,4.5rem)] font-extrabold tracking-[-0.03em] leading-[0.96] mb-4 break-words max-w-4xl">
              {project.title}
            </h1>

            {doodlesVisible && (
              <ScribbleUnderline className="w-32 sm:w-44 text-orange/80 mb-6" />
            )}

            <p className="text-lg sm:text-xl text-ink/80 leading-relaxed max-w-3xl mb-8">
              {project.shortDescription}
            </p>

            <div className="flex flex-wrap items-center gap-4">
              {project.projectUrl && (
                <a
                  href={project.projectUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="min-h-[48px] bg-ink text-canvas px-6 py-3 rounded-[2px] font-display font-bold text-sm inline-flex items-center gap-2 hover:bg-accent hover:text-white transition-colors"
                >
                  <ExternalLink className="w-4 h-4" />
                  <span>{pd.liveLabel}</span>
                </a>
              )}
              {project.githubUrl && (
                <a
                  href={project.githubUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="min-h-[48px] border border-ink/30 bg-paper px-6 py-3 rounded-[2px] font-display font-bold text-sm inline-flex items-center gap-2 hover:border-ink transition-colors"
                >
                  <GitBranch className="w-4 h-4" />
                  <span>{pd.sourceLabel}</span>
                </a>
              )}
            </div>
          </header>

          {/* Lead Visual in SketchFrame */}
          <div className="mb-14 sm:mb-20">
            <SketchFrame showFrame={doodlesVisible}>
              <div className="relative aspect-[16/9] overflow-hidden border border-ink/15 bg-paper rounded-[2px]">
                {project.thumbnail ? (
                  <Image
                    src={project.thumbnail}
                    alt={project.title}
                    fill
                    sizes="(max-width: 1024px) 94vw, 80vw"
                    className="object-cover"
                    priority
                  />
                ) : (
                  <div className="w-full h-full relative flex flex-col justify-between p-6 sm:p-10">
                    <div
                      aria-hidden="true"
                      className="absolute inset-0 opacity-[0.1]"
                      style={{
                        backgroundImage: `linear-gradient(to right, ${accent} 1px, transparent 1px), linear-gradient(to bottom, ${accent} 1px, transparent 1px)`,
                        backgroundSize: "32px 32px",
                      }}
                    />
                    <div className="relative flex justify-between font-mono text-[11px] uppercase tracking-[0.2em] text-muted">
                      <span>{pd.plateLabel}</span>
                      <span>{project.category}</span>
                    </div>
                    <p
                      className="relative my-auto font-display text-3xl sm:text-5xl font-extrabold tracking-tight"
                      style={{ color: accent }}
                    >
                      {project.title}
                    </p>
                    <div className="relative font-mono text-[11px] uppercase tracking-[0.18em] text-muted">
                      {project.technologiesList.join(" · ")}
                    </div>
                  </div>
                )}
              </div>
            </SketchFrame>
          </div>

          {/* Editorial Case Study Body */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16">
            <div className="lg:col-span-8 space-y-12 min-w-0">
              {project.overview && (
                <section>
                  <h2 className="font-mono text-[11px] uppercase tracking-[0.2em] text-muted mb-3">
                    Overview
                  </h2>
                  <p className="text-base sm:text-lg leading-relaxed text-ink/90 whitespace-pre-line max-w-[65ch]">
                    {project.overview}
                  </p>
                </section>
              )}

              {project.challenge && (
                <section className="pt-8 border-t border-ink/15">
                  <h2 className="font-mono text-[11px] uppercase tracking-[0.2em] text-muted mb-3">
                    Challenge &amp; Background
                  </h2>
                  <p className="text-base sm:text-lg leading-relaxed text-ink/90 whitespace-pre-line max-w-[65ch]">
                    {project.challenge}
                  </p>
                </section>
              )}

              {project.solution && (
                <section className="pt-8 border-t border-ink/15">
                  <h2 className="font-mono text-[11px] uppercase tracking-[0.2em] text-muted mb-3">
                    Solution &amp; Process
                  </h2>
                  <p className="text-base sm:text-lg leading-relaxed text-ink/90 whitespace-pre-line max-w-[65ch]">
                    {project.solution}
                  </p>
                </section>
              )}

              {project.images.length > 0 && (
                <section className="pt-8 border-t border-ink/15 space-y-6">
                  <h2 className="font-mono text-[11px] uppercase tracking-[0.2em] text-muted">
                    {pd.galleryHeading}
                  </h2>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                    {project.images.map((img) => (
                      <figure key={img.id} className="space-y-2.5">
                        <div className="relative aspect-[16/10] overflow-hidden border border-ink/15 bg-paper rounded-[2px]">
                          <Image
                            src={img.url}
                            alt={img.alt || project.title}
                            fill
                            sizes="(max-width: 640px) 92vw, 40vw"
                            className="object-cover"
                          />
                        </div>
                        {img.caption && (
                          <figcaption className="font-hand text-lg text-muted">
                            {img.caption}
                          </figcaption>
                        )}
                      </figure>
                    ))}
                  </div>
                </section>
              )}
            </div>

            {/* Right Metadata Rail */}
            <aside className="lg:col-span-4 space-y-8 min-w-0 lg:sticky lg:top-28 self-start">
              {project.technologiesList.length > 0 && (
                <div className="border-t border-ink/15 pt-5">
                  <h2 className="font-mono text-[11px] uppercase tracking-[0.2em] text-muted mb-3">
                    {pd.techHeading}
                  </h2>
                  <ul className="flex flex-wrap gap-2">
                    {project.technologiesList.map((tech) => (
                      <li
                        key={tech}
                        className="px-2.5 py-1 border border-ink/20 bg-paper rounded-[2px] font-mono text-xs"
                      >
                        {tech}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {project.featuresList.length > 0 && (
                <div className="border-t border-ink/15 pt-5">
                  <h2 className="font-mono text-[11px] uppercase tracking-[0.2em] text-muted mb-3">
                    {pd.featuresHeading}
                  </h2>
                  <ul className="space-y-2.5 text-sm text-ink/85">
                    {project.featuresList.map((feat, idx) => (
                      <li key={idx} className="flex items-start gap-2.5">
                        <span className="font-mono text-[11px] text-accent mt-0.5">
                          {String(idx + 1).padStart(2, "0")}
                        </span>
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </aside>
          </div>

          {/* Previous & Next Project Navigation */}
          {(prevProject || nextProject) && (
            <nav
              aria-label="Project Pagination"
              className="mt-16 sm:mt-24 pt-8 border-t border-ink/15 grid grid-cols-1 sm:grid-cols-2 gap-6"
            >
              {prevProject ? (
                <Link
                  href={`/projects/${prevProject.slug}`}
                  className="group p-5 border border-ink/15 bg-paper/50 hover:border-ink rounded-[2px] transition-colors flex flex-col gap-1.5"
                >
                  <span className="inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.2em] text-muted">
                    <ArrowLeft className="w-3.5 h-3.5" />
                    <span>Previous Project</span>
                  </span>
                  <span className="font-display text-xl sm:text-2xl font-extrabold group-hover:text-accent transition-colors">
                    {prevProject.title}
                  </span>
                </Link>
              ) : (
                <div />
              )}

              {nextProject && (
                <Link
                  href={`/projects/${nextProject.slug}`}
                  className="group p-5 border border-ink/15 bg-paper/50 hover:border-ink rounded-[2px] transition-colors flex flex-col sm:items-end gap-1.5 sm:text-right"
                >
                  <span className="inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.2em] text-muted">
                    <span>{pd.nextLabel}</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </span>
                  <span className="font-display text-xl sm:text-2xl font-extrabold group-hover:text-accent transition-colors">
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
    <Suspense fallback={<div className="min-h-screen bg-canvas" aria-hidden="true" />}>
      <ProjectDetailContent params={params} />
    </Suspense>
  );
}
