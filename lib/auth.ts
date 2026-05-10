import { cookies } from "next/headers";

const COOKIE = "modguard_admin";
const DEFAULT_PASSWORD = "modguard-demo";

export function getAdminPassword(): string {
  return process.env.ADMIN_PASSWORD || DEFAULT_PASSWORD;
}

export async function isAdmin(): Promise<boolean> {
  const c = await cookies();
  return c.get(COOKIE)?.value === getAdminPassword();
}

export async function loginAdmin(password: string): Promise<boolean> {
  if (password !== getAdminPassword()) return false;
  const c = await cookies();
  c.set(COOKIE, password, {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 8,
  });
  return true;
}

export async function logoutAdmin(): Promise<void> {
  const c = await cookies();
  c.delete(COOKIE);
}

export const ADMIN_COOKIE_NAME = COOKIE;
