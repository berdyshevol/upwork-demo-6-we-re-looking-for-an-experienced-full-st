import type { Category, PostStatus } from "./types";

export function categoryColor(c: Category): string {
  switch (c) {
    case "harassment":
      return "border-orange-500/50 bg-orange-500/10 text-orange-300";
    case "hate":
      return "border-red-600/60 bg-red-600/10 text-red-300";
    case "sexual":
      return "border-pink-500/50 bg-pink-500/10 text-pink-300";
    case "violence":
      return "border-red-500/60 bg-red-500/10 text-red-300";
    case "self_harm":
      return "border-purple-500/60 bg-purple-500/10 text-purple-300";
    case "spam":
      return "border-yellow-500/50 bg-yellow-500/10 text-yellow-300";
    case "illegal":
      return "border-fuchsia-500/60 bg-fuchsia-500/10 text-fuchsia-300";
  }
}

export function statusColor(s: PostStatus): string {
  switch (s) {
    case "approved":
      return "border-emerald-500/50 bg-emerald-500/10 text-emerald-300";
    case "flagged":
      return "border-yellow-500/60 bg-yellow-500/10 text-yellow-300";
    case "removed":
      return "border-red-500/60 bg-red-500/10 text-red-300";
  }
}

export function formatTime(iso: string): string {
  const d = new Date(iso);
  const diff = Date.now() - d.getTime();
  const min = Math.floor(diff / 60000);
  if (min < 1) return "just now";
  if (min < 60) return `${min}m ago`;
  const h = Math.floor(min / 60);
  if (h < 24) return `${h}h ago`;
  const days = Math.floor(h / 24);
  if (days < 7) return `${days}d ago`;
  return d.toISOString().slice(0, 10);
}
