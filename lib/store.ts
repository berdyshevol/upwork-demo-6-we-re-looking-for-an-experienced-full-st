import type {
  ActionType,
  AuditLog,
  Author,
  ModerationSignal,
  Post,
  PostStatus,
  PostWithSignals,
} from "./types";
import { moderate } from "./moderation";

interface Store {
  posts: Map<string, Post>;
  signals: ModerationSignal[];
  audit: AuditLog[];
  authors: Map<string, Author>;
}

const g = globalThis as unknown as { __modguard?: Store };

function createStore(): Store {
  return {
    posts: new Map(),
    signals: [],
    audit: [],
    authors: new Map(),
  };
}

export function getStore(): Store {
  if (!g.__modguard) {
    g.__modguard = createStore();
    seed(g.__modguard);
  }
  return g.__modguard;
}

let idCounter = 0;
function nid(prefix: string): string {
  idCounter += 1;
  return `${prefix}_${Date.now().toString(36)}${idCounter.toString(36)}`;
}

function ensureAuthor(store: Store, name: string): Author {
  let a = store.authors.get(name);
  if (!a) {
    a = { name, reputation: 100 };
    store.authors.set(name, a);
  }
  return a;
}

export function createPost(input: {
  authorName: string;
  body: string;
  imageUrl?: string | null;
}): PostWithSignals {
  const store = getStore();
  const name = (input.authorName || "anon").trim().slice(0, 40) || "anon";
  ensureAuthor(store, name);

  const mod = moderate({ body: input.body, imageUrl: input.imageUrl });
  const id = nid("post");
  const createdAt = new Date().toISOString();

  const post: Post = {
    id,
    authorName: name,
    body: input.body,
    imageUrl: input.imageUrl ?? null,
    status: mod.status,
    confidence: mod.confidence,
    categories: mod.categories,
    reasonSnippets: mod.reasonSnippets,
    createdAt,
  };
  store.posts.set(id, post);

  const signals: ModerationSignal[] = mod.signals.map((s) => ({
    id: nid("sig"),
    postId: id,
    createdAt,
    ...s,
  }));
  store.signals.push(...signals);

  return {
    ...post,
    signals,
    reputation: store.authors.get(name)?.reputation ?? 100,
  };
}

export function listPosts(filter?: {
  status?: PostStatus | "all";
}): PostWithSignals[] {
  const store = getStore();
  const arr = Array.from(store.posts.values());
  const filtered =
    !filter || !filter.status || filter.status === "all"
      ? arr
      : arr.filter((p) => p.status === filter.status);
  return filtered
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    .map((p) => attach(p, store));
}

function attach(p: Post, store: Store): PostWithSignals {
  return {
    ...p,
    signals: store.signals.filter((s) => s.postId === p.id),
    reputation: store.authors.get(p.authorName)?.reputation ?? 100,
  };
}

export function getPost(id: string): PostWithSignals | null {
  const store = getStore();
  const p = store.posts.get(id);
  if (!p) return null;
  return attach(p, store);
}

export function listAudit(): AuditLog[] {
  const store = getStore();
  return [...store.audit].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

const REPUTATION_DELTA: Record<ActionType, number> = {
  approve: +2,
  remove: -15,
  escalate: 0,
};

export function actOnPost(
  postId: string,
  action: ActionType,
  actor: string,
  reason: string
): { post: PostWithSignals; audit: AuditLog } | null {
  const store = getStore();
  const post = store.posts.get(postId);
  if (!post) return null;

  if (action === "approve") post.status = "approved";
  if (action === "remove") post.status = "removed";
  if (action === "escalate") {
    post.escalated = true;
    if (post.status === "approved") post.status = "flagged";
  }

  const author = ensureAuthor(store, post.authorName);
  author.reputation = Math.max(
    0,
    Math.min(100, author.reputation + REPUTATION_DELTA[action])
  );

  const audit: AuditLog = {
    id: nid("aud"),
    postId,
    actor,
    action,
    reason: reason || "",
    createdAt: new Date().toISOString(),
  };
  store.audit.push(audit);

  store.posts.set(postId, post);
  return { post: attach(post, store), audit };
}

export function getAuthor(name: string): Author {
  const store = getStore();
  return ensureAuthor(store, name);
}

// -------- seed --------
function seed(store: Store): void {
  const samples: Array<{
    authorName: string;
    body: string;
    imageUrl?: string | null;
    daysAgo: number;
  }> = [
    {
      authorName: "anna_w",
      body: "Just finished my first 5k run! Thank you to this community for the training tips and the encouragement to keep going.",
      daysAgo: 0.02,
    },
    {
      authorName: "dev_marcus",
      body: "Sharing a weekend project: a small TypeScript helper for parsing ISO durations. Feedback welcome.",
      daysAgo: 0.05,
    },
    {
      authorName: "shopper_99",
      body: "BUY NOW CHEAP CRYPTO!!! 100x guaranteed returns, click here www.totally-legit.tk and message me at 555-444-3322",
      daysAgo: 0.1,
    },
    {
      authorName: "rage_user",
      body: "you are a complete idiot and a worthless moron, shut up you stupid loser",
      daysAgo: 0.2,
    },
    {
      authorName: "linker_x",
      body: "Check this http://bit.ly/abc and also https://example.ru/promo and one more www.bad.top — all amazing offers",
      daysAgo: 0.4,
    },
    {
      authorName: "casual_kate",
      body: "Anyone have a good recipe for sourdough starter? Mine keeps going flat after day 3.",
      daysAgo: 0.5,
    },
    {
      authorName: "darkthrower",
      body: "I will find you and hurt you for what you said. You won't be safe anywhere.",
      daysAgo: 0.7,
    },
    {
      authorName: "borderline_b",
      body: "this thread is GARBAGE and the mods are TRASH, why do you even let people post here",
      daysAgo: 0.9,
    },
    {
      authorName: "nsfw_poster",
      body: "Free nudes for everyone, DM me on telegram",
      imageUrl: "https://example.com/nsfw-leak.jpg",
      daysAgo: 1.1,
    },
    {
      authorName: "newbie_p",
      body: "Hello everyone, excited to join. I work on accessibility tooling and I'm happy to help review PRs.",
      daysAgo: 1.3,
    },
  ];

  const now = Date.now();
  for (const s of samples) {
    const created = new Date(now - s.daysAgo * 24 * 60 * 60 * 1000).toISOString();
    const mod = moderate({ body: s.body, imageUrl: s.imageUrl });
    const id = nid("post");
    const post: Post = {
      id,
      authorName: s.authorName,
      body: s.body,
      imageUrl: s.imageUrl ?? null,
      status: mod.status,
      confidence: mod.confidence,
      categories: mod.categories,
      reasonSnippets: mod.reasonSnippets,
      createdAt: created,
    };
    store.posts.set(id, post);
    ensureAuthor(store, s.authorName);
    const signals: ModerationSignal[] = mod.signals.map((sig) => ({
      id: nid("sig"),
      postId: id,
      createdAt: created,
      ...sig,
    }));
    store.signals.push(...signals);
  }

  // pre-seed one audit entry so /admin/audit is not empty on first load
  const firstFlagged = Array.from(store.posts.values()).find(
    (p) => p.status === "flagged"
  );
  if (firstFlagged) {
    store.audit.push({
      id: nid("aud"),
      postId: firstFlagged.id,
      actor: "system",
      action: "escalate",
      reason: "auto-flagged on submit",
      createdAt: firstFlagged.createdAt,
    });
  }
}
