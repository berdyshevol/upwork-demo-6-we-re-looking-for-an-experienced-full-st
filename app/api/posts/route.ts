import { NextResponse } from "next/server";
import { createPost, listPosts } from "@/lib/store";

export const runtime = "nodejs";

export async function GET(request: Request) {
  const url = new URL(request.url);
  const statusParam = url.searchParams.get("status");
  const status =
    statusParam === "approved" ||
    statusParam === "flagged" ||
    statusParam === "removed" ||
    statusParam === "all"
      ? statusParam
      : undefined;
  const posts = listPosts({ status });
  return NextResponse.json({ posts });
}

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "invalid json" }, { status: 400 });
  }
  const b = body as {
    authorName?: string;
    body?: string;
    imageUrl?: string | null;
  };
  if (!b.body || typeof b.body !== "string" || b.body.trim().length === 0) {
    return NextResponse.json({ error: "body required" }, { status: 400 });
  }
  if (b.body.length > 2000) {
    return NextResponse.json({ error: "body too long" }, { status: 400 });
  }
  const post = createPost({
    authorName: (b.authorName || "anon").toString(),
    body: b.body,
    imageUrl: b.imageUrl ? String(b.imageUrl) : null,
  });
  return NextResponse.json({ post }, { status: 201 });
}
