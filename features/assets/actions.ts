"use server";

import { z } from "zod";
import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { getCurrentWorkspace } from "@/features/family/queries";
import { logError } from "@/lib/logger";
import { assetSchema } from "./schemas";

export interface AssetActionResult {
  error?: string;
  success?: string;
}

export async function createAssetAction(
  _: AssetActionResult,
  formData: FormData,
): Promise<AssetActionResult> {
  const parsed = assetSchema.safeParse({
    name: formData.get("name"),
    category: formData.get("category"),
    purchasePrice: formData.get("purchasePrice"),
    purchaseDate: formData.get("purchaseDate"),
    annualDepreciationPct: formData.get("annualDepreciationPct"),
    marketValue: formData.get("marketValue"),
    note: formData.get("note"),
  });
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "Input tidak valid" };

  const workspace = await getCurrentWorkspace();
  if (!workspace) return { error: "Sesi berakhir." };

  const supabase = await createClient();
  const { error } = await supabase.from("family_assets").insert({
    family_id: workspace.family.id,
    name: parsed.data.name,
    category: parsed.data.category,
    purchase_price: parsed.data.purchasePrice,
    purchase_date: parsed.data.purchaseDate,
    annual_depreciation_pct: parsed.data.annualDepreciationPct,
    market_value: parsed.data.marketValue,
    note: parsed.data.note || null,
    created_by: workspace.user.id,
  });

  if (error) {
    logError("assets.create_failed", { familyId: workspace.family.id, message: error.message });
    return { error: error.message };
  }

  revalidatePath("/savings");
  return { success: `Aset "${parsed.data.name}" berhasil ditambahkan.` };
}

export async function updateAssetAction(
  _: AssetActionResult,
  formData: FormData,
): Promise<AssetActionResult> {
  const parsed = assetSchema.safeParse({
    id: formData.get("id"),
    name: formData.get("name"),
    category: formData.get("category"),
    purchasePrice: formData.get("purchasePrice"),
    purchaseDate: formData.get("purchaseDate"),
    annualDepreciationPct: formData.get("annualDepreciationPct"),
    marketValue: formData.get("marketValue"),
    note: formData.get("note"),
  });
  if (!parsed.success || !parsed.data.id) {
    return { error: parsed.error?.issues[0]?.message ?? "Data aset tidak valid" };
  }

  const workspace = await getCurrentWorkspace();
  if (!workspace) return { error: "Sesi berakhir." };

  const supabase = await createClient();
  const { error } = await supabase
    .from("family_assets")
    .update({
      name: parsed.data.name,
      category: parsed.data.category,
      purchase_price: parsed.data.purchasePrice,
      purchase_date: parsed.data.purchaseDate,
      annual_depreciation_pct: parsed.data.annualDepreciationPct,
      market_value: parsed.data.marketValue,
      note: parsed.data.note || null,
      updated_at: new Date().toISOString(),
    })
    .eq("id", parsed.data.id)
    .eq("family_id", workspace.family.id);

  if (error) {
    logError("assets.update_failed", { familyId: workspace.family.id, message: error.message });
    return { error: error.message };
  }

  revalidatePath("/savings");
  return { success: `Aset "${parsed.data.name}" diperbarui.` };
}

export async function deleteAssetAction(assetId: string): Promise<AssetActionResult> {
  if (!z.string().uuid().safeParse(assetId).success) {
    return { error: "ID aset tidak valid." };
  }

  const workspace = await getCurrentWorkspace();
  if (!workspace) return { error: "Sesi berakhir." };

  const supabase = await createClient();
  const { error } = await supabase
    .from("family_assets")
    .delete()
    .eq("id", assetId)
    .eq("family_id", workspace.family.id);

  if (error) {
    logError("assets.delete_failed", { familyId: workspace.family.id, message: error.message });
    return { error: error.message };
  }

  revalidatePath("/savings");
  return { success: "Aset berhasil dihapus." };
}
