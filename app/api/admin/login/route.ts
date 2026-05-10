import { NextResponse } from "next/server";
import { loginAdmin, logoutAdmin } from "@/lib/auth";

export const runtime = "nodejs";

export async function POST(request: Request) {
  const form = await request.formData();
  const password = (form.get("password") || "").toString();
  const ok = await loginAdmin(password);
  if (!ok) {
    return NextResponse.redirect(new URL("/admin/login?error=1", request.url), {
      status: 303,
    });
  }
  return NextResponse.redirect(new URL("/admin", request.url), { status: 303 });
}

export async function DELETE(request: Request) {
  await logoutAdmin();
  return NextResponse.redirect(new URL("/admin/login", request.url), {
    status: 303,
  });
}
