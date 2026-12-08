/**
 * Specialty configuration. The core dashboard is identical for every specialty; specialties only change
 * default service categories, terminology and which optional KPIs are highlighted.
 * Prices are editable starting suggestions, not benchmarks.
 */
export type SpecialtyService = { name: string; category: string; priceIN: number; priceUS: number; durationMin: number; followUpDays: number | null };
export type Specialty = { key: string; label: string; visitWord: string; services: SpecialtyService[]; kpis: string[] };

const S = (name: string, category: string, priceIN: number, priceUS: number, durationMin: number, followUpDays: number | null = null): SpecialtyService => ({ name, category, priceIN, priceUS, durationMin, followUpDays });

export const SPECIALTIES: Specialty[] = [
  { key: "independent", label: "Independent doctor", visitWord: "consultation", services: [S("Consultation", "Consultation", 600, 150, 20), S("Follow-up consultation", "Consultation", 400, 100, 15)], kpis: ["enquiry_conversion", "utilisation", "missed_rate"] },
  { key: "general_practice", label: "General practice", visitWord: "consultation", services: [S("General consultation", "Consultation", 600, 150, 20), S("Health check", "Diagnostics", 2500, 250, 45, 365), S("Vaccination", "Preventive", 800, 60, 15)], kpis: ["retention", "utilisation", "missed_rate"] },
  { key: "dental", label: "Dental clinic", visitWord: "appointment", services: [S("Dental consultation", "Consultation", 500, 100, 20), S("Cleaning & polishing", "Preventive", 1500, 150, 45, 180), S("Filling", "Restorative", 2000, 200, 45), S("Root canal treatment", "Endodontics", 8000, 1200, 90, 14), S("Crown", "Prosthodontics", 12000, 1300, 60)], kpis: ["consultation_to_service", "retention", "utilisation"] },
  { key: "dermatology", label: "Dermatology clinic", visitWord: "consultation", services: [S("Dermatology consultation", "Consultation", 900, 180, 20, 60), S("Chemical peel", "Procedure", 4000, 250, 45, 30), S("Laser session", "Procedure", 6000, 400, 45, 30)], kpis: ["consultation_to_service", "retention", "marketing_return"] },
  { key: "ophthalmology", label: "Ophthalmology clinic", visitWord: "examination", services: [S("Eye examination", "Consultation", 700, 150, 20, 365), S("Refraction test", "Diagnostics", 400, 80, 15), S("Cataract surgery (package)", "Surgery", 35000, 4000, 60, 7)], kpis: ["consultation_to_service", "utilisation", "retention"] },
  { key: "physiotherapy", label: "Physiotherapy clinic", visitWord: "session", services: [S("Physio assessment", "Assessment", 800, 120, 45), S("Physiotherapy session", "Therapy", 700, 90, 40, 7)], kpis: ["retention", "utilisation", "missed_rate"] },
  { key: "orthopaedic", label: "Orthopaedic clinic", visitWord: "consultation", services: [S("Orthopaedic consultation", "Consultation", 1000, 200, 20, 42), S("X-ray review", "Diagnostics", 600, 80, 15), S("Joint injection", "Procedure", 3000, 350, 30)], kpis: ["consultation_to_service", "utilisation", "revenue_per_hour"] },
  { key: "ent", label: "ENT clinic", visitWord: "consultation", services: [S("ENT consultation", "Consultation", 800, 170, 20, 30), S("Audiometry", "Diagnostics", 1200, 120, 30)], kpis: ["utilisation", "missed_rate", "enquiry_conversion"] },
  { key: "gynaecology", label: "Gynaecology clinic", visitWord: "consultation", services: [S("Gynaecology consultation", "Consultation", 900, 200, 20), S("Ultrasound", "Diagnostics", 1500, 250, 30)], kpis: ["retention", "utilisation", "missed_rate"] },
  { key: "paediatrics", label: "Paediatric clinic", visitWord: "consultation", services: [S("Paediatric consultation", "Consultation", 700, 150, 20), S("Vaccination visit", "Preventive", 900, 60, 15)], kpis: ["retention", "missed_rate", "utilisation"] },
  { key: "cardiology", label: "Cardiology outpatient practice", visitWord: "consultation", services: [S("Cardiology consultation", "Consultation", 1200, 250, 20, 90), S("ECG", "Diagnostics", 500, 80, 15), S("Echocardiogram", "Diagnostics", 2500, 400, 30)], kpis: ["utilisation", "retention", "revenue_per_hour"] },
  { key: "psychiatry", label: "Psychiatry practice", visitWord: "session", services: [S("Initial psychiatric assessment", "Assessment", 2000, 300, 60), S("Follow-up session", "Therapy", 1200, 180, 30, 30)], kpis: ["retention", "missed_rate", "utilisation"] },
  { key: "multispecialty", label: "Multi-specialty clinic", visitWord: "appointment", services: [S("General consultation", "Consultation", 600, 150, 20), S("Specialist consultation", "Consultation", 1000, 220, 20), S("Health check", "Diagnostics", 3000, 300, 45, 365)], kpis: ["revenue_per_hour", "utilisation", "enquiry_conversion"] },
  { key: "diagnostics", label: "Diagnostic centre", visitWord: "test", services: [S("Blood panel", "Laboratory", 1200, 120, 10), S("Ultrasound", "Imaging", 1500, 250, 30), S("X-ray", "Imaging", 600, 100, 15)], kpis: ["utilisation", "enquiry_conversion", "revenue_per_hour"] },
];

export function specialty(key: string) {
  return SPECIALTIES.find((s) => s.key === key) ?? SPECIALTIES[SPECIALTIES.length - 2];
}
