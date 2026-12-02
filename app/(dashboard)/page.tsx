import { Suspense } from "react";
import { redirect } from "next/navigation";
import { getCurrentWorkspace, type WorkspaceContext } from "@/features/family/queries";
import { getDashboardData } from "@/features/dashboard/queries";
import { DashboardClient } from "@/features/dashboard/components/DashboardClient";
import DashboardLoading from "./loading";

async function DashboardContent({ workspace }: { workspace: WorkspaceContext }) {
  const data = await getDashboardData(workspace.family.id);

  return (
    <DashboardClient
      mainBalance={workspace.family.main_balance}
      totalSavings={data.totalSavings}
      cashIn={data.cashIn}
      cashOut={data.cashOut}
      netCashflow={data.netCashflow}
      recentTransactions={data.recentTransactions}
      dueReminders={data.dueReminders}
      goals={data.goals}
      categories={data.categories}
      members={workspace.members}
      activeUserName={workspace.profile.full_name}
      todayIso={data.period.today}
    />
  );
}

export default async function DashboardPage() {
  const workspace = await getCurrentWorkspace();
  if (!workspace) redirect("/onboarding");

  return (
    <Suspense fallback={<DashboardLoading />}>
      <DashboardContent workspace={workspace} />
    </Suspense>
  );
}
