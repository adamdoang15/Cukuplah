import { createClient } from "@/lib/supabase/server";
import type { FamilyRow, ProfileRow } from "@/types/database.types";

export interface FamilyMemberInfo {
  userId: string;
  fullName: string;
  avatarUrl: string | null;
  initial: string;
  color: string;
}

export interface WorkspaceContext {
  user: { id: string; email: string };
  profile: ProfileRow;
  family: FamilyRow;
  isHead: boolean;
  members: FamilyMemberInfo[];
}

const MEMBER_COLORS = ["#1C4D8D", "#0F766E", "#7C3AED", "#D97706", "#E11D48"];

export async function getCurrentWorkspace(): Promise<WorkspaceContext | null> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return null;

  const [{ data: profile, error: profileErr }, { data: membership, error: memberErr }] =
    await Promise.all([
      supabase.from("profiles").select("*").eq("id", user.id).maybeSingle(),
      supabase
        .from("family_members")
        .select("family_id")
        .eq("user_id", user.id)
        .limit(1)
        .maybeSingle(),
    ]);

  if (memberErr) {
    throw new Error(`Gagal memeriksa keanggotaan keluarga: ${memberErr.message}`);
  }
  if (profileErr) {
    throw new Error(`Gagal memuat profil: ${profileErr.message}`);
  }

  if (!membership?.family_id) return null;

  const [{ data: family, error: familyErr }, { data: memberRows, error: membersErr }] =
    await Promise.all([
      supabase.from("families").select("*").eq("id", membership.family_id).single(),
      supabase
        .from("family_members")
        .select("user_id, profiles(id, full_name, avatar_url)")
        .eq("family_id", membership.family_id)
        .order("joined_at", { ascending: true }),
    ]);

  if (familyErr) {
    throw new Error(`Gagal memuat workspace keluarga: ${familyErr.message}`);
  }
  if (membersErr) {
    throw new Error(`Gagal memuat daftar anggota keluarga: ${membersErr.message}`);
  }

  if (!family) return null;

  const members: FamilyMemberInfo[] = (memberRows ?? []).map((row, idx) => {
    const p = Array.isArray(row.profiles) ? row.profiles[0] : row.profiles;
    const fullName = p?.full_name || "Anggota";
    return {
      userId: row.user_id,
      fullName,
      avatarUrl: p?.avatar_url ?? null,
      initial: fullName.charAt(0).toUpperCase(),
      color: MEMBER_COLORS[idx % MEMBER_COLORS.length],
    };
  });

  return {
    user: { id: user.id, email: user.email ?? "" },
    profile: profile ?? {
      id: user.id,
      full_name: user.email?.split("@")[0] ?? "Anggota",
      avatar_url: null,
      created_at: new Date().toISOString(),
    },
    family,
    isHead: family.created_by === user.id,
    members,
  };
}
