"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";

export function AdminNav({ active }: { active: "queue" | "all" | "audit" }) {
  const router = useRouter();
  return (
    <div className="flex items-center justify-between flex-wrap gap-2">
      <nav className="flex gap-1 text-sm">
        <Link
          href="/admin"
          className={`btn ${active === "queue" ? "border-accent text-accent" : ""}`}
        >
          Flagged queue
        </Link>
        <Link
          href="/admin?status=all"
          className={`btn ${active === "all" ? "border-accent text-accent" : ""}`}
        >
          All posts
        </Link>
        <Link
          href="/admin/audit"
          className={`btn ${active === "audit" ? "border-accent text-accent" : ""}`}
        >
          Audit log
        </Link>
      </nav>
      <button
        type="button"
        className="btn text-sm"
        onClick={async () => {
          await fetch("/api/admin/login", { method: "DELETE" });
          router.push("/admin/login");
        }}
      >
        Sign out
      </button>
    </div>
  );
}
