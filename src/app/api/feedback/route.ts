import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/db";

const createFeedbackSchema = z.object({
  authorName: z.string().trim().min(1, "Nama wajib diisi").max(80),
  category: z.enum(["SARAN", "KRITIK", "FITUR", "APRESIASI"]).default("SARAN"),
  title: z.string().trim().max(120).optional(),
  message: z.string().trim().min(4, "Saran atau kritik minimal 4 karakter").max(2000),
});

export interface FeedbackRow {
  id: string;
  authorName: string;
  category: string;
  title: string;
  message: string;
  upvotes: number;
  status: string;
  ownerReply: string | null;
  createdAt: string;
  updatedAt: string;
}

export async function POST(req: Request) {
  try {
    const json = await req.json();
    const parsed = createFeedbackSchema.safeParse(json);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Input tidak valid", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const { authorName, category, message } = parsed.data;
    const title = parsed.data.title?.trim() || "Saran & Kritik";

    const created = await prisma.feedbackItem.create({
      data: {
        authorName,
        category,
        title,
        message,
        upvotes: 1,
        status: "OPEN",
      },
      select: { id: true },
    });

    return NextResponse.json({ ok: true, id: created.id }, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: "Gagal menyimpan saran atau kritik saat ini." },
      { status: 500 }
    );
  }
}
