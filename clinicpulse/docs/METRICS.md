# Metrics and formulas

Implemented in `src/lib/analytics/` (pure functions, tested in `tests/analytics.test.ts`). Rules that apply everywhere:

- **No fabricated numbers.** When a denominator is zero or a minimum sample is not met, the value is `null` and the UI shows "Not enough data" — never 0 and never a guess.
- **Money is exact** (`decimal.js`, `Decimal(14,2)`). Percentages are rounded only for display.
- **Revenue is not profit.** Revenue pages always say which basis is used; profit appears only where expenses exist for the same period.
- **Tax is never revenue.** Tax collected is reported separately.
- **Periods** are in the clinic's timezone. Comparisons use the previous period of equal length ("this month so far" vs the same number of days before it).

## Revenue (per transaction)
| Metric | Formula |
|---|---|
| Invoice total | gross − discount + tax |
| Net billed (ex-tax) | gross − discount − refund |
| Collected (ex-tax) | paid × (gross − discount) ÷ invoice total − refund |
| Outstanding | max(0, invoice total − paid) |
| Recognised revenue | Collected (default) or Net billed — clinic setting "revenue basis" |
| Collection rate | collected ÷ net billed × 100 |
| Revenue growth | (current − previous) ÷ previous × 100; null when previous = 0 |
| Average revenue per visit | recognised revenue ÷ completed appointments |

## Expenses and profit
| Metric | Formula |
|---|---|
| Total / fixed / variable | expense amounts in the period, split by the "fixed" flag (soft-deleted rows excluded). **Recurring monthly fixed costs** (rent, salaries…) are spread evenly over the month starting on their posting date, so a part-month view carries only its share |
| Paid / unpaid | actual amounts posted in the period (cash view, not spread) |
| Unpaid to suppliers | amount − paid amount |
| Operating profit | recognised revenue − total expenses (shown only when both exist) |
| Operating margin | operating profit ÷ recognised revenue × 100 |
| Break-even revenue | fixed costs ÷ (1 − variable costs ÷ revenue); null if revenue = 0 or variable ≥ revenue |
| Profit vs cash | Profit view uses recognised revenue and expenses; cash view uses money received and money paid to suppliers |

## Patients and appointments
| Metric | Formula |
|---|---|
| Enquiry → booking | enquiries with status BOOKED ÷ all enquiries in the period |
| Booking → attendance | attended confirmed appointments ÷ confirmed appointments (past only) |
| Consultation → service | patients who accepted a recommended service ÷ consultations where one was offered |
| Missed-appointment rate | no-shows among confirmed past appointments ÷ confirmed past appointments |
| Cancellation rate | cancelled ÷ all appointments in the period |
| Utilisation | minutes of completed appointments ÷ minutes doctors were scheduled to work (elapsed part of the period only, from each doctor's weekly hours) |
| Revenue per available hour | recognised revenue ÷ available doctor hours |
| 90-day retention | of new patients whose first completed visit was in the cohort window, the share with another completed visit within 90 days. Needs ≥ 10 patients and a full 90-day window |
| Follow-ups due | patients whose last completed visit + the service's follow-up interval has passed, with no later booking |

## Marketing
| Metric | Formula |
|---|---|
| Spend in period | each campaign's spend pro-rated by the days it overlaps the period |
| Cost per enquiry | spend ÷ enquiries from that channel |
| Cost per new patient | spend ÷ new patients (first completed visit) attributed to that channel |
| Revenue per unit spent | channel revenue ÷ spend. This is **not** return on investment, because it ignores the cost of delivering care |
| Attribution | a patient's revenue is credited to the channel recorded when they first came |

## Clinic Health Score (0–100)
A **business** indicator, never a measure of clinical quality. Five categories score 0–20 each by straight-line scaling between a weak and strong threshold:

| Category | Input | 0 points | 20 points |
|---|---|---|---|
| Financial health | operating margin | 0% | 30% |
| Patient acquisition | enquiry → booking | 20% | 70% |
| Patient retention | 90-day retention | 10% | 50% |
| Operational efficiency | utilisation | 30% | 85% |
| Revenue growth | growth vs previous period | −20% | +20% |

Categories without data are left out and the total is rescaled to 100. With fewer than 3 categories the score is "Not enough data". Thresholds are product defaults, not industry benchmarks.

## Forecast (next 30 days)
Expected = average of the last (up to) 3 full months × (1 + month-on-month trend, capped at ±15%), never below the list-price value of appointments already booked. Conservative / optimistic = expected ∓ the variation between those months (5–30%). Confidence: High (3 months, variation < 10%), Medium (< 20%), otherwise Low. Needs at least 2 months with revenue. Always labelled as an estimate with its assumptions.

## Advisor
16 deterministic rules read the same snapshot: enquiry conversion, missed appointments, outstanding bills, low revenue-to-spend channels, channels with many enquiries but few bookings, under-used weekdays, doctors with unused capacity, revenue decline, expenses growing faster than revenue, low margin, declining services, follow-ups due, unanswered reviews, top lost-enquiry reason, cancellations, under-performing branches. Each shows the evidence, a suggested action, an **estimated** impact with its assumption, confidence and a success measure. Priority comes from estimated impact as a share of period revenue (≥10% critical, ≥5% high, ≥2% medium, else low). An empty clinic produces no recommendations. Clinical questions are refused.

## Alerts
Evaluated on the last 30 days against clinic thresholds (Settings): missed-appointment rate, utilisation, collection rate, revenue drop, loss-making month, unanswered reviews, new low ratings, follow-ups due. Shown in-app only; nothing is sent to patients or staff.

## Demo data
Deterministic (seeded) and synthetic: 4 doctors, 2 branches, 8 services, 10 channels, 300 patient codes, 500 appointments, 150 enquiries, one bill per completed appointment (~400, rather than a fixed 100, so revenue and appointments agree), 6 campaigns, ~57 expenses, 42 reviews, 10 illustrative competitors.
