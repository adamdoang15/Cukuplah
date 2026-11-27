import { redirect } from "next/navigation";
import { getCurrentWorkspace } from "@/features/family/queries";
import { getSavingsGoals } from "@/features/savings/queries";
import { SavingsClient } from "@/features/savings/components/SavingsClient";
import { getCurrentPeriodWIB } from "@/lib/formatters";

export default async function SavingsPage() {
  const workspace = await getCurrentWorkspace();
  if (!workspace) redirect("/onboarding");

  const period = getCurrentPeriodWIB();
  const goals = await getSavingsGoals(workspace.family.id);

  return (
    <SavingsClient
      goals={goals}
      mainBalance={workspace.family.main_balance}
      currentYear={period.year}
      currentMonth={period.month}
      todayIso={period.today}
    />
  );
}
