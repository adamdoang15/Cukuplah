import dynamic from "next/dynamic";
import { redirect } from "next/navigation";
import { getCurrentWorkspace } from "@/features/family/queries";
import { getAnalyticsData, type AnalyticsPeriod } from "@/features/analytics/queries";
import { PeriodFilterBar } from "@/features/analytics/components/PeriodFilterBar";
import { HealthMetricsGrid } from "@/features/analytics/components/HealthMetricsGrid";
import { MemberContributionCard } from "@/features/analytics/components/MemberContributionCard";

const ChartSkeleton = () => (
  <div className="h-68 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm animate-pulse">
    <div className="h-4 w-40 rounded bg-slate-200/80 mb-4" />
    <div className="h-48 rounded-xl bg-slate-100" />
  </div>
);

const CashflowBarChart = dynamic(
  () => import("@/features/analytics/components/CashflowBarChart").then((m) => m.CashflowBarChart),
  { loading: ChartSkeleton },
);

const ExpenseDonutChart = dynamic(
  () => import("@/features/analytics/components/ExpenseDonutChart").then((m) => m.ExpenseDonutChart),
  { loading: ChartSkeleton },
);

const VALID_PERIODS: AnalyticsPeriod[] = ["this_month", "last_month", "3m", "6m", "year"];

export default async function AnalyticsPage({
  searchParams,
}: {
  searchParams: Promise<{ period?: string }>;
}) {
  const workspace = await getCurrentWorkspace();
  if (!workspace) redirect("/onboarding");

  const sp = await searchParams;
  const period: AnalyticsPeriod = VALID_PERIODS.includes(sp.period as AnalyticsPeriod)
    ? (sp.period as AnalyticsPeriod)
    : "this_month";

  const data = await getAnalyticsData(workspace.family.id, period, workspace.members);

  return (
    <div className="space-y-4 md:space-y-6">
      <PeriodFilterBar active={period}>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 items-start">
          <HealthMetricsGrid savingsRate={data.savingsRate} expenseRatio={data.expenseRatio} />
          <MemberContributionCard
            totalTxCount={data.totalTxCount}
            contributions={data.memberContributions}
          />
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 items-start">
          <CashflowBarChart data={data.monthlyTrend} />
          <ExpenseDonutChart breakdown={data.expenseBreakdown} total={data.totalBreakdown} />
        </div>
      </PeriodFilterBar>
    </div>
  );
}
