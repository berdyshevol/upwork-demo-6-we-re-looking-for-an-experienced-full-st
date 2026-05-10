import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { isAdmin } from "@/lib/auth";
import { getPost, listAudit } from "@/lib/store";
import { AdminNav } from "@/components/AdminNav";
import { CategoryBadges } from "@/components/CategoryBadges";
import { ConfidenceBar } from "@/components/ConfidenceBar";
import { ActionPanel } from "@/components/ActionPanel";
import { formatTime, statusColor } from "@/lib/ui";

export const dynamic = "force-dynamic";

export default async function PostDetailPage({
  params,
}: {
  params: Promise<{ postId: string }>;
}) {
  if (!(await isAdmin())) {
    redirect("/admin/login");
  }
  const { postId } = await params;
  const post = getPost(postId);
  if (!post) notFound();

  const history = listAudit().filter((a) => a.postId === post.id);

  return (
    <div className="space-y-4">
      <AdminNav active="queue" />
      <div className="flex items-center justify-between">
        <Link href="/admin" className="text-sm text-muted hover:text-accent">
          ← Back to queue
        </Link>
        <span className="text-xs text-muted font-mono">{post.id}</span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-4">
        <section className="lg:col-span-3 space-y-4">
          <div className="card p-4 space-y-3">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="font-mono text-accent">{post.authorName}</span>
              <span className="text-xs text-muted">
                reputation {post.reputation}/100
              </span>
              <span className={`badge ${statusColor(post.status)}`}>
                {post.status}
              </span>
              {post.escalated && (
                <span className="badge border-warn/60 bg-warn/10 text-warn">
                  escalated
                </span>
              )}
              <span className="text-xs text-muted ml-auto">
                {formatTime(post.createdAt)}
              </span>
            </div>
            <p className="whitespace-pre-wrap break-words text-sm">{post.body}</p>
            {post.imageUrl && (
              <div className="text-xs text-muted break-all">
                <span className="label mr-2">image url</span>
                {post.imageUrl}
              </div>
            )}
          </div>

          <ActionPanel postId={post.id} />

          <div className="card">
            <header className="px-4 py-3 border-b border-line">
              <h3 className="font-semibold">Audit history for this post</h3>
            </header>
            <ul className="divide-y divide-line">
              {history.length === 0 && (
                <li className="px-4 py-3 text-sm text-muted">
                  No moderator actions yet.
                </li>
              )}
              {history.map((a) => (
                <li
                  key={a.id}
                  className="px-4 py-2 text-sm flex items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-2">
                    <span
                      className={`badge ${
                        a.action === "approve"
                          ? "border-emerald-500/50 bg-emerald-500/10 text-emerald-300"
                          : a.action === "remove"
                            ? "border-red-500/60 bg-red-500/10 text-red-300"
                            : "border-yellow-500/60 bg-yellow-500/10 text-yellow-300"
                      }`}
                    >
                      {a.action}
                    </span>
                    <span className="font-mono text-xs">{a.actor}</span>
                    {a.reason && (
                      <span className="text-xs text-muted">— {a.reason}</span>
                    )}
                  </div>
                  <span className="text-xs text-muted">
                    {formatTime(a.createdAt)}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <aside className="lg:col-span-2 space-y-4">
          <div className="card p-4 space-y-3">
            <h3 className="font-semibold">Moderation signals</h3>
            <div className="flex items-center gap-3">
              <span className="label">Confidence</span>
              <ConfidenceBar value={post.confidence} />
            </div>
            <div>
              <span className="label">Categories</span>
              <div className="mt-1">
                <CategoryBadges categories={post.categories} />
              </div>
            </div>
            {post.reasonSnippets.length > 0 && (
              <div>
                <span className="label">Reason snippets</span>
                <ul className="mt-1 text-xs text-muted list-disc pl-5 space-y-0.5">
                  {post.reasonSnippets.map((s, i) => (
                    <li key={i}>{s}</li>
                  ))}
                </ul>
              </div>
            )}
            <div>
              <span className="label">Raw signal data</span>
              <ul className="mt-1 space-y-2">
                {post.signals.map((s) => (
                  <li
                    key={s.id}
                    className="bg-panel2 border border-line rounded p-2"
                  >
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-mono">{s.source}</span>
                      <span className="font-mono">
                        score {s.score.toFixed(2)}
                      </span>
                    </div>
                    <pre className="text-[11px] text-muted mt-1 overflow-x-auto">
                      {JSON.stringify(s.rawJson, null, 2)}
                    </pre>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
