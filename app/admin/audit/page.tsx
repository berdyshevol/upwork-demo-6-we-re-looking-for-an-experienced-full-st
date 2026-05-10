import Link from "next/link";
import { redirect } from "next/navigation";
import { isAdmin } from "@/lib/auth";
import { getPost, listAudit } from "@/lib/store";
import { AdminNav } from "@/components/AdminNav";
import { formatTime } from "@/lib/ui";

export const dynamic = "force-dynamic";

const ACTION_CLASS: Record<string, string> = {
  approve: "border-emerald-500/50 bg-emerald-500/10 text-emerald-300",
  remove: "border-red-500/60 bg-red-500/10 text-red-300",
  escalate: "border-yellow-500/60 bg-yellow-500/10 text-yellow-300",
};

export default async function AuditPage() {
  if (!(await isAdmin())) {
    redirect("/admin/login");
  }
  const log = listAudit();
  return (
    <div className="space-y-4">
      <AdminNav active="audit" />
      <div>
        <h1 className="text-xl font-semibold">Audit log</h1>
        <p className="text-sm text-muted">
          Every moderator action, in reverse chronological order.
        </p>
      </div>
      <div className="card overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-panel2 border-b border-line text-left text-muted">
            <tr>
              <th className="px-3 py-2 font-medium">When</th>
              <th className="px-3 py-2 font-medium">Actor</th>
              <th className="px-3 py-2 font-medium">Action</th>
              <th className="px-3 py-2 font-medium">Post</th>
              <th className="px-3 py-2 font-medium">Reason</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {log.length === 0 && (
              <tr>
                <td colSpan={5} className="px-3 py-6 text-center text-muted">
                  No actions logged yet.
                </td>
              </tr>
            )}
            {log.map((row) => {
              const post = getPost(row.postId);
              return (
                <tr key={row.id} className="align-top hover:bg-panel2/60">
                  <td className="px-3 py-2 text-xs text-muted whitespace-nowrap">
                    {formatTime(row.createdAt)}
                  </td>
                  <td className="px-3 py-2 font-mono text-xs">{row.actor}</td>
                  <td className="px-3 py-2">
                    <span className={`badge ${ACTION_CLASS[row.action] ?? ""}`}>
                      {row.action}
                    </span>
                  </td>
                  <td className="px-3 py-2 max-w-md">
                    {post ? (
                      <Link
                        href={`/admin/${post.id}`}
                        className="text-accent hover:underline"
                      >
                        <span className="font-mono text-xs">
                          {post.authorName}
                        </span>
                        <span className="text-muted">
                          {" — "}
                          {post.body.slice(0, 80)}
                          {post.body.length > 80 ? "…" : ""}
                        </span>
                      </Link>
                    ) : (
                      <span className="text-muted text-xs">
                        (post {row.postId})
                      </span>
                    )}
                  </td>
                  <td className="px-3 py-2 text-xs text-muted">
                    {row.reason || "—"}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
