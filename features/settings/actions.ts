"use server";

import { z } from "zod";
import { revalidatePath } from "next/cache";
import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";
import { getCurrentWorkspace } from "@/features/family/queries";
import { logError, logInfo, logWarn } from "@/lib/logger";
import { invalidateCategoriesCache, invalidateFamilyWorkspaceCache, rateLimit } from "@/lib/redis";
import { createCategorySchema, createMemberSchema, updateCategorySchema } from "./schemas";

export interface SettingsActionResult {
  error?: string;
  success?: string;
}

export async function createFamilyMemberAction(
  _: SettingsActionResult,
  formData: FormData,
): Promise<SettingsActionResult> {
  const parsed = createMemberSchema.safeParse({
    fullName: formData.get("fullName"),
    email: formData.get("email"),
    password: formData.get("password"),
  });
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "Input tidak valid" };

  const workspace = await getCurrentWorkspace();
  if (!workspace) return { error: "Sesi berakhir." };
  if (!workspace.isHead) {
    return { error: "Hanya Kepala Keluarga yang dapat menambahkan akun anggota." };
  }

  const allowed = await rateLimit(`rl:addmember:${workspace.user.id}`, 10, 3600);
  if (!allowed) {
    logWarn("family.add_member_rate_limited", { userId: workspace.user.id });
    return { error: "Batas penambahan anggota tercapai. Coba lagi nanti." };
  }

  const admin = createAdminClient();
  const { data: created, error: createErr } = await admin.auth.admin.createUser({
    email: parsed.data.email,
    password: parsed.data.password,
    email_confirm: true,
    user_metadata: { full_name: parsed.data.fullName },
  });

  if (createErr || !created.user) {
    logError("family.add_member_failed", {
      familyId: workspace.family.id,
      message: createErr?.message ?? "createUser failed",
    });
    return { error: createErr?.message ?? "Gagal membuat akun pengguna." };
  }

  const { error: memberErr } = await admin.from("family_members").insert({
    family_id: workspace.family.id,
    user_id: created.user.id,
  });

  if (memberErr) {
    await admin.auth.admin.deleteUser(created.user.id);
    logError("family.add_member_link_failed", {
      familyId: workspace.family.id,
      message: memberErr.message,
    });
    return { error: memberErr.message };
  }

  logInfo("family.member_added", { familyId: workspace.family.id, newUserId: created.user.id });
  await invalidateFamilyWorkspaceCache(workspace.family.id);
  revalidatePath("/settings");
  return { success: `Akun "${parsed.data.fullName}" berhasil ditambahkan.` };
}

export async function createCategoryAction(
  _: SettingsActionResult,
  formData: FormData,
): Promise<SettingsActionResult> {
  const parsed = createCategorySchema.safeParse({
    name: formData.get("name"),
    type: formData.get("type"),
    icon: formData.get("icon") || "tag",
    color: formData.get("color") || "#1C4D8D",
  });
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "Input tidak valid" };

  const workspace = await getCurrentWorkspace();
  if (!workspace) return { error: "Sesi berakhir." };

  const supabase = await createClient();
  const { error } = await supabase.from("categories").insert({
    family_id: workspace.family.id,
    name: parsed.data.name,
    type: parsed.data.type,
    icon: parsed.data.icon,
    color: parsed.data.color,
  });

  if (error) return { error: error.message };
  await invalidateCategoriesCache(workspace.family.id);
  revalidatePath("/", "layout");
  return { success: `Kategori "${parsed.data.name}" ditambahkan.` };
}

export async function updateCategoryAction(
  _: SettingsActionResult,
  formData: FormData,
): Promise<SettingsActionResult> {
  const parsed = updateCategorySchema.safeParse({
    id: formData.get("id"),
    name: formData.get("name"),
    icon: formData.get("icon") || "tag",
    color: formData.get("color") || "#1C4D8D",
  });
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "Input tidak valid" };

  const workspace = await getCurrentWorkspace();
  if (!workspace) return { error: "Sesi berakhir." };

  const supabase = await createClient();
  const { error } = await supabase
    .from("categories")
    .update({
      name: parsed.data.name,
      icon: parsed.data.icon,
      color: parsed.data.color,
    })
    .eq("id", parsed.data.id)
    .eq("family_id", workspace.family.id);

  if (error) return { error: error.message };
  await invalidateCategoriesCache(workspace.family.id);
  revalidatePath("/", "layout");
  return { success: `Kategori "${parsed.data.name}" diperbarui.` };
}

export async function toggleArchiveCategoryAction(
  categoryId: string,
  nextArchived: boolean,
): Promise<SettingsActionResult> {
  if (!z.string().uuid().safeParse(categoryId).success) {
    return { error: "ID kategori tidak valid." };
  }

  const workspace = await getCurrentWorkspace();
  if (!workspace) return { error: "Sesi berakhir." };

  const supabase = await createClient();
  const { error } = await supabase
    .from("categories")
    .update({ is_archived: nextArchived })
    .eq("id", categoryId)
    .eq("family_id", workspace.family.id);

  if (error) return { error: error.message };
  await invalidateCategoriesCache(workspace.family.id);
  revalidatePath("/", "layout");
  return { success: nextArchived ? "Kategori diarsipkan." : "Kategori diaktifkan kembali." };
}
