import React, { Suspense } from "react";
import { redirect } from "next/navigation";
import { getCurrentAdmin } from "@/lib/auth";
import { getPortfolioData } from "@/lib/portfolio";
import { prisma } from "@/lib/db";
import { StudioDashboard } from "@/components/studio/StudioDashboard";

async function StudioLoader() {
  const admin = await getCurrentAdmin();
  if (!admin) {
    redirect("/studio/login");
  }

  const [draft, messages] = await Promise.all([
    getPortfolioData("DRAFT"),
    prisma.contactMessage.findMany({ orderBy: { createdAt: "desc" } }),
  ]);

  return (
    <StudioDashboard
      initialDraft={draft}
      initialMessages={messages.map((m) => ({
        ...m,
        createdAt: m.createdAt.toISOString(),
      }))}
      adminEmail={admin.email}
    />
  );
}

export default function StudioPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center bg-canvas text-ink">
          <p className="font-hand text-2xl text-muted">Loading Studio CMS...</p>
        </div>
      }
    >
      <StudioLoader />
    </Suspense>
  );
}
