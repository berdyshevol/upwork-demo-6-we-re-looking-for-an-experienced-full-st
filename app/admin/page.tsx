import Link from "next/link";
import { redirect } from "next/navigation";
import { isAdmin } from "@/lib/auth";
import { listPosts } from "@/lib/store";
import { AdminNav } from "@/components/AdminNav";
import { CategoryBadges } from "@/components/CategoryBadges";
import { ConfidenceBar } from "@/components/ConfidenceBar";
import { formatTime, statusColor } from "@/lib/ui";

export const dynamic = "force-dynamic";

export default async function AdminQueuePage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string }>;
}) {
  if (!(await isAdmin())) {
    redirect("/admin/login");
  }
  const sp = await searchParams;
  const status =
    sp.status === "approved" ||
    sp.status === "flagged" ||
    sp.status === "removed" ||
    sp.status === "all"
      ? sp.status
      : "flagged";
  const posts = listPosts({ status });
  const active = status === "flagged" ? "queue" : "all";

  const counts = {
    flagged: listPosts({ status: "flagged" }).length,
    approved: listPosts({ status: "approved" }).length,
    removed: listPosts({ status: "removed" }).length,
  };

  return (
    <div className="space-y-4">
      <AdminNav active={active} />
      <div className="flex items-end justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-xl font-semibold">
            {status === "flagged"
              ? "Flagged queue"
              : status === "all"
                ? "All posts"
                : `${status[0].toUpperCase()}${status.slice(1)} posts`}
          </h1>
          <p className="text-sm text-muted">
            {counts.flagged} flagged · {counts.approved} approved ·{" "}
            {counts.removed} removed
          </p>
        </div>
        <div className="flex gap-1 text-xs">
          {(["flagged", "approved", "removed", "all"] as const).map((s) => (
            <Link
              key={s}
              href={`/admin?status=${s}`}
              className={`btn ${status === s ? "border-accent text-accent" : ""}`}
            >
              {s}
            </Link>
          ))}
        </div>
      </div>

      <div className="card overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-panel2 border-b border-line text-left text-muted">
            <tr>
              <th className="px-3 py-2 font-medium">Author</th>
              <th className="px-3 py-2 font-medium">Body</th>
              <th className="px-3 py-2 font-medium">Categories</th>
              <th className="px-3 py-2 font-medium">Confidence</th>
              <th className="px-3 py-2 font-medium">Status</th>
              <th className="px-3 py-2 font-medium">When</th>
              <th className="px-3 py-2 font-medium text-right">Review</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {posts.length === 0 && (
              <tr>
                <td colSpan={7} className="px-3 py-6 text-center text-muted">
                  No posts match this filter.
                </td>
              </tr>
            )}
            {posts.map((p) => (
              <tr key={p.id} className="align-top hover:bg-panel2/60">
                <td className="px-3 py-2">
                  <div className="font-mono text-accent">{p.authorName}</div>
                  <div className="text-xs text-muted">
                    rep {p.reputation}/100
                  </div>
                </td>
                <td className="px-3 py-2 max-w-md">
                  <p className="line-clamp-3 whitespace-pre-wrap break-words">
                    {p.body}
                  </p>
                  {p.reasonSnippets.length > 0 && (
                    <p className="text-xs text-muted mt-1 italic">
                      {p.reasonSnippets[0]}
                    </p>
                  )}
                </td>
                <td className="px-3 py-2">
                  <CategoryBadges categories={p.categories} />
                </td>
                <td className="px-3 py-2">
                  <ConfidenceBar value={p.confidence} />
                </td>
                <td className="px-3 py-2">
                  <span className={`badge ${statusColor(p.status)}`}>
                    {p.status}
                  </span>
                  {p.escalated && (
                    <span className="badge ml-1 border-warn/60 bg-warn/10 text-warn">
                      escalated
                    </span>
                  )}
                </td>
                <td className="px-3 py-2 text-muted text-xs">
                  {formatTime(p.createdAt)}
                </td>
                <td className="px-3 py-2 text-right">
                  <Link
                    href={`/admin/${p.id}`}
                    className="btn text-xs"
                  >
                    Open
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
