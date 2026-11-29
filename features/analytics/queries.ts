import { createClient } from "@/lib/supabase/server";
import { calcRatioPercent } from "@/lib/calculations";
import { getCurrentPeriodWIB, getMonthShortLabel } from "@/lib/formatters";
import { redisGet, redisSet } from "@/lib/redis";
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
  const cacheKey = `analytics:${familyId}:${period}`;
  type AnalyticsSummaryJson = {
    cashIn?: number;
    cashOut?: number;
    savingsDeposit?: number;
    breakdown?: ExpenseSlice[];
    members?: Array<{ user_id: string; count: number; total: number }>;
    trend?: Array<{ month_key: string; cash_in: number; cash_out: number }>;
  };

  const { year, month, today } = getCurrentPeriodWIB();
  let summary = await redisGet<AnalyticsSummaryJson>(cacheKey);

  if (!summary) {
    const { start, end } = getDateRange(period);
    const trendStartDt = new Date(year, month - 6, 1);
    const trendStart = `${trendStartDt.getFullYear()}-${String(trendStartDt.getMonth() + 1).padStart(2, "0")}-01`;

    const supabase = await createClient();
    const { data } = await supabase.rpc("get_analytics_summary", {
      p_family_id: familyId,
      p_start: start,
      p_end: end,
      p_trend_start: trendStart,
      p_trend_end: today,
    });

    summary = (data ?? {}) as AnalyticsSummaryJson;
    await redisSet(cacheKey, summary, 300);
  }

  const cashIn = Number(summary.cashIn ?? 0);
  const cashOut = Number(summary.cashOut ?? 0);
  const savingsDeposit = Number(summary.savingsDeposit ?? 0);

  const memberMap = new Map(
    members.map((m) => [m.userId, { name: m.fullName.split(" ")[0], color: m.color, count: 0, total: 0 }]),
  );
  for (const row of summary.members ?? []) {
    const mc = memberMap.get(row.user_id);
    if (mc) {
      mc.count = Number(row.count ?? 0);
      mc.total = Number(row.total ?? 0);
    }
  }

  const trendMap = new Map<string, TrendPoint>();
  for (let i = 5; i >= 0; i--) {
    const d = new Date(year, month - 1 - i, 1);
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
    trendMap.set(key, { label: getMonthShortLabel(d.getMonth() + 1), cashIn: 0, cashOut: 0 });
  }
  for (const row of summary.trend ?? []) {
    const pt = trendMap.get(row.month_key);
    if (pt) {
      pt.cashIn = Number(row.cash_in ?? 0);
      pt.cashOut = Number(row.cash_out ?? 0);
    }
  }

  const expenseBreakdown: ExpenseSlice[] = (summary.breakdown ?? []).map((item) => ({
    ...item,
    amount: Number(item.amount ?? 0),
  }));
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
