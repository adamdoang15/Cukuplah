const MONTHS_ID = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "Mei",
  "Jun",
  "Jul",
  "Agu",
  "Sep",
  "Okt",
  "Nov",
  "Des",
];

const MONTHS_FULL_ID = [
  "Januari",
  "Februari",
  "Maret",
  "April",
  "Mei",
  "Juni",
  "Juli",
  "Agustus",
  "September",
  "Oktober",
  "November",
  "Desember",
];

export function getTodayWIB(): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Jakarta",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());
}

export function getCurrentPeriodWIB() {
  const today = getTodayWIB();
  const [y, m, d] = today.split("-").map(Number);
  const daysInMonth = new Date(y, m, 0).getDate();
  const remainingDays = Math.max(1, daysInMonth - d + 1);
  return {
    today,
    year: y,
    month: m,
    day: d,
    daysInMonth,
    remainingDays,
    label: `${MONTHS_FULL_ID[m - 1]} ${y}`,
  };
}

export function formatIDR(amount: number, withPrefix = true): string {
  const num = Math.round(Number(amount) || 0);
  const absStr = Math.abs(num).toLocaleString("id-ID");
  const sign = num < 0 ? "-" : "";
  return withPrefix ? `${sign}Rp ${absStr}` : `${sign}${absStr}`;
}

export function formatCompactIDR(amount: number): string {
  const num = Math.round(Number(amount) || 0);
  const abs = Math.abs(num);
  const sign = num < 0 ? "-" : "";
  if (abs >= 1_000_000) {
    const formatted = (abs / 1_000_000)
      .toFixed(1)
      .replace(".0", "")
      .replace(".", ",");
    return `${sign}Rp ${formatted} jt`;
  }
  if (abs >= 1_000) {
    return `${sign}Rp ${Math.round(abs / 1_000)} rb`;
  }
  return formatIDR(num);
}

export function parseFormattedNumber(value: string | number): number {
  const digits = String(value || "").replace(/\D/g, "");
  return digits ? parseInt(digits, 10) : 0;
}

export function formatDateIndo(isoDate: string | null | undefined, todayIso = getTodayWIB()): string {
  if (!isoDate) return "-";
  const parts = isoDate.split("-");
  if (parts.length !== 3) return isoDate;
  const d = parseInt(parts[2], 10);
  const m = parseInt(parts[1], 10) - 1;
  const y = parts[0];
  if (isoDate === todayIso) return `Hari ini, ${d} ${MONTHS_ID[m]}`;
  return `${d} ${MONTHS_ID[m]} ${y}`;
}

export function getMonthShortLabel(month1Based: number): string {
  return MONTHS_ID[(month1Based - 1 + 12) % 12] ?? "";
}
