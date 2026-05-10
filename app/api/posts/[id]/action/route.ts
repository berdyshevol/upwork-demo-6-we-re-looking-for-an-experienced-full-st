import { NextResponse } from "next/server";
import { actOnPost } from "@/lib/store";
import { isAdmin } from "@/lib/auth";
import type { ActionType } from "@/lib/types";

export const runtime = "nodejs";

export async function POST(
  request: Request,
  ctx: { params: Promise<{ id: string }> }
) {
  if (!(await isAdmin())) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }
  const { id } = await ctx.params;
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "invalid json" }, { status: 400 });
  }
  const b = body as { action?: string; reason?: string; actor?: string };
  if (b.action !== "approve" && b.action !== "remove" && b.action !== "escalate") {
    return NextResponse.json({ error: "invalid action" }, { status: 400 });
  }
  const result = actOnPost(
    id,
    b.action as ActionType,
    (b.actor || "moderator").toString().slice(0, 40),
    (b.reason || "").toString().slice(0, 240)
  );
  if (!result) {
    return NextResponse.json({ error: "post not found" }, { status: 404 });
  }
  return NextResponse.json(result);
}
