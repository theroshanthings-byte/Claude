# Security and privacy

## Compliance position
ClinicPulse **does not claim HIPAA compliance or compliance with India's DPDP Act 2023.** It is designed to hold business data, not medical records: patients are identified only by a clinic-assigned code, with no names, phone numbers, diagnoses or notes. Before any clinic loads real patient-related data, the gaps below must be closed and a legal review done (for US clinics this includes a Business Associate Agreement with every processor).

## Controls in place
| Area | Control |
|---|---|
| Authentication | bcrypt (cost 12) password hashes; password policy (10+ chars, letter + digit); random session tokens stored only as SHA-256 hashes; httpOnly, SameSite=Lax, Secure cookies; 7-day expiry; basic login throttling |
| Authorisation | Role permission matrix checked server-side in every page and action (`getClinicContext`) |
| Tenant isolation | Every query scoped by clinic; clinic must belong to the session's organisation; referenced ids verified; scoped updates; integration-tested |
| Input validation | zod schemas on every action; CSV import validates every cell; CSV export guards against formula injection |
| Audit | Audit log row for every create/update/delete, import, export, settings change, user change and demo reset |
| Data minimisation | No patient names/contacts/clinical data in the model; review text entry warns against patient details; review replies are drafts only and are never posted |
| Transport and headers | HTTPS only (Vercel); security headers: HSTS, X-Frame-Options DENY, nosniff, Referrer-Policy, Permissions-Policy |
| Secrets | Only in environment variables (Vercel encrypted); `.env` git-ignored; `.env.example` has placeholders; admin seed endpoint requires a secret compared in constant time and returns 404 otherwise |
| Database | Dedicated schema and least-privilege role; pooled connections; Supabase encryption at rest |
| Demo | Demo data is synthetic and labelled; demo reset deletes only demo clinics in the caller's organisation |

## Known gaps (not done in this version)
- No multi-factor authentication, password reset by email, or account lockout beyond in-memory throttling (resets on each serverless instance).
- No Content-Security-Policy header yet.
- No field-level encryption, data-retention schedule, data export/erasure workflow for data subjects, or consent records.
- No automated backups policy beyond the database provider's defaults; no documented incident-response plan.
- Audit log is append-only by convention, not enforced by the database.
- Rate limiting on server actions and import size limits are basic (5,000 rows / 3 MB per file).
- Plan entitlements are displayed but not enforced.
- Penetration testing has not been performed.
