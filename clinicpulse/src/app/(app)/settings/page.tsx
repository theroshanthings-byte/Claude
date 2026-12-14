import { loadContext } from "@/lib/page";
import { thresholdsOf } from "@/lib/alerts";
import { US_TIMEZONES } from "@/lib/locale";
import { can } from "@/lib/rbac";
import { PageHeader, Card, SectionTitle } from "@/components/ui";
import { SettingsForm, ResetDemo } from "./forms";

export default async function SettingsPage() {
  const { auth, clinic } = await loadContext("manage:settings");
  const t = thresholdsOf(clinic.settings);
  return (
    <div>
      <PageHeader title="Settings" subtitle={`Settings for ${clinic.name}. Changes apply to every page and report.`} />
      <SettingsForm timezones={["Asia/Kolkata", ...US_TIMEZONES]} initial={{ name: clinic.name, country: clinic.country, currency: clinic.currency, timezone: clinic.timezone, dateFormat: clinic.dateFormat, revenueBasis: clinic.revenueBasis, taxRatePct: Number(clinic.taxRatePct), ...t }} />
      {clinic.isDemo && can(auth.role, "reset:demo") && (<>
        <SectionTitle>Demo data</SectionTitle>
        <Card><p className="text-sm text-slate-600">This is a demo clinic with synthetic data. Resetting deletes only demo clinics in your organisation and creates a fresh Evergreen Multispecialty Clinic. Your real clinics are not touched.</p><ResetDemo /></Card>
      </>)}
    </div>
  );
}
