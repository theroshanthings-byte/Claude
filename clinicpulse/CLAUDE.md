# ClinicPulse — notes for the next agent

Clinic Growth Intelligence SaaS. Live: https://clinicpulse-two.vercel.app (demo `demo@clinicpulse.app` / `Evergreen2026`).
Read first: `README.md`, `docs/STATUS.md` (done / partial / not done / known issues), `docs/ARCHITECTURE.md`, `docs/METRICS.md`, `docs/SECURITY.md`.

## Stack
Next.js 15 App Router (server components + server actions), React 19, TypeScript 5 (do NOT upgrade to TS 7: breaks Next 15), Tailwind 4, Prisma 6 + PostgreSQL (schema `clinicpulse`), decimal.js for all money, Recharts, Vitest. Config is `next.config.mjs` (a .ts config failed).

## Commands
```bash
npm install
npx prisma migrate deploy      # needs DATABASE_URL + DIRECT_URL (see .env.example)
npm run db:seed                # demo org/user/clinic
npm run dev
npm test                       # unit tests; tenant tests skip without TEST_DATABASE_URL
TEST_DATABASE_URL=postgresql://...clinicpulse_test?schema=clinicpulse npm test   # all 44
npm run typecheck
npm run build
```

## Rules this codebase follows (keep them)
- Every page/action gets its clinic via `getClinicContext(permission)` / `loadContext()` in `src/lib/tenant.ts` / `src/lib/page.ts`. Every query filters by `clinicId`; updates use `updateMany/deleteMany` with `clinicId`; referenced ids are checked with `owned()` in `src/app/(app)/data-actions.ts`.
- Permissions live in `src/lib/rbac.ts`. Finance pages need `view:financials`.
- Analytics are pure functions in `src/lib/analytics/`; `buildSnapshot()` feeds pages, reports, advisor and alerts. Zero denominators return `null` and the UI shows "Not enough data" — never invent numbers.
- Revenue is not profit; tax is never revenue. Recurring monthly fixed costs are spread over their month (`allocatedExpense`).
- No clinical advice; patients are codes only (no names/phones). Recommendations and forecasts are labelled estimates.
- Every mutation writes an audit log row. Validate input with zod.
- Never commit secrets. `.env` is git-ignored.

## Deployment (current)
Vercel project `clinicpulse` (region hnd1) with env vars DATABASE_URL, DIRECT_URL, ADMIN_SEED_SECRET; Supabase Postgres in Tokyo with a least-privilege role. Credentials are held by the owner, not in this repo. Deploy: `vercel deploy --prod` from this folder.

## Open work (from docs/STATUS.md)
Integrations (Google Business Profile, ads, Practo, WhatsApp), LLM provider behind `AdvisorProvider` (`src/lib/advisor/ask.ts`), email (password reset, invites), MFA, CSP header, plan-limit enforcement, more import types (patients, marketing spend, reviews), server-generated PDFs.
