import { createClient } from "@/lib/supabase/server";
import type { FamilyAssetRow } from "@/types/database.types";

export async function getFamilyAssets(familyId: string): Promise<FamilyAssetRow[]> {
  const supabase = await createClient();
  const { data } = await supabase
    .from("family_assets")
    .select("*")
    .eq("family_id", familyId)
    .order("created_at", { ascending: false });

  return (data ?? []).map((row) => ({
    ...row,
    annual_depreciation_pct: Number(row.annual_depreciation_pct ?? 0),
  }));
}
