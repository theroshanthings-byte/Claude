# ClinicPulse — Clinic Growth Intelligence

ClinicPulse turns a clinic's appointments, bills, expenses, enquiries and marketing data into plain-English business answers: how the clinic is doing, why, and what to do next. It is a business tool for clinic owners and managers. **It gives no clinical advice and is not a medical record system.**

| | |
|---|---|
| Live app | https://clinicpulse-two.vercel.app |
| Demo login | `demo@clinicpulse.app` / `Evergreen2026` (also shown on the login page) |
| Demo data | "Evergreen Multispecialty Clinic" — fully synthetic, labelled **DEMO DATA** everywhere |
| Stack | Next.js 15 (App Router) · TypeScript · Tailwind CSS 4 · Prisma 6 · PostgreSQL · Recharts · decimal.js |

## Install on iPhone (PWA)
1. Open https://clinicpulse-two.vercel.app in **Safari** on the iPhone.
2. Tap **Share** → **Add to Home Screen** → **Add**.
3. Launch ClinicPulse from the home-screen icon. It opens full-screen like an app.

The web version is the same URL in any browser. An Android/Play Store build is not part of this version (the PWA also installs from Chrome on Android).

## Modules
| Area | Pages |
|---|---|
| Overview | Dashboard (with Clinic Health Score), Clinic Health, Alerts |
| Patient growth | Enquiries, Patient Journey (funnel), Patient Retention, Marketing & Reviews |
| Operations | Appointments & capacity, Doctors & Staff, Services, Branches |
| Financials | Revenue (with 30-day forecast), Expenses, Financial Health (P&L, profit vs cash, break-even calculator) |
| Intelligence | AI Growth Advisor (rules-based, with Q&A), Competitor Insights, Growth Planner |
| Reporting | 10 reports (print / Save as PDF, CSV export), Data Import (CSV with column mapping) |
| Admin | Settings (region, currency, timezone, revenue basis, tax, alert levels, demo reset), Users & Roles, Organisation |

## Local setup
Requirements: Node.js 20+ (22 recommended), PostgreSQL 14+.

```bash
cd clinicpulse
cp .env.example .env        # then set DATABASE_URL and DIRECT_URL to your local database
npm install
npx prisma migrate deploy   # creates the "clinicpulse" schema
npm run db:seed             # demo organisation, demo user and Evergreen clinic
npm run dev                 # http://localhost:3000
```

For a local database `DATABASE_URL` and `DIRECT_URL` can be the same, for example `postgresql://postgres@localhost:5432/clinicpulse?schema=clinicpulse`.

## Tests
```bash
npm test                    # all unit tests; tenant tests are skipped without a test database
npm run typecheck
TEST_DATABASE_URL="postgresql://postgres@localhost:5432/clinicpulse_test?schema=clinicpulse" npm test   # includes tenant isolation
```
The tenant-isolation suite needs a **throwaway** database with migrations applied (`DATABASE_URL=<test url> npx prisma migrate deploy`). It creates two organisations and checks that one can never read or change the other's data.

## Deploy (Vercel + Supabase Postgres)
1. Create a Postgres database (Supabase used here). Create a least-privilege role that owns only the `clinicpulse` schema.
2. Apply the schema: `DATABASE_URL=<direct url> DIRECT_URL=<direct url> npx prisma migrate deploy`.
3. In Vercel, set `DATABASE_URL` (pooled, port 6543, `pgbouncer=true`), `DIRECT_URL` (session/direct, port 5432) and `ADMIN_SEED_SECRET` for Production and Preview.
4. `vercel deploy --prod` from `clinicpulse/`. Region `hnd1` is pinned in `vercel.json` to sit next to the Tokyo database.
5. Seed the demo once: `curl -X POST https://<app>/api/admin/seed -H "x-admin-secret: <ADMIN_SEED_SECRET>"`.
6. Check `GET /api/health` returns `{"ok":true,"db":"up"}`.

Never commit `.env`; `.env.example` holds placeholders only.

## Documentation
- [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) — structure, data model, tenancy, request flow
- [docs/METRICS.md](docs/METRICS.md) — every formula, data rule and the health score
- [docs/SECURITY.md](docs/SECURITY.md) — controls in place, known gaps, compliance position

## Honest limits
- Insights are only as good as the data entered or imported. Missing data shows as "Not enough data", never as zero.
- Recommendations and forecasts are estimates, labelled as such, with their assumptions shown.
- Integrations (Google Business Profile, ad platforms, practice software) are not connected; data comes in by manual entry or CSV import.
- ClinicPulse does **not** claim HIPAA or DPDP compliance. See docs/SECURITY.md.
