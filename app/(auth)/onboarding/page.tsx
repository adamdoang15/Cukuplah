import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getCurrentWorkspace } from "@/features/family/queries";
import { OnboardingCards } from "@/features/family/components/OnboardingCards";

export default async function OnboardingPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/login");

  const workspace = await getCurrentWorkspace();
  if (workspace) redirect("/");

  return (
    <main className="min-h-[100dvh] flex items-center justify-center p-4">
      <OnboardingCards />
    </main>
  );
}
