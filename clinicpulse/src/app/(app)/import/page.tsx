import { prisma } from "@/lib/db";
import { loadContext } from "@/lib/page";
import { PageHeader, SectionTitle, Card, Table } from "@/components/ui";
import { Importer } from "./importer";
import { formatDate } from "@/lib/locale";

export default async function ImportPage() {
  const { clinic } = await loadContext("import:data");
  const history = await prisma.dataImport.findMany({ where: { clinicId: clinic.id }, orderBy: { createdAt: "desc" }, take: 10 });
  return (
    <div>
      <PageHeader title="Data Import" subtitle="Bring in data from your billing or appointment software as a CSV file. Check the file first; nothing is saved until you press Import." />
      <Importer />
      <SectionTitle>Recent imports</SectionTitle>
      <Card>{history.length === 0 ? <p className="text-sm text-slate-500">No imports yet.</p> : <Table head={["Date", "Type", "File", "Rows", "Saved", "Skipped"]} rows={history.map((h) => [formatDate(h.createdAt, clinic.dateFormat, clinic.timezone), h.kind, h.fileName, h.rowCount, h.imported, h.skipped])} />}</Card>
    </div>
  );
}
