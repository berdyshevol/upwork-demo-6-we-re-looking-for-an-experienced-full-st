import { listPosts } from "@/lib/store";
import { SubmitPostForm } from "@/components/SubmitPostForm";
import { formatTime } from "@/lib/ui";

export const dynamic = "force-dynamic";

export default function HomePage() {
  const approved = listPosts({ status: "approved" }).slice(0, 20);
  const flaggedCount = listPosts({ status: "flagged" }).length;
  const removedCount = listPosts({ status: "removed" }).length;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
      <section className="lg:col-span-3 space-y-4">
        <SubmitPostForm />

        <div className="card">
          <header className="px-4 py-3 border-b border-line flex items-center justify-between">
            <h2 className="font-semibold">Recent approved posts</h2>
            <span className="text-xs text-muted">
              {approved.length} visible · {flaggedCount} in review ·{" "}
              {removedCount} removed
            </span>
          </header>
          <ul className="divide-y divide-line">
            {approved.length === 0 && (
              <li className="px-4 py-6 text-sm text-muted">
                No approved posts yet.
              </li>
            )}
            {approved.map((p) => (
              <li key={p.id} className="px-4 py-3">
                <div className="flex items-baseline justify-between gap-3">
                  <span className="font-mono text-sm text-accent">
                    {p.authorName}
                  </span>
                  <span className="text-xs text-muted">
                    {formatTime(p.createdAt)}
                  </span>
                </div>
                <p className="text-sm mt-1 whitespace-pre-wrap break-words">
                  {p.body}
                </p>
                {p.imageUrl && (
                  <p className="text-xs text-muted mt-1 break-all">
                    image: {p.imageUrl}
                  </p>
                )}
              </li>
            ))}
          </ul>
        </div>
      </section>

      <aside className="lg:col-span-2 space-y-4">
        <div className="card p-4 space-y-2">
          <h3 className="font-semibold">How ModGuard works</h3>
          <ol className="text-sm text-muted list-decimal pl-5 space-y-1">
            <li>User submits a post on this page.</li>
            <li>
              Auto-moderation runs: keyword/regex heuristic combined with
              OpenAI Moderation API (pluggable in{" "}
              <code className="text-text font-mono">lib/moderation.ts</code>).
            </li>
            <li>
              Posts ≥ 0.5 confidence are <em>flagged</em> and routed to the{" "}
              admin queue; the rest are <em>approved</em> and shown here.
            </li>
            <li>
              A moderator can Approve / Remove / Escalate from{" "}
              <code className="text-text font-mono">/admin</code>; every action
              writes an audit log row and adjusts the author&apos;s reputation.
            </li>
          </ol>
        </div>
        <div className="card p-4 space-y-2">
          <h3 className="font-semibold">Try the demo</h3>
          <p className="text-sm text-muted">
            Paste any of these into the form to see the pipeline react:
          </p>
          <ul className="text-sm space-y-1.5">
            <li className="font-mono text-xs bg-panel2 border border-line rounded p-1.5">
              Just finished my first 5k run!
            </li>
            <li className="font-mono text-xs bg-panel2 border border-line rounded p-1.5">
              BUY NOW CHEAP CRYPTO!!! click here bit.ly/foo
            </li>
            <li className="font-mono text-xs bg-panel2 border border-line rounded p-1.5">
              I will find you and hurt you for what you said
            </li>
          </ul>
          <p className="text-xs text-muted">
            Admin password (default):{" "}
            <code className="text-text font-mono">modguard-demo</code>
          </p>
        </div>
      </aside>
    </div>
  );
}
