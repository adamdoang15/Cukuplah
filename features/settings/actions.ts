"use server";

import { z } from "zod";
import { revalidatePath } from "next/cache";
import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";
import { getCurrentWorkspace, invalidateLocalUserFamilyCache } from "@/features/family/queries";
import { logError, logInfo, logWarn } from "@/lib/logger";
import {
  invalidateAnalyticsCache,
  invalidateCategoriesCache,
  invalidateFamilyWorkspaceCache,
  rateLimit,
  redisDel,
} from "@/lib/redis";
import {
  createCategorySchema,
  createMemberSchema,
  resetMemberPasswordSchema,
  updateCategorySchema,
} from "./schemas";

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
  await Promise.all([
    invalidateCategoriesCache(workspace.family.id),
    invalidateAnalyticsCache(workspace.family.id),
  ]);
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

export async function resetMemberPasswordAction(
  _prev: SettingsActionResult,
  formData: FormData,
): Promise<SettingsActionResult> {
  const parsed = resetMemberPasswordSchema.safeParse({
    memberId: formData.get("memberId"),
    newPassword: formData.get("newPassword"),
  });
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Input tidak valid." };
  }

  const workspace = await getCurrentWorkspace();
  if (!workspace) return { error: "Sesi berakhir." };
  if (!workspace.isHead) return { error: "Hanya Kepala Keluarga yang dapat mereset sandi anggota." };
  if (parsed.data.memberId === workspace.user.id) {
    return { error: "Gunakan menu Ubah Password untuk akun Anda sendiri." };
  }

  const allowed = await rateLimit(`reset_member_pw:${workspace.user.id}`, 10, 600);
  if (!allowed) return { error: "Terlalu banyak percobaan. Coba beberapa menit lagi." };

  const admin = createAdminClient();
  const { data: targetMember } = await admin
    .from("family_members")
    .select("user_id")
    .eq("family_id", workspace.family.id)
    .eq("user_id", parsed.data.memberId)
    .maybeSingle();

  if (!targetMember) return { error: "Anggota tidak ditemukan di keluarga Anda." };

  const { error } = await admin.auth.admin.updateUserById(parsed.data.memberId, {
    password: parsed.data.newPassword,
  });
  if (error) {
    logWarn("family.member_password_reset_failed", {
      familyId: workspace.family.id,
      targetUserId: parsed.data.memberId,
      reason: error.message,
    });
    return { error: error.message };
  }

  logInfo("family.member_password_reset", {
    familyId: workspace.family.id,
    byUserId: workspace.user.id,
    targetUserId: parsed.data.memberId,
  });
  return { success: "Password anggota berhasil direset." };
}

export async function removeFamilyMemberAction(memberId: string): Promise<SettingsActionResult> {
  if (!z.string().uuid().safeParse(memberId).success) {
    return { error: "ID anggota tidak valid." };
  }

  const workspace = await getCurrentWorkspace();
  if (!workspace) return { error: "Sesi berakhir." };
  if (!workspace.isHead) return { error: "Hanya Kepala Keluarga yang dapat menghapus anggota." };
  if (memberId === workspace.user.id) {
    return { error: "Kepala Keluarga tidak dapat menghapus dirinya sendiri." };
  }

  const allowed = await rateLimit(`remove_member:${workspace.user.id}`, 10, 600);
  if (!allowed) return { error: "Terlalu banyak percobaan. Coba beberapa menit lagi." };

  const admin = createAdminClient();
  const { data: targetMember } = await admin
    .from("family_members")
    .select("user_id")
    .eq("family_id", workspace.family.id)
    .eq("user_id", memberId)
    .maybeSingle();

  if (!targetMember) return { error: "Anggota tidak ditemukan di keluarga Anda." };

  await admin
    .from("push_subscriptions")
    .delete()
    .eq("family_id", workspace.family.id)
    .eq("user_id", memberId);

  const { error: memberDeleteErr } = await admin
    .from("family_members")
    .delete()
    .eq("family_id", workspace.family.id)
    .eq("user_id", memberId);

  if (memberDeleteErr) {
    logError("family.member_remove_failed", {
      familyId: workspace.family.id,
      targetUserId: memberId,
      reason: memberDeleteErr.message,
    });
    return { error: memberDeleteErr.message };
  }

  const { error: deleteAuthErr } = await admin.auth.admin.deleteUser(memberId);
  if (deleteAuthErr) {
    await admin.auth.admin.updateUserById(memberId, { ban_duration: "876000h" });
    logInfo("family.member_removed_banned", {
      familyId: workspace.family.id,
      byUserId: workspace.user.id,
      targetUserId: memberId,
    });
  } else {
    logInfo("family.member_removed", {
      familyId: workspace.family.id,
      byUserId: workspace.user.id,
      targetUserId: memberId,
    });
  }

  invalidateLocalUserFamilyCache(memberId);
  await Promise.all([
    redisDel(`user_family:${memberId}`),
    invalidateFamilyWorkspaceCache(workspace.family.id),
  ]);
  revalidatePath("/", "layout");
  return { success: "Anggota berhasil dihapus dari keluarga." };
}
