import { redirect } from "next/navigation";
import { getCurrentWorkspace } from "@/features/family/queries";
import { getCurrentPeriodWIB } from "@/lib/formatters";
import { AppShell } from "@/components/layout/AppShell";

export default async function DashboardLayout({ children }: LayoutProps<"/">) {
  const workspace = await getCurrentWorkspace();
  if (!workspace) {
    redirect("/onboarding");
  }

  const period = getCurrentPeriodWIB();
  const currentMember = workspace.members.find((m) => m.userId === workspace.user.id);

  return (
    <AppShell
      familyName={workspace.family.name}
      periodLabel={period.label}
      userName={workspace.profile.full_name}
      userInitial={currentMember?.initial ?? workspace.profile.full_name.charAt(0).toUpperCase()}
      userColor={currentMember?.color ?? "#1C4D8D"}
      isHead={workspace.isHead}
    >
      {children}
    </AppShell>
  );
}
