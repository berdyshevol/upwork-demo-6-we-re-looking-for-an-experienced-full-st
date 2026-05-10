import type { Metadata } from "next";
import Link from "next/link";
import "./globals.css";

export const metadata: Metadata = {
  title: "ModGuard — Community Moderation",
  description:
    "AI-assisted moderation pipeline: ingest content, auto-flag with confidence, route to admin queue, action with audit trail.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="min-h-screen flex flex-col">
        <header className="border-b border-line bg-panel">
          <div className="max-w-6xl mx-auto px-4 h-14 flex items-center justify-between">
            <Link href="/" className="flex items-center gap-2 font-semibold">
              <span className="inline-block w-2.5 h-2.5 rounded-sm bg-accent" />
              ModGuard
              <span className="text-muted text-xs font-normal">
                community moderation
              </span>
            </Link>
            <nav className="flex items-center gap-4 text-sm">
              <Link href="/" className="hover:text-accent">
                Submit
              </Link>
              <Link href="/admin" className="hover:text-accent">
                Queue
              </Link>
              <Link href="/admin/audit" className="hover:text-accent">
                Audit
              </Link>
            </nav>
          </div>
        </header>
        <main className="flex-1 max-w-6xl w-full mx-auto px-4 py-6">
          {children}
        </main>
        <footer className="border-t border-line text-xs text-muted">
          <div className="max-w-6xl mx-auto px-4 h-12 flex items-center justify-between">
            <span>ModGuard demo · in-memory store · seeded sample data</span>
            <span>
              Heuristic moderation (OpenAI Moderation API ready in
              <code className="text-text font-mono"> lib/moderation.ts</code>)
            </span>
          </div>
        </footer>
      </body>
    </html>
  );
}
