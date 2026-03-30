import { NextRequest, NextResponse } from "next/server";
import { getBackendApiBase } from "@/lib/server-api-base";
import { ensureCloudinaryConfigured, cloudinary } from "@/lib/cloudinary-server";

const MAX_BYTES = 10 * 1024 * 1024;
const ALLOWED = new Set(["image/jpeg", "image/png", "image/webp", "image/gif"]);

async function assertAuthenticated(request: NextRequest) {
  const cookie = request.headers.get("cookie") ?? "";
  const res = await fetch(`${getBackendApiBase()}/auth/me`, {
    headers: cookie ? { cookie } : {},
    cache: "no-store",
  });
  return res.ok;
}

export async function POST(request: NextRequest) {
  if (!(await assertAuthenticated(request))) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }

  if (!ensureCloudinaryConfigured()) {
    return NextResponse.json({ message: "Image upload is not configured." }, { status: 503 });
  }

  const formData = await request.formData();
  const file = formData.get("file");
  const folderInput = String(formData.get("folder") || "").trim();
  const folder = folderInput || "greenmind/avatars";
  if (!(file instanceof Blob)) {
    return NextResponse.json({ message: "Missing file" }, { status: 400 });
  }

  const type = file.type || "application/octet-stream";
  if (!ALLOWED.has(type)) {
    return NextResponse.json({ message: "Unsupported image type" }, { status: 400 });
  }

  const buf = Buffer.from(await file.arrayBuffer());
  if (buf.length > MAX_BYTES) {
    return NextResponse.json({ message: "File too large (max 10MB)" }, { status: 400 });
  }

  try {
    const uploaded = await new Promise<{ secure_url: string }>((resolve, reject) => {
      const stream = cloudinary.uploader.upload_stream(
        {
          folder,
          resource_type: "image",
          allowed_formats: ["jpg", "png", "webp", "gif"],
        },
        (err, result) => {
          if (err || !result) reject(err ?? new Error("Upload failed"));
          else resolve(result as { secure_url: string });
        }
      );
      stream.end(buf);
    });

    return NextResponse.json({ url: uploaded.secure_url });
  } catch {
    return NextResponse.json({ message: "Upload failed" }, { status: 500 });
  }
}
