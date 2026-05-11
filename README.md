# ModGuard — Community Moderation Demo

## Live demo

https://upwork-demo-6-we-re-looking-for-an-experienced-full-2rq93hqwh.vercel.app


ModGuard is a deployable Next.js prototype of an AI-assisted moderation
pipeline: it ingests user-generated content, auto-flags it with a confidence
score and category tags, routes suspicious items to an admin queue, and lets a
moderator approve / remove / escalate with a full audit trail.

## What this demonstrates

- Public **Submit Post** form (text + optional image URL)
- Auto-moderation on submit via a keyword/regex heuristic layer that scores
  posts across `harassment`, `hate`, `sexual`, `violence`, `self_harm`,
  `spam`, and `illegal` categories. The OpenAI Moderation API
  (`omni-moderation-latest`) plugs in at `lib/moderation.ts` as a second
  signal source — the data model already carries multiple `ModerationSignal`
  rows per post.
- Three post states: `approved`, `flagged`, `removed`. Posts at ≥ 0.5
  confidence are auto-routed to the moderator queue.
- Admin dashboard at `/admin` with category badges, confidence bar, and
  reason snippets per row.
- Moderator actions (Approve / Remove / Escalate) write rows to
  `/admin/audit` with actor + timestamp + reason and adjust the author's
  reputation score (Remove: -15, Approve: +2).
- Seeded sample data (10 posts spanning clean, borderline, and clearly
  violating) so a reviewer sees the pipeline working immediately.
- Admin routes are gated by a shared password (default `modguard-demo`;
  override via `ADMIN_PASSWORD` env var).

## Run locally

```bash
pnpm install
pnpm dev
# open http://localhost:3000
```

Admin: visit <http://localhost:3000/admin>, sign in with `modguard-demo`.

## Build

```bash
pnpm build
pnpm start
```

## Tech

- Next.js (App Router) + TypeScript
- Tailwind CSS
- In-memory data store seeded at module load (no external DB required; the
  PRD's Prisma/SQLite schema is mirrored in `lib/types.ts` and `lib/store.ts`)

## Deploy

Deployed URL: _to be filled in by the parent orchestrator after `vercel deploy`._

## Scope intentionally left out

Real auth (OAuth/SSO), paid vision API for image moderation, strikes/bans
automation, appeals flow, email notifications, multi-tenant, rate limiting,
production observability. These are called out in the PRD.
