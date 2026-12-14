# ClinicPulse — delivery status (15 Dec 2026)

Live: https://clinicpulse-two.vercel.app · Demo login `demo@clinicpulse.app` / `Evergreen2026` · Branch `claude/relaxed-hawking-zfgbf0`

## Done
| Module | What works |
|---|---|
| Accounts & tenancy | Register, login, logout, sessions; organisation → clinics → branches; clinic switcher; tenant isolation enforced and tested |
| Roles | Owner, Admin, Manager, Doctor, Receptionist, Viewer; server-side checks; nav hides what a role can't open |
| Onboarding | 10-step wizard (organisation, clinic, India/US, specialty with default services and prices, doctors, branches, hours, money settings, data choice); "sample data" adds a separate labelled demo clinic |
| Dashboard | Clinic Health Score with top factors, top 3 recommendations, money / patients / business stats, 6-month chart, period and branch filters, access-denied notice |
| Clinic Health | Score breakdown with each rule and input |
| Acquisition | Enquiries (add, update status, lost reasons), Patient Journey funnel, Marketing (channel cost per enquiry/new patient, revenue per unit spent, spend entry, reviews with reply drafts never auto-posted, integration status) |
| Retention | 90-day cohort retention, repeat visits by service, follow-ups due (patient codes only) |
| Operations | Appointments & capacity (utilisation, revenue per available hour, weekday use, peak/quiet hours, unused doctor time, status updates), Doctors (operational only), Services (performance, editable price/cost/follow-up), Branches (comparison, flags) |
| Financials | Revenue by service/doctor/branch/source, new vs returning, unpaid bills with payment/refund update, 30-day forecast (3 scenarios, assumptions, confidence); Expenses (categories, fixed/variable, add/remove); Financial Health (P&L, profit vs cash, break-even calculator) |
| Intelligence | Rules-based advisor (16 rules, evidence, estimated impact, confidence, success measure, plan/dismiss), Q&A that refuses clinical questions, Competitors (manual, illustrative labelling), Growth Planner (goals, tasks, progress) |
| Reports | 10 reports, print / Save as PDF, CSV export (formula-injection safe, audited) |
| Import | CSV for appointments, bills, expenses, enquiries; auto column mapping; check-before-import with row-level errors; duplicate prevention by record ID; templates; import history |
| Alerts | 8 alert rules on the last 30 days with clinic thresholds; bell count; mark read |
| Settings / admin | Region, currency, timezone, date format, revenue basis, tax, alert levels, demo reset; users & roles (add, change role, remove); organisation & plans |
| PWA | Installable on iPhone (manifest, icons, service worker); verified layout at iPhone 13 size |
| Docs | README, ARCHITECTURE, METRICS, SECURITY, this file, `.env.example` |

## Partial
| Item | State |
|---|---|
| Integrations (Google Business Profile, ad platforms, Practo, WhatsApp) | Not connected. Status shown as "Not connected"; data comes by manual entry or CSV |
| LLM advisor | `AdvisorProvider` interface exists; only the rules engine is wired (no API key used) |
| PDF | Browser print / Save as PDF with print styles; no server-generated PDF |
| Plans | Entitlements shown; limits not enforced; no billing |
| Import coverage | 4 record types; no import for patients, marketing spend or reviews |
| Mobile | iPhone PWA; no App Store / Play Store build |
| Demo volume | ~400 bills (one per completed visit) instead of the 100 in the brief, so revenue and visits agree |

## Not done
- Email: password reset, invitations, alert emails (nothing is ever sent to patients or staff).
- Multi-factor authentication; Content-Security-Policy header; persistent rate limiting.
- Data-subject export/erasure workflows, retention schedules, consent records.
- Automated accessibility audit and penetration test.

## Known issues / limits
- Login throttling is in memory per server instance.
- A role without finance access that opens a finance CSV link is redirected (302) rather than given a 403.
- Recurring fixed costs are spread over the month starting on their posting date; one posted mid-month spreads into the next month.
- Branch profit only includes expenses recorded against that branch; shared costs are not split (stated on the page).
- Marketing attribution uses the source recorded at a patient's first visit only.
- Health-score thresholds and the forecast method are simple product defaults, not industry benchmarks (documented).
- US timezones limited to 7 common zones.

## Test results
| Check | Result |
|---|---|
| Unit tests (formulas, zero denominators, refunds/discounts/tax, retention, health score, advisor, alerts, forecast, CSV import) | 35 / 35 pass |
| Tenant-isolation integration tests (real PostgreSQL, two organisations) | 9 / 9 pass |
| Type check (`tsc --noEmit`) | Clean |
| Production build (`next build`) | Clean |
| Live smoke test, 23 pages at iPhone 13 size | All 200, no script errors, no horizontal overflow |
| End-to-end in browser | CSV import (errors, save, duplicate detection); Doctor and Receptionist access; register → onboarding (empty and sample paths); demo reset on live |

Bugs found and fixed during testing: today's doctor time counted future hours; empty clinics received utilisation advice from no data; mid-month views showed a false loss because monthly fixed costs posted on the 1st; journey funnel showed step rates above 100%; CSV branch lookup crashed; column auto-mapping matched "Discount" to the charge column; review text didn't match star rating in demo data.
