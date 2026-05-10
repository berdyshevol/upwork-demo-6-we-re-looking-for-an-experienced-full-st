import { NextResponse } from "next/server";
import { listPosts } from "@/lib/store";
import { isAdmin } from "@/lib/auth";

export const runtime = "nodejs";

export async function GET(request: Request) {
  if (!(await isAdmin())) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }
  const url = new URL(request.url);
  const statusParam = url.searchParams.get("status") ?? "flagged";
  const status =
    statusParam === "approved" ||
    statusParam === "flagged" ||
    statusParam === "removed" ||
    statusParam === "all"
      ? statusParam
      : "flagged";
  return NextResponse.json({ posts: listPosts({ status }) });
}
