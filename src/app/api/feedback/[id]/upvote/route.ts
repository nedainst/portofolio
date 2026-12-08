import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/db";

const upvoteSchema = z.object({
  action: z.enum(["up", "down"]).default("up"),
});

export async function POST(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    if (!id) {
      return NextResponse.json({ error: "Missing id" }, { status: 400 });
    }

    const existing = await prisma.feedbackItem.findUnique({
      where: { id },
      select: { id: true, upvotes: true, status: true },
    });

    if (!existing || existing.status === "HIDDEN") {
      return NextResponse.json(
        { error: "Masukan tidak ditemukan" },
        { status: 404 }
      );
    }

    const body = await req.json().catch(() => ({}));
    const parsed = upvoteSchema.safeParse(body);
    const action = parsed.success ? parsed.data.action : "up";

    const updated = await prisma.feedbackItem.update({
      where: { id },
      data:
        action === "up"
          ? { upvotes: { increment: 1 } }
          : { upvotes: Math.max(0, existing.upvotes - 1) },
      select: { id: true, upvotes: true },
    });

    return NextResponse.json({
      ok: true,
      id: updated.id,
      upvotes: Number(updated.upvotes) || 0,
    });
  } catch {
    return NextResponse.json(
      { error: "Gagal memperbarui upvote." },
      { status: 500 }
    );
  }
}
