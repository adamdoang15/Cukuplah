import { timingSafeEqual } from "node:crypto";
import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { advanceDate } from "@/lib/calculations";
import { getTodayWIB } from "@/lib/formatters";
import { logError, logInfo, logWarn } from "@/lib/logger";
import { acquireLock, invalidateFamilyDataCaches, redisDel } from "@/lib/redis";

function isValidCronAuth(authHeader: string | null, secret: string | undefined): boolean {
  if (!authHeader || !secret) return false;
  const a = Buffer.from(authHeader);
  const b = Buffer.from(`Bearer ${secret}`);
  return a.length === b.length && timingSafeEqual(a, b);
}

async function handleCron(request: Request) {
  if (!isValidCronAuth(request.headers.get("authorization"), process.env.CRON_SECRET)) {
    logWarn("cron.unauthorized");
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const locked = await acquireLock("lock:cron:recurring", 60);
  if (!locked) {
    logInfo("cron.skipped_locked");
    return NextResponse.json({ ok: true, skipped: true, reason: "locked" });
  }

  try {
    const todayIso = getTodayWIB();
    const admin = createAdminClient();

    const { data: dueItems, error } = await admin
      .from("recurring_transactions")
      .select("*")
      .eq("is_active", true)
      .eq("execution_mode", "AUTO")
      .lte("next_run_date", todayIso);

    if (error) {
      logError("cron.query_failed", { message: error.message });
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    let processed = 0;
    const touchedFamilies = new Set<string>();
    for (const item of dueItems ?? []) {
      if (item.last_run_date === todayIso) continue;

      const { error: rpcErr } = await admin.rpc("create_ledger_transaction", {
        p_family_id: item.family_id,
        p_type: item.type,
        p_amount: item.amount,
        p_category_id: item.category_id,
        p_savings_goal_id: item.savings_goal_id,
        p_transaction_date: item.next_run_date,
        p_note: `${item.title} (Otomatis)`,
        p_recurring_id: item.id,
        p_actor_id: item.created_by,
      });

      // 23505 = unique index (recurring_id, transaction_date), artinya sudah pernah dicatat
      if (rpcErr && rpcErr.code !== "23505") {
        logError("cron.item_failed", { recurringId: item.id, message: rpcErr.message });
        continue;
      }
      if (!rpcErr) {
        processed += 1;
        touchedFamilies.add(item.family_id);
      }

      const nextDate = advanceDate(item.next_run_date, item.frequency);
      await admin
        .from("recurring_transactions")
        .update({ next_run_date: nextDate, last_run_date: todayIso })
        .eq("id", item.id);
    }

    await Promise.all(Array.from(touchedFamilies).map((fid) => invalidateFamilyDataCaches(fid)));
    logInfo("cron.completed", { processed, date: todayIso });

    return NextResponse.json({ ok: true, processed, date: todayIso });
  } finally {
    await redisDel("lock:cron:recurring");
  }
}

export async function POST(request: Request) {
  return handleCron(request);
}

export async function GET(request: Request) {
  return handleCron(request);
}
