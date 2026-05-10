"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import type { ActionType } from "@/lib/types";

export function ActionPanel({
  postId,
  inline = false,
}: {
  postId: string;
  inline?: boolean;
}) {
  const router = useRouter();
  const [reason, setReason] = useState("");
  const [actor, setActor] = useState("moderator");
  const [pending, startTransition] = useTransition();
  const [busy, setBusy] = useState<ActionType | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function run(action: ActionType) {
    setError(null);
    setBusy(action);
    try {
      const res = await fetch(`/api/posts/${postId}/action`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ action, reason, actor }),
      });
      if (!res.ok) {
        const j = (await res.json().catch(() => ({}))) as { error?: string };
        throw new Error(j.error || `request failed (${res.status})`);
      }
      setReason("");
      startTransition(() => router.refresh());
    } catch (err) {
      setError(err instanceof Error ? err.message : "unknown error");
    } finally {
      setBusy(null);
    }
  }

  return (
    <div className={inline ? "space-y-2" : "card p-4 space-y-3"}>
      {!inline && <h3 className="font-semibold">Moderator action</h3>}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
        <input
          className="input sm:col-span-1"
          value={actor}
          onChange={(e) => setActor(e.target.value)}
          placeholder="actor (e.g. moderator)"
          maxLength={40}
        />
        <input
          className="input sm:col-span-2"
          value={reason}
          onChange={(e) => setReason(e.target.value)}
          placeholder="reason (optional)"
          maxLength={240}
        />
      </div>
      <div className="flex gap-2 flex-wrap">
        <button
          className="btn-primary"
          disabled={pending || busy !== null}
          onClick={() => run("approve")}
        >
          {busy === "approve" ? "Approving…" : "Approve"}
        </button>
        <button
          className="btn-danger"
          disabled={pending || busy !== null}
          onClick={() => run("remove")}
        >
          {busy === "remove" ? "Removing…" : "Remove"}
        </button>
        <button
          className="btn-warn"
          disabled={pending || busy !== null}
          onClick={() => run("escalate")}
        >
          {busy === "escalate" ? "Escalating…" : "Escalate"}
        </button>
      </div>
      {error && (
        <div className="text-sm text-danger border border-danger/40 rounded-md p-2 bg-danger/10">
          {error}
        </div>
      )}
    </div>
  );
}
