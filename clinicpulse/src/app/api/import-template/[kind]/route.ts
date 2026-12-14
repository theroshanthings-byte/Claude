import { IMPORT_KINDS, templateCSV, type ImportKind } from "@/lib/import";

export async function GET(_req: Request, { params }: { params: Promise<{ kind: string }> }) {
  const { kind } = await params;
  if (!(kind in IMPORT_KINDS)) return new Response("Not found", { status: 404 });
  return new Response(templateCSV(kind as ImportKind), { headers: { "content-type": "text/csv; charset=utf-8", "content-disposition": `attachment; filename="clinicpulse-${kind}-template.csv"` } });
}
