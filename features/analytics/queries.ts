import { createClient } from "@/lib/supabase/server";
import { calcRatioPercent } from "@/lib/calculations";
import { getCurrentPeriodWIB, getMonthShortLabel } from "@/lib/formatters";
import type { FamilyMemberInfo } from "@/features/family/queries";

export type AnalyticsPeriod = "this_month" | "last_month" | "3m" | "6m" | "year";

export interface TrendPoint {
  label: string;
  cashIn: number;
  cashOut: number;
}

export interface ExpenseSlice {
  id: string;
  name: string;
  color: string;
  amount: number;
}

export interface MemberContrib {
  userId: string;
  name: string;
  color: string;
  count: number;
  total: number;
  pct: number;
}

function getDateRange(period: AnalyticsPeriod) {
  const { year, month, today } = getCurrentPeriodWIB();
  const pad = (n: number) => String(n).padStart(2, "0");

  if (period === "last_month") {
    const lm = month === 1 ? 12 : month - 1;
    const ly = month === 1 ? year - 1 : year;
    const lastDay = new Date(ly, lm, 0).getDate();
    return { start: `${ly}-${pad(lm)}-01`, end: `${ly}-${pad(lm)}-${pad(lastDay)}` };
  }
  if (period === "3m" || period === "6m") {
    const back = period === "3m" ? 2 : 5;
    const dt = new Date(year, month - 1 - back, 1);
    return { start: `${dt.getFullYear()}-${pad(dt.getMonth() + 1)}-01`, end: today };
  }
  if (period === "year") {
    return { start: `${year}-01-01`, end: today };
  }
  return { start: `${year}-${pad(month)}-01`, end: today };
}

export async function getAnalyticsData(
  familyId: string,
  period: AnalyticsPeriod,
  members: FamilyMemberInfo[],
) {
  const { year, month, today } = getCurrentPeriodWIB();
  const { start, end } = getDateRange(period);
  const trendStartDt = new Date(year, month - 6, 1);
  const trendStart = `${trendStartDt.getFullYear()}-${String(trendStartDt.getMonth() + 1).padStart(2, "0")}-01`;
  const minStart = start < trendStart ? start : trendStart;

  const supabase = await createClient();
  const { data: rows } = await supabase
    .from("transactions")
    .select("type, amount, category_id, transaction_date, created_by, category:categories(name, color)")
    .eq("family_id", familyId)
    .gte("transaction_date", minStart)
    .lte("transaction_date", today);

  const txRows = (rows ?? []).map((r) => ({
    ...r,
    category: Array.isArray(r.category) ? (r.category[0] ?? null) : r.category,
  }));

  let cashIn = 0;
  let cashOut = 0;
  let savingsDeposit = 0;
  const catTotals = new Map<string, ExpenseSlice>();
  const memberMap = new Map(
    members.map((m) => [m.userId, { name: m.fullName.split(" ")[0], color: m.color, count: 0, total: 0 }]),
  );

  for (const tx of txRows) {
    if (tx.transaction_date < start || tx.transaction_date > end) continue;
    if (tx.type === "CASH_IN") cashIn += tx.amount;
    else if (tx.type === "CASH_OUT") {
      cashOut += tx.amount;
      const cid = tx.category_id ?? "other";
      const cur = catTotals.get(cid) ?? {
        id: cid,
        name: tx.category?.name ?? "Lainnya",
        color: tx.category?.color ?? "#64748B",
        amount: 0,
      };
      cur.amount += tx.amount;
      catTotals.set(cid, cur);
    } else if (tx.type === "SAVINGS_DEPOSIT") {
      savingsDeposit += tx.amount;
    } else if (tx.type === "SAVINGS_EXPENSE") {
      const cur = catTotals.get("savings_realization") ?? {
        id: "savings_realization",
        name: "Pemakaian Tabungan",
        color: "#D97706",
        amount: 0,
      };
      cur.amount += tx.amount;
      catTotals.set("savings_realization", cur);
    }

    const mc = memberMap.get(tx.created_by);
    if (mc) {
      mc.count += 1;
      mc.total += tx.amount;
    }
  }

  const trendMap = new Map<string, TrendPoint>();
  for (let i = 5; i >= 0; i--) {
    const d = new Date(year, month - 1 - i, 1);
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
    trendMap.set(key, { label: getMonthShortLabel(d.getMonth() + 1), cashIn: 0, cashOut: 0 });
  }
  for (const tx of txRows) {
    const key = tx.transaction_date.slice(0, 7);
    const pt = trendMap.get(key);
    if (!pt) continue;
    if (tx.type === "CASH_IN") pt.cashIn += tx.amount;
    else if (tx.type === "CASH_OUT") pt.cashOut += tx.amount;
  }

  const expenseBreakdown = Array.from(catTotals.values()).sort((a, b) => b.amount - a.amount);
  const totalBreakdown = expenseBreakdown.reduce((s, item) => s + item.amount, 0);
  const totalTxCount = Array.from(memberMap.values()).reduce((s, m) => s + m.count, 0);

  const memberContributions: MemberContrib[] = Array.from(memberMap.entries()).map(
    ([userId, val]) => ({
      userId,
      ...val,
      pct: calcRatioPercent(val.count, totalTxCount),
    }),
  );

  return {
    savingsRate: calcRatioPercent(savingsDeposit, cashIn),
    expenseRatio: calcRatioPercent(cashOut, cashIn),
    monthlyTrend: Array.from(trendMap.values()),
    expenseBreakdown,
    totalBreakdown,
    totalTxCount,
    memberContributions,
  };
}
