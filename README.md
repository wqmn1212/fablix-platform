# Fablix

**Fablix** (Factory + Bricks) is a B2B manufacturing & sourcing platform connecting
Korean buyers with vetted Korean/Chinese factories — product development (OEM/ODM),
finished-goods sourcing, quality control, and logistics, in one workflow.

This repo contains the initial full-stack scaffold: client portal, internal admin
workspace, cost/margin calculation engine, and ko/zh/en localization.

## Stack

- **Next.js 16** (App Router, Turbopack) + TypeScript + Tailwind CSS v4
- **Prisma 6** + SQLite for local dev (swap `DATABASE_URL` for Postgres/MySQL in prod)
- **NextAuth v5** (Credentials/JWT) with role-based access (`MASTER`/`ADMIN`/`STAFF`/`MEMBER`)
- **next-intl** for ko/zh/en routing with IP-geolocation locale detection

## Getting started

```bash
npm install
cp .env.example .env        # adjust DATABASE_URL / AUTH_SECRET as needed
npx prisma migrate dev       # creates prisma/dev.db
npm run db:seed              # seeds demo accounts + a sample inquiry
npm run dev
```

Demo accounts (see `prisma/seed.ts`):

| Role   | Email                  | Password (from `.env`)   |
| ------ | ----------------------- | ------------------------ |
| MASTER | `admin@fablix.io`      | `SEED_ADMIN_PASSWORD`    |
| MEMBER | `client@example.com`   | `SEED_MEMBER_PASSWORD`   |

Logging in as an internal role (`MASTER`/`ADMIN`/`STAFF`) always lands on `/admin`;
a `MEMBER` lands on `/dashboard`. Guests can only reach the public marketing pages,
login, and signup — every portal route redirects to `/login`.

## How the pieces fit together

- `src/middleware.ts` — locale resolution (saved preference → IP geolocation → `ko`
  default) and role-based route guarding, running on the Edge runtime. It uses
  `src/auth.edge.ts` (a Prisma-free NextAuth instance) to read the session, since
  Prisma's Node engine can't run on the Edge.
- `src/auth.ts` — the full NextAuth config (Credentials provider backed by Prisma),
  used everywhere else (API routes, Server Components).
- `src/lib/quote-engine.ts` — the cost/margin calculation engine described in the
  product spec. `calculateQuote()` computes the internal net cost and the
  client-facing unit price; `toClientSafeQuote()` strips every internal cost/margin
  field before a quote is ever sent to a `MEMBER`-facing API response.
- `prisma/schema.prisma` — all core entities (`User`, `Inquiry`, `InquiryFile`,
  `Quote`, `Supplier`, `Message`, `Milestone`, `Nda`).
- `src/messages/{ko,zh,en}.json` — UI copy for all three locales.

## What's scaffolded vs. what's left

Implemented end-to-end and manually verified (see commit history / smoke test):
public landing page, signup (with optional NDA e-sign) & login, the Type A/Type B
inquiry wizard with file upload, the client project workspace (status pipeline,
message thread, quotes, milestones, file vault), and the admin workspace
(inquiries list/detail, cost engine, quote issuance, supplier CRM, status/operator
management).

Not yet built (flagged with `TODO`s where relevant):

- Outbound/inbound **email sync** for the ticket thread (`Message.emailMessageId`
  is modeled but no provider is wired up).
- **Kakao AlimTalk** notifications on status change.
- Production file storage — `/api/upload` writes to `public/uploads` for local
  dev only; swap for S3/GCS before deploying.
- A Gantt-style milestone calendar view (milestones currently render as a list).
