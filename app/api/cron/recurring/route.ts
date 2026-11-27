import { timingSafeEqual } from "node:crypto";
import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { advanceDate } from "@/lib/calculations";
import { getTodayWIB } from "@/lib/formatters";

function isValidCronAuth(authHeader: string | null, secret: string | undefined): boolean {
  if (!authHeader || !secret) return false;
  const a = Buffer.from(authHeader);
  const b = Buffer.from(`Bearer ${secret}`);
  return a.length === b.length && timingSafeEqual(a, b);
}

async function handleCron(request: Request) {
  if (!isValidCronAuth(request.headers.get("authorization"), process.env.CRON_SECRET)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const todayIso = getTodayWIB();
  const admin = createAdminClient();

  const { data: dueItems, error } = await admin
    .from("recurring_transactions")
    .select("*")
    .eq("is_active", true)
    .eq("execution_mode", "AUTO")
    .lte("next_run_date", todayIso);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  let processed = 0;
  for (const item of dueItems ?? []) {
    if (item.last_run_date === todayIso) continue;

    const { data: existing } = await admin
      .from("transactions")
      .select("id")
      .eq("recurring_id", item.id)
      .eq("transaction_date", item.next_run_date)
      .limit(1)
      .maybeSingle();

    if (!existing) {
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
      if (rpcErr) continue;
      processed += 1;
    }

    const nextDate = advanceDate(item.next_run_date, item.frequency);
    await admin
      .from("recurring_transactions")
      .update({ next_run_date: nextDate, last_run_date: todayIso })
      .eq("id", item.id);
  }

  return NextResponse.json({ ok: true, processed, date: todayIso });
}

export async function POST(request: Request) {
  return handleCron(request);
}

export async function GET(request: Request) {
  return handleCron(request);
}
