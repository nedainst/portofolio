import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/db";

const SITE_UPVOTE_ID = "site-portfolio-upvote";

const voteSchema = z.object({
  action: z.enum(["up", "down"]).default("up"),
});

async function ensureCounterRow(): Promise<number> {
  const row = await prisma.feedbackItem.upsert({
    where: { id: SITE_UPVOTE_ID },
    update: {},
    create: {
      id: SITE_UPVOTE_ID,
      authorName: "SYSTEM",
      category: "APRESIASI",
      title: "Portfolio Upvotes",
      message: "Counter upvote website",
      upvotes: 0,
      status: "HIDDEN",
    },
    select: { upvotes: true },
  });
  return Number(row.upvotes) || 0;
}

export async function GET() {
  try {
    const upvotes = await ensureCounterRow();
    return NextResponse.json({ upvotes });
  } catch {
    return NextResponse.json({ upvotes: 0 }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const current = await ensureCounterRow();
    const body = await req.json().catch(() => ({}));
    const parsed = voteSchema.safeParse(body);
    const action = parsed.success ? parsed.data.action : "up";

    const updated = await prisma.feedbackItem.update({
      where: { id: SITE_UPVOTE_ID },
      data:
        action === "up"
          ? { upvotes: { increment: 1 } }
          : { upvotes: Math.max(0, current - 1) },
      select: { upvotes: true },
    });

    return NextResponse.json({ ok: true, upvotes: Number(updated.upvotes) || 0 });
  } catch {
    return NextResponse.json(
      { error: "Gagal memperbarui upvote." },
      { status: 500 }
    );
  }
}
