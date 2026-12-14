export const EXPENSE_CATEGORIES = ["salaries", "rent", "equipment", "consumables", "utilities", "marketing", "software", "maintenance", "professional_fees", "insurance", "other"];
export const WEEKDAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
export const label = (s: string) => s.replace(/_/g, " ").replace(/^\w/, (c) => c.toUpperCase());
