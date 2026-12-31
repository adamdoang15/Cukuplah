import { cache } from "react";
import { createClient } from "@/lib/supabase/server";
import { redisGet, redisSet } from "@/lib/redis";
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

const USER_FAMILY_TTL_MS = 5 * 60 * 1000;
const USER_FAMILY_MAX_ENTRIES = 1000;
const localUserFamily = new Map<string, { familyId: string; expiresAt: number }>();

function getLocalUserFamily(userId: string): string | null {
  const entry = localUserFamily.get(userId);
  if (!entry) return null;
  if (entry.expiresAt <= Date.now()) {
    localUserFamily.delete(userId);
    return null;
  }
  return entry.familyId;
}

function setLocalUserFamily(userId: string, familyId: string): void {
  if (localUserFamily.size >= USER_FAMILY_MAX_ENTRIES) {
    const oldestKey = localUserFamily.keys().next().value;
    if (oldestKey !== undefined) localUserFamily.delete(oldestKey);
  }
  localUserFamily.set(userId, { familyId, expiresAt: Date.now() + USER_FAMILY_TTL_MS });
}

export function invalidateLocalUserFamilyCache(userId: string): void {
  localUserFamily.delete(userId);
}

interface CachedSharedFamily {
  family: FamilyRow;
  members: Array<FamilyMemberInfo & { createdAt: string }>;
}

export const getCurrentWorkspace = cache(async (): Promise<WorkspaceContext | null> => {
  const supabase = await createClient();
  const { data: claimsData } = await supabase.auth.getClaims();
  const userId = claimsData?.claims?.sub;
  if (!userId) return null;

  const email = typeof claimsData.claims?.email === "string" ? claimsData.claims.email : "";

  let familyId = getLocalUserFamily(userId);
  if (!familyId) {
    familyId = await redisGet<string>(`user_family:${userId}`);
    if (familyId) setLocalUserFamily(userId, familyId);
  }
  if (!familyId) {
    const { data: membership, error: memberErr } = await supabase
      .from("family_members")
      .select("family_id")
      .eq("user_id", userId)
      .limit(1)
      .maybeSingle();

    if (memberErr) {
      throw new Error(`Gagal memeriksa keanggotaan keluarga: ${memberErr.message}`);
    }
    if (!membership?.family_id) return null;

    const resolvedFamilyId = membership.family_id;
    familyId = resolvedFamilyId;
    setLocalUserFamily(userId, resolvedFamilyId);
    redisSet(`user_family:${userId}`, resolvedFamilyId, 3600);
  }

  let shared = await redisGet<CachedSharedFamily>(`family_shared:${familyId}`);
  if (!shared) {
    const [{ data: family, error: familyErr }, { data: memberRows, error: membersErr }] =
      await Promise.all([
        supabase.from("families").select("*").eq("id", familyId).single(),
        supabase
          .from("family_members")
          .select("user_id, profiles(id, full_name, avatar_url, created_at)")
          .eq("family_id", familyId)
          .order("joined_at", { ascending: true }),
      ]);

    if (familyErr) {
      throw new Error(`Gagal memuat workspace keluarga: ${familyErr.message}`);
    }
    if (membersErr) {
      throw new Error(`Gagal memuat daftar anggota keluarga: ${membersErr.message}`);
    }
    if (!family) return null;

    const members = (memberRows ?? []).map((row, idx) => {
      const p = Array.isArray(row.profiles) ? row.profiles[0] : row.profiles;
      const fullName = p?.full_name || "Anggota";
      return {
        userId: row.user_id,
        fullName,
        avatarUrl: p?.avatar_url ?? null,
        createdAt: p?.created_at ?? new Date().toISOString(),
        initial: fullName.charAt(0).toUpperCase(),
        color: MEMBER_COLORS[idx % MEMBER_COLORS.length],
      };
    });

    shared = { family, members };
    redisSet(`family_shared:${familyId}`, shared, 300);
  }

  const me = shared.members.find((m) => m.userId === userId);
  const profile: ProfileRow = me
    ? {
        id: userId,
        full_name: me.fullName,
        avatar_url: me.avatarUrl,
        created_at: me.createdAt,
      }
    : {
        id: userId,
        full_name: email.split("@")[0] || "Anggota",
        avatar_url: null,
        created_at: new Date().toISOString(),
      };

  return {
    user: { id: userId, email },
    profile,
    family: shared.family,
    isHead: shared.family.created_by === userId,
    members: shared.members.map(({ userId: mId, fullName, avatarUrl, initial, color }) => ({
      userId: mId,
      fullName,
      avatarUrl,
      initial,
      color,
    })),
  };
});
