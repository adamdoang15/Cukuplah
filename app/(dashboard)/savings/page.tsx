import { redirect } from "next/navigation";
import { getFamilyAssets } from "@/features/assets/queries";
import { getCurrentWorkspace } from "@/features/family/queries";
import { getSavingsGoals } from "@/features/savings/queries";
import { SavingsClient } from "@/features/savings/components/SavingsClient";
import { getCurrentPeriodWIB } from "@/lib/formatters";

export default async function SavingsPage({
  searchParams,
}: {
  searchParams: Promise<{ tab?: string }>;
}) {
  const workspace = await getCurrentWorkspace();
  if (!workspace) redirect("/onboarding");

  const [sp, goals, assets] = await Promise.all([
    searchParams,
    getSavingsGoals(workspace.family.id),
    getFamilyAssets(workspace.family.id),
  ]);
  const period = getCurrentPeriodWIB();
  const initialTab = sp.tab === "assets" ? "assets" : "goals";

  return (
    <SavingsClient
      initialTab={initialTab}
      goals={goals}
      assets={assets}
      mainBalance={workspace.family.main_balance}
      currentYear={period.year}
      currentMonth={period.month}
      todayIso={period.today}
    />
  );
}
