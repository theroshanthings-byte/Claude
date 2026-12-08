import { PrismaClient } from "@prisma/client";
import { loadDataset } from "../src/lib/dataset";
import { buildSnapshot } from "../src/lib/analytics/snapshot";
import { resolvePeriod, type PeriodKey } from "../src/lib/periods";
import { healthScore } from "../src/lib/analytics/health";
import { generateRecommendations } from "../src/lib/advisor/rules";
import { formatMoney } from "../src/lib/money";
const db = new PrismaClient();
(async () => {
  const c = await db.clinic.findFirstOrThrow({ where: { isDemo: true } });
  const ds = await loadDataset(db, c.id);
  for (const k of ["month", "last_month", "quarter"] as PeriodKey[]) {
    const s = buildSnapshot(ds, resolvePeriod(k, c.timezone));
    const h = healthScore(s);
    const recs = generateRecommendations(s, { money: (v) => formatMoney(v, "INR", "en-IN") });
    console.log(k, { rev: s.cur.revenue.toFixed(0), prev: s.prev.revenue.toFixed(0), growth: s.revenueGrowth, exp: s.cur.exp.total.toFixed(0), margin: s.cur.margin, conv: s.cur.funnel.enquiryToBooking, util: s.cur.util.pct, missed: s.cur.appts.missedRate, ret: s.retention, health: h.current.score, prevHealth: h.previous.score, recs: recs.length });
    console.log(recs.map((r) => `${r.priority} ${r.title}`).join("\n"));
  }
  await db.$disconnect();
})();
