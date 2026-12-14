# Architecture

## Overview
A single Next.js 15 App Router application. Pages are React Server Components that read the database directly through Prisma; every change goes through a **server action** that re-checks the session, role and tenant before writing. There is no separate API server. Client components are used only where interaction needs it (charts, CSV mapping, break-even calculator, forms with inline feedback).

```
Browser / iPhone PWA
   │  HTTPS (httpOnly session cookie)
   ▼
Next.js on Vercel (hnd1)
   ├─ src/app/(app)/*/page.tsx     server-rendered pages (read)
   ├─ src/app/(app)/**/actions.ts  server actions (write) → zod validation → tenant check → audit log
   ├─ src/app/api/*                health, CSV export, import templates, admin seed
   └─ src/lib/*                    analytics engine, advisor, alerts, import, auth, RBAC, tenancy
   ▼
PostgreSQL (Supabase, Tokyo) — schema "clinicpulse", least-privilege role, pooled via Supavisor
```

## Key folders
| Path | Purpose |
|---|---|
| `prisma/schema.prisma` | Data model (organisations, users, memberships, clinics, branches, doctors, services, channels, patients-by-code, enquiries, appointments, transactions, expenses, marketing spend, reviews, competitors, goals/tasks, notifications, imports, audit log) |
| `src/lib/analytics/` | Pure, tested formulas (`metrics.ts`), `buildSnapshot()` (one computation shared by every page, report, advisor and alerts), health score, forecast |
| `src/lib/advisor/` | Rules engine (16 rules) and Q&A intent router behind an `AdvisorProvider` interface so an LLM can be added later without changing pages |
| `src/lib/alerts.ts` | Alert rules over the last 30 days with per-clinic thresholds |
| `src/lib/import.ts` | CSV field definitions, auto-mapping, row validation (pure) |
| `src/lib/tenant.ts`, `rbac.ts`, `auth.ts` | Session, role permissions and the organisation/clinic boundary |
| `src/lib/demo/seed.ts` | Deterministic synthetic demo (seeded PRNG) and demo reset |

## Multi-tenancy
- Organisation → clinics → branches. Users join organisations through memberships with one role.
- `getClinicContext(permission)` is the single entry point for pages and actions: it loads the session, checks the role's permission, and loads the session's clinic **only if it belongs to the session's organisation**.
- Every query filters by that `clinicId`. Updates use `updateMany/deleteMany` with `clinicId` in the `where`, so a foreign id matches nothing. References in new records (service, doctor, branch, channel, patient) are verified to belong to the same clinic (`owned()`).
- Tested in `tests/tenant.test.ts` against a real database.

## Roles
| Permission | Owner | Admin | Manager | Doctor | Receptionist | Viewer |
|---|---|---|---|---|---|---|
| Dashboards, operations pages | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ |
| Revenue / Expenses / Financial Health, finance CSV | ✓ | ✓ | ✓ | | | |
| Enter data (enquiries, appointments, bills…) | ✓ | ✓ | ✓ | | ✓ | |
| Import, growth planner | ✓ | ✓ | ✓ | | | |
| Settings, users, demo reset | ✓ | ✓ | | | | |

## Money and time
- All money is `Decimal(14,2)` in the database and `decimal.js` in code. No floating-point arithmetic on money.
- Periods are resolved in the clinic's timezone (India: Asia/Kolkata; US: six zones). "Previous period" is the equivalent length immediately before.
- Revenue basis is a clinic setting: **collected** (cash received, default) or **billed**. Tax is never revenue.

## PWA
`public/manifest.webmanifest`, apple-touch icons and a minimal service worker (`public/sw.js`) make the site installable on iPhone. Pages are not cached offline (data must be current); the worker only enables install.
