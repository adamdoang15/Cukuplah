"use server";

import { revalidatePath } from "next/cache";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { logWarn } from "@/lib/logger";
import { rateLimit } from "@/lib/redis";
import { createFamilySchema, loginSchema } from "./schemas";

export interface ActionState {
  error?: string;
  success?: string;
}

export async function loginAction(_: ActionState, formData: FormData): Promise<ActionState> {
  const parsed = loginSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
  });
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "Input tidak valid" };

  const ip = (await headers()).get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
  const allowed = await rateLimit(`rl:login:${ip}:${parsed.data.email.toLowerCase()}`, 8, 900);
  if (!allowed) {
    logWarn("auth.login_rate_limited", { ip });
    return { error: "Terlalu banyak percobaan login. Silakan coba lagi dalam beberapa menit." };
  }

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword(parsed.data);
  if (error) {
    logWarn("auth.login_failed", { ip });
    return { error: "Email atau password salah." };
  }

  redirect("/");
}

export async function logoutAction() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/login");
}

export async function createFamilyAction(_: ActionState, formData: FormData): Promise<ActionState> {
  const parsed = createFamilySchema.safeParse({
    familyName: formData.get("familyName"),
  });
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "Input tidak valid" };

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: "Sesi berakhir, silakan login ulang." };

  const { error } = await supabase.rpc("create_family_with_defaults", {
    p_family_name: parsed.data.familyName,
  });
  if (error) return { error: error.message };

  revalidatePath("/", "layout");
  redirect("/");
}
