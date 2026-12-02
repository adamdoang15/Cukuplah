import { after } from "next/server";

import { logWarn } from "@/lib/logger";

const REDIS_URL = process.env.UPSTASH_REDIS_REST_URL;
const REDIS_TOKEN = process.env.UPSTASH_REDIS_REST_TOKEN;
const KEY_PREFIX = "cukuplah:";

const withPrefix = (key: string) => (key.startsWith(KEY_PREFIX) ? key : `${KEY_PREFIX}${key}`);

function isConfigured(): boolean {
  return Boolean(REDIS_URL && REDIS_TOKEN);
}

async function pipeline(commands: unknown[][]): Promise<Array<{ result: unknown }> | null> {
  if (!isConfigured()) return null;
  try {
    const res = await fetch(`${REDIS_URL}/pipeline`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${REDIS_TOKEN}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(commands),
      cache: "no-store",
      signal: AbortSignal.timeout(1200),
    });
    if (!res.ok) {
      logWarn("redis.http_error", { status: res.status });
      return null;
    }
    return (await res.json()) as Array<{ result: unknown }>;
  } catch (err) {
    logWarn("redis.fetch_error", {
      message: err instanceof Error ? err.message : "unknown",
    });
    return null;
  }
}

export async function redisGet<T>(key: string): Promise<T | null> {
  const res = await pipeline([["GET", withPrefix(key)]]);
  const raw = res?.[0]?.result;
  if (typeof raw !== "string") return null;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return null;
  }
}

export function redisSet(key: string, value: unknown, ttlSec: number): void {
  if (!isConfigured()) return;
  const task = () => pipeline([["SET", withPrefix(key), JSON.stringify(value), "EX", ttlSec]]);
  try {
    after(task);
  } catch {
    void task();
  }
}

export async function redisDel(...keys: string[]): Promise<void> {
  if (keys.length === 0) return;
  await pipeline([["DEL", ...keys.map(withPrefix)]]);
}

export async function rateLimit(key: string, limit: number, windowSec: number): Promise<boolean> {
  const res = await pipeline([
    ["INCR", withPrefix(key)],
    ["EXPIRE", withPrefix(key), windowSec, "NX"],
  ]);
  if (!res) return true;
  const count = Number(res[0]?.result ?? 0);
  return count <= limit;
}

export async function acquireLock(key: string, ttlSec: number): Promise<boolean> {
  const res = await pipeline([["SET", withPrefix(key), "1", "NX", "EX", ttlSec]]);
  if (!res) return true;
  return res[0]?.result === "OK";
}

const ANALYTICS_PERIODS = ["this_month", "last_month", "3m", "6m", "year"] as const;

export async function invalidateAnalyticsCache(familyId: string): Promise<void> {
  await redisDel(...ANALYTICS_PERIODS.map((p) => `analytics:${familyId}:${p}`));
}

export async function invalidateDashboardCache(familyId: string): Promise<void> {
  await redisDel(`dashboard:${familyId}`);
}

export async function invalidateFamilyWorkspaceCache(familyId: string): Promise<void> {
  await redisDel(`family_shared:${familyId}`);
}

export async function invalidateCategoriesCache(familyId: string): Promise<void> {
  await redisDel(`categories:${familyId}`, `dashboard:${familyId}`);
}

export async function invalidateFamilyDataCaches(familyId: string): Promise<void> {
  await redisDel(
    `family_shared:${familyId}`,
    `dashboard:${familyId}`,
    ...ANALYTICS_PERIODS.map((p) => `analytics:${familyId}:${p}`),
  );
}
