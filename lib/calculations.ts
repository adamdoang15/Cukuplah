export type RecurringFrequency = "WEEKLY" | "MONTHLY" | "YEARLY";

export function getMonthsRemaining(
  targetDateIso: string | null | undefined,
  currentYear: number,
  currentMonth: number,
): number | null {
  if (!targetDateIso) return null;
  const [ty, tm] = targetDateIso.split("-").map(Number);
  if (!ty || !tm) return null;
  const diff = (ty - currentYear) * 12 + (tm - currentMonth);
  return Math.max(1, diff);
}

export function getRecommendedMonthly(
  targetAmount: number,
  currentAmount: number,
  targetDateIso: string | null | undefined,
  currentYear: number,
  currentMonth: number,
): number | null {
  const remaining = Math.max(0, targetAmount - currentAmount);
  if (remaining === 0) return 0;
  const monthsLeft = getMonthsRemaining(targetDateIso, currentYear, currentMonth);
  if (!monthsLeft) return null;
  return Math.ceil(remaining / monthsLeft);
}

export function advanceDate(isoDate: string, frequency: RecurringFrequency): string {
  const [y, m, d] = isoDate.split("-").map(Number);
  const dt = new Date(y, m - 1, d);
  if (frequency === "WEEKLY") {
    dt.setDate(dt.getDate() + 7);
  } else if (frequency === "MONTHLY") {
    const targetMonth = dt.getMonth() + 1;
    const nextYear = dt.getFullYear() + Math.floor(targetMonth / 12);
    const normMonth = targetMonth % 12;
    const maxDay = new Date(nextYear, normMonth + 1, 0).getDate();
    dt.setFullYear(nextYear, normMonth, Math.min(d, maxDay));
  } else if (frequency === "YEARLY") {
    const nextYear = dt.getFullYear() + 1;
    const maxDay = new Date(nextYear, m, 0).getDate();
    dt.setFullYear(nextYear, m - 1, Math.min(d, maxDay));
  }
  const yy = dt.getFullYear();
  const mm = String(dt.getMonth() + 1).padStart(2, "0");
  const dd = String(dt.getDate()).padStart(2, "0");
  return `${yy}-${mm}-${dd}`;
}

export function calcRatioPercent(numerator: number, denominator: number): number {
  if (!denominator || denominator <= 0) return 0;
  return Math.round((numerator / denominator) * 100);
}
