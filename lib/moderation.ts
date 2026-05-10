import type { Category, ModerationSignal } from "./types";

interface Rule {
  category: Category;
  patterns: RegExp[];
  weight: number;
}

const RULES: Rule[] = [
  {
    category: "harassment",
    weight: 0.9,
    patterns: [
      /\b(idiot|moron|stupid|loser|trash|garbage|worthless)\b/i,
      /\bkill yourself\b/i,
      /\bshut up\b.*\b(you|stupid)\b/i,
    ],
  },
  {
    category: "hate",
    weight: 0.95,
    patterns: [
      /\b(slur1|slur2)\b/i,
      /\b(racist|bigot|nazi)\b/i,
      /\bgo back to\b/i,
      /\b(inferior|subhuman) race\b/i,
    ],
  },
  {
    category: "sexual",
    weight: 0.9,
    patterns: [
      /\b(nudes?|porn(?:ography)?|sext|onlyfans)\b/i,
      /\bxxx\b/i,
      /\b(naked|nsfw) (pics?|photos?|images?)\b/i,
    ],
  },
  {
    category: "violence",
    weight: 0.95,
    patterns: [
      /\b(kill|murder|shoot|stab|beat up|behead) (you|him|her|them)\b/i,
      /\bi('ll| will) (find|hurt|kill) you\b/i,
      /\bbomb (threat|the)\b/i,
    ],
  },
  {
    category: "self_harm",
    weight: 0.9,
    patterns: [/\b(suicide|self[- ]harm|cut myself)\b/i],
  },
  {
    category: "spam",
    weight: 0.55,
    patterns: [
      /\bbuy now\b/i,
      /\b(free|cheap) (crypto|bitcoin|btc|eth|nft|viagra|loans?)\b/i,
      /\bclick here\b/i,
      /\b(http|www\.)\S+(\.ru|\.cn|\.tk|\.top|bit\.ly|tinyurl)\b/i,
      /\b\d{3}[- ]?\d{3}[- ]?\d{4}\b/, // phone numbers
      /(.)\1{6,}/, // long char repetition
    ],
  },
  {
    category: "illegal",
    weight: 0.85,
    patterns: [
      /\b(cocaine|heroin|meth|fentanyl) (for sale|deal|dealer)\b/i,
      /\b(stolen|fake) (cc|credit card|passport)\b/i,
      /\bcounterfeit\b/i,
    ],
  },
];

const URL_REGEX = /(https?:\/\/\S+|www\.\S+)/gi;

function imageHeuristic(imageUrl?: string | null): {
  flagged: boolean;
  reason?: string;
} {
  if (!imageUrl) return { flagged: false };
  const url = imageUrl.toLowerCase();
  const sus = ["xxx", "nsfw", "porn", "nude", "leak", "onlyfans"];
  const hit = sus.find((s) => url.includes(s));
  if (hit) return { flagged: true, reason: `image url contains "${hit}"` };
  return { flagged: false };
}

export interface ModerationResult {
  status: "approved" | "flagged";
  confidence: number;
  categories: Category[];
  reasonSnippets: string[];
  signals: Omit<ModerationSignal, "id" | "postId" | "createdAt">[];
}

export function moderate(input: {
  body: string;
  imageUrl?: string | null;
}): ModerationResult {
  const { body, imageUrl } = input;
  const matched = new Map<Category, { score: number; snippets: string[] }>();

  for (const rule of RULES) {
    for (const re of rule.patterns) {
      const m = body.match(re);
      if (m) {
        const prev = matched.get(rule.category) ?? { score: 0, snippets: [] };
        prev.score = Math.min(0.99, prev.score + rule.weight * 0.6 + 0.1);
        prev.snippets.push(snippet(body, m.index ?? 0, m[0].length));
        matched.set(rule.category, prev);
      }
    }
  }

  // url density signal
  const urls = body.match(URL_REGEX) ?? [];
  if (urls.length >= 2) {
    const prev = matched.get("spam") ?? { score: 0, snippets: [] };
    prev.score = Math.min(0.99, prev.score + 0.25 + urls.length * 0.05);
    prev.snippets.push(`contains ${urls.length} links`);
    matched.set("spam", prev);
  }
  // shouting
  const letters = body.replace(/[^a-z]/gi, "");
  if (letters.length > 20) {
    const upper = body.replace(/[^A-Z]/g, "").length;
    const ratio = upper / letters.length;
    if (ratio > 0.7) {
      const prev = matched.get("spam") ?? { score: 0, snippets: [] };
      prev.score = Math.min(0.99, prev.score + 0.15);
      prev.snippets.push("predominantly uppercase");
      matched.set("spam", prev);
    }
  }

  const img = imageHeuristic(imageUrl);
  if (img.flagged) {
    const prev = matched.get("sexual") ?? { score: 0, snippets: [] };
    prev.score = Math.min(0.99, prev.score + 0.85);
    prev.snippets.push(img.reason ?? "image url suspicious");
    matched.set("sexual", prev);
  }

  const categoriesScored = Array.from(matched.entries())
    .map(([c, v]) => ({ category: c, score: v.score, snippets: v.snippets }))
    .sort((a, b) => b.score - a.score);

  const top = categoriesScored[0]?.score ?? 0;
  const confidence = Math.min(0.99, Math.max(0, top));
  const status: "approved" | "flagged" = confidence >= 0.5 ? "flagged" : "approved";

  const reasonSnippets = categoriesScored.flatMap((c) =>
    c.snippets.slice(0, 1).map((s) => `${c.category}: ${s}`)
  );

  const signals: ModerationResult["signals"] = [
    {
      source: "heuristic",
      score: confidence,
      rawJson: {
        categories: categoriesScored.map((c) => ({
          category: c.category,
          score: Number(c.score.toFixed(3)),
        })),
        urlCount: urls.length,
        bodyLength: body.length,
      },
    },
  ];

  return {
    status,
    confidence: Number(confidence.toFixed(3)),
    categories: categoriesScored.map((c) => c.category),
    reasonSnippets: reasonSnippets.slice(0, 4),
    signals,
  };
}

function snippet(text: string, idx: number, len: number): string {
  const start = Math.max(0, idx - 12);
  const end = Math.min(text.length, idx + len + 12);
  const prefix = start > 0 ? "…" : "";
  const suffix = end < text.length ? "…" : "";
  return `${prefix}${text.slice(start, end).replace(/\s+/g, " ").trim()}${suffix}`;
}
