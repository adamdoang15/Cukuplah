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

export type AssetCategory = "GOLD" | "VEHICLE" | "PROPERTY" | "ELECTRONIC" | "INVESTMENT" | "OTHER";

export const ASSET_CATEGORY_META: Record<
  AssetCategory,
  { label: string; defaultDepreciationPct: number; color: string }
> = {
  GOLD: { label: "Emas / Logam Mulia", defaultDepreciationPct: 0, color: "#D97706" },
  VEHICLE: { label: "Kendaraan", defaultDepreciationPct: 15, color: "#2563EB" },
  PROPERTY: { label: "Properti / Tanah", defaultDepreciationPct: 0, color: "#0F766E" },
  ELECTRONIC: { label: "Elektronik", defaultDepreciationPct: 25, color: "#7C3AED" },
  INVESTMENT: { label: "Investasi / Deposito", defaultDepreciationPct: 0, color: "#059669" },
  OTHER: { label: "Lainnya", defaultDepreciationPct: 0, color: "#64748B" },
};

export function calcAssetValuation(params: {
  purchasePrice: number;
  purchaseDateIso: string;
  annualDepreciationPct: number;
  marketValue: number | null;
  todayIso: string;
}) {
  const { purchasePrice, purchaseDateIso, annualDepreciationPct, marketValue, todayIso } = params;
  if (marketValue !== null && marketValue >= 0) {
    return {
      currentValue: marketValue,
      delta: marketValue - purchasePrice,
      isManualMarket: true,
    };
  }

  const startMs = Date.parse(`${purchaseDateIso}T00:00:00Z`);
  const endMs = Date.parse(`${todayIso}T00:00:00Z`);
  const yearsElapsed =
    Number.isFinite(startMs) && Number.isFinite(endMs) && endMs > startMs
      ? (endMs - startMs) / (365.25 * 24 * 60 * 60 * 1000)
      : 0;

  const rate = Math.min(100, Math.max(0, annualDepreciationPct)) / 100;
  const currentValue =
    rate > 0 && yearsElapsed > 0
      ? Math.round(purchasePrice * Math.pow(1 - rate, yearsElapsed))
      : purchasePrice;

  return {
    currentValue,
    delta: currentValue - purchasePrice,
    isManualMarket: false,
  };
}
