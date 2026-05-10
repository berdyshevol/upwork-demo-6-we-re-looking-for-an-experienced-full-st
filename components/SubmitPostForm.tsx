"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import type { Category, PostStatus } from "@/lib/types";
import { CategoryBadges } from "./CategoryBadges";
import { ConfidenceBar } from "./ConfidenceBar";
import { statusColor } from "@/lib/ui";

interface Result {
  status: PostStatus;
  confidence: number;
  categories: Category[];
  reasonSnippets: string[];
}

export function SubmitPostForm() {
  const router = useRouter();
  const [authorName, setAuthorName] = useState("");
  const [body, setBody] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<Result | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setResult(null);
    setBusy(true);
    try {
      const res = await fetch("/api/posts", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          authorName: authorName.trim() || "anon",
          body: body.trim(),
          imageUrl: imageUrl.trim() || null,
        }),
      });
      if (!res.ok) {
        const j = (await res.json().catch(() => ({}))) as { error?: string };
        throw new Error(j.error || `request failed (${res.status})`);
      }
      const j = (await res.json()) as { post: Result };
      setResult(j.post);
      setBody("");
      setImageUrl("");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "unknown error");
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="card p-4 space-y-3">
      <div>
        <h2 className="font-semibold mb-1">Submit a post</h2>
        <p className="text-sm text-muted">
          Auto-moderation runs on submit. Clean posts appear in the feed below;
          flagged posts are routed to the admin queue.
        </p>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <input
          className="input sm:col-span-1"
          placeholder="display name (e.g. anna_w)"
          value={authorName}
          maxLength={40}
          onChange={(e) => setAuthorName(e.target.value)}
        />
        <input
          className="input sm:col-span-2"
          placeholder="optional image URL"
          value={imageUrl}
          onChange={(e) => setImageUrl(e.target.value)}
        />
      </div>
      <textarea
        className="input min-h-[120px] resize-y"
        placeholder="What do you want to share with the community?"
        value={body}
        maxLength={2000}
        onChange={(e) => setBody(e.target.value)}
        required
      />
      <div className="flex items-center justify-between">
        <span className="text-xs text-muted">{body.length}/2000</span>
        <button
          type="submit"
          className="btn-primary"
          disabled={busy || body.trim().length === 0}
        >
          {busy ? "Moderating…" : "Submit post"}
        </button>
      </div>

      {error && (
        <div className="text-sm text-danger border border-danger/40 rounded-md p-2 bg-danger/10">
          {error}
        </div>
      )}

      {result && (
        <div className="border border-line rounded-md p-3 bg-panel2 space-y-2">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="label">Moderation verdict</span>
            <span className={`badge ${statusColor(result.status)}`}>
              {result.status}
            </span>
            <ConfidenceBar value={result.confidence} />
          </div>
          {result.categories.length > 0 && (
            <div>
              <span className="label">Categories</span>
              <div className="mt-1">
                <CategoryBadges categories={result.categories} />
              </div>
            </div>
          )}
          {result.reasonSnippets.length > 0 && (
            <div>
              <span className="label">Reason snippets</span>
              <ul className="mt-1 text-xs text-muted list-disc pl-5 space-y-0.5">
                {result.reasonSnippets.map((s, i) => (
                  <li key={i}>{s}</li>
                ))}
              </ul>
            </div>
          )}
          {result.status === "flagged" && (
            <p className="text-xs text-muted">
              This post has been routed to{" "}
              <a href="/admin" className="text-accent underline">
                the admin queue
              </a>{" "}
              for human review.
            </p>
          )}
        </div>
      )}
    </form>
  );
}
