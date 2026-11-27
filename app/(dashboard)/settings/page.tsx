import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getCurrentWorkspace } from "@/features/family/queries";
import { SettingsShell } from "@/features/settings/components/SettingsShell";

export default async function SettingsPage() {
  const workspace = await getCurrentWorkspace();
  if (!workspace) redirect("/onboarding");

  const supabase = await createClient();
  const { data: categories } = await supabase
    .from("categories")
    .select("*")
    .eq("family_id", workspace.family.id)
    .order("type", { ascending: true })
    .order("name", { ascending: true });

  const me = workspace.members.find((m) => m.userId === workspace.user.id);

  return (
    <SettingsShell
      fullName={workspace.profile.full_name}
      email={workspace.user.email}
      initial={me?.initial ?? workspace.profile.full_name.charAt(0).toUpperCase()}
      color={me?.color ?? "#1C4D8D"}
      isHead={workspace.isHead}
      familyName={workspace.family.name}
      members={workspace.members}
      currentUserId={workspace.user.id}
      headUserId={workspace.family.created_by}
      categories={categories ?? []}
    />
  );
}
