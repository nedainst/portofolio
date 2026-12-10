import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";

const SITE_VIEWS_ID = "site-portfolio-views";

async function ensureViewsRow(): Promise<number> {
  const row = await prisma.feedbackItem.upsert({
    where: { id: SITE_VIEWS_ID },
    update: {},
    create: {
      id: SITE_VIEWS_ID,
      authorName: "SYSTEM",
      category: "APRESIASI",
      title: "Portfolio Views",
      message: "Counter kunjungan website",
      upvotes: 0,
      status: "HIDDEN",
    },
    select: { upvotes: true },
  });
  return Number(row.upvotes) || 0;
}

export async function GET() {
  try {
    const views = await ensureViewsRow();
    return NextResponse.json({ views });
  } catch {
    return NextResponse.json({ views: 0 }, { status: 500 });
  }
}

export async function POST() {
  try {
    await ensureViewsRow();
    const updated = await prisma.feedbackItem.update({
      where: { id: SITE_VIEWS_ID },
      data: { upvotes: { increment: 1 } },
      select: { upvotes: true },
    });
    return NextResponse.json({ ok: true, views: Number(updated.upvotes) || 0 });
  } catch {
    return NextResponse.json(
      { error: "Failed to record view" },
      { status: 500 }
    );
  }
}
