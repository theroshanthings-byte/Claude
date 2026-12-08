import { loadPage } from "@/lib/page";
import { buildReport, toCSV } from "@/lib/reports";
import { audit } from "@/lib/tenant";

export async function GET(req: Request, { params }: { params: Promise<{ key: string }> }) {
  const { key } = await params;
  const url = new URL(req.url);
  const sp = Object.fromEntries(url.searchParams.entries());
  const { snap, recs, health, fmt, clinic, auth } = await loadPage(sp, "view:financials");
  const report = buildReport(key, snap, recs, health.current, fmt);
  if (!report) return new Response("Not found", { status: 404 });
  await audit(clinic.id, auth.user.id, "report.export", "report", key, { period: snap.period.key });
  const name = `clinicpulse-${key}-${snap.period.key}.csv`;
  return new Response("﻿" + toCSV(report), { headers: { "Content-Type": "text/csv; charset=utf-8", "Content-Disposition": `attachment; filename="${name}"`, "Cache-Control": "no-store" } });
}
