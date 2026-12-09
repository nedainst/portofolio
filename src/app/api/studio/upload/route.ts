import { NextResponse } from "next/server";
import { mkdir, writeFile } from "fs/promises";
import path from "path";
import crypto from "crypto";
import { put } from "@vercel/blob";
import { requireAdmin } from "@/lib/auth";

const ALLOWED_TYPES = new Set([
  "image/png",
  "image/jpeg",
  "image/webp",
  "image/gif",
  "image/svg+xml",
]);

const MAX_BYTES = 5 * 1024 * 1024; // 5MB

export async function POST(req: Request) {
  try {
    await requireAdmin();
    const formData = await req.formData();
    const file = formData.get("file");

    if (!file || !(file instanceof File)) {
      return NextResponse.json({ error: "No file uploaded" }, { status: 400 });
    }

    if (!ALLOWED_TYPES.has(file.type)) {
      return NextResponse.json(
        { error: "Unsupported image type. Use PNG, JPG, WEBP, GIF, or SVG." },
        { status: 400 }
      );
    }

    if (file.size > MAX_BYTES) {
      return NextResponse.json(
        { error: "Image exceeds 5MB limit." },
        { status: 400 }
      );
    }

    const ext = path.extname(file.name) || ".png";
    const safeName = `${Date.now()}-${crypto.randomBytes(6).toString("hex")}${ext}`;

    const blobToken =
      process.env.BLOB_READ_WRITE_TOKEN ||
      Object.entries(process.env).find(
        ([k, v]) => k.endsWith("_READ_WRITE_TOKEN") && Boolean(v)
      )?.[1];

    if (blobToken) {
      const blob = await put(`uploads/${safeName}`, file, {
        access: "public",
        token: blobToken,
      });
      return NextResponse.json({ url: blob.url }, { status: 201 });
    }

    if (process.env.VERCEL) {
      return NextResponse.json(
        {
          error:
            "Vercel Blob belum terhubung. Aktifkan Blob Store di dashboard Vercel (gratis) atau tempel URL gambar langsung.",
        },
        { status: 400 }
      );
    }

    const uploadDir = path.join(process.cwd(), "public", "uploads");
    await mkdir(uploadDir, { recursive: true });

    const buffer = Buffer.from(await file.arrayBuffer());
    await writeFile(path.join(uploadDir, safeName), buffer);

    return NextResponse.json({ url: `/uploads/${safeName}` }, { status: 201 });
  } catch (err) {
    if (err instanceof Error && err.message === "UNAUTHORIZED") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    return NextResponse.json({ error: "Upload failed" }, { status: 500 });
  }
}
