export type Category =
  | "harassment"
  | "hate"
  | "sexual"
  | "violence"
  | "self_harm"
  | "spam"
  | "illegal";

export type PostStatus = "approved" | "flagged" | "removed";

export type ActionType = "approve" | "remove" | "escalate";

export interface ModerationSignal {
  id: string;
  postId: string;
  source: "heuristic" | "openai-moderation";
  score: number;
  rawJson: Record<string, unknown>;
  createdAt: string;
}

export interface Post {
  id: string;
  authorName: string;
  body: string;
  imageUrl?: string | null;
  status: PostStatus;
  confidence: number;
  categories: Category[];
  reasonSnippets: string[];
  createdAt: string;
  escalated?: boolean;
}

export interface AuditLog {
  id: string;
  postId: string;
  actor: string;
  action: ActionType;
  reason: string;
  createdAt: string;
}

export interface Author {
  name: string;
  reputation: number;
}

export interface PostWithSignals extends Post {
  signals: ModerationSignal[];
  reputation: number;
}
