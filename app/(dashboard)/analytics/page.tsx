import { redirect } from "next/navigation";
import { getCurrentWorkspace } from "@/features/family/queries";
import { getAnalyticsData, type AnalyticsPeriod } from "@/features/analytics/queries";
import { PeriodFilterBar } from "@/features/analytics/components/PeriodFilterBar";
import { HealthMetricsGrid } from "@/features/analytics/components/HealthMetricsGrid";
import { MemberContributionCard } from "@/features/analytics/components/MemberContributionCard";
import { CashflowBarChart } from "@/features/analytics/components/CashflowBarChart";
import { ExpenseDonutChart } from "@/features/analytics/components/ExpenseDonutChart";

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
      <PeriodFilterBar active={period} />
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
    </div>
  );
}
