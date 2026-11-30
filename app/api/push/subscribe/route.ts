import { NextResponse } from "next/server";
import { z } from "zod";
import { getCurrentWorkspace } from "@/features/family/queries";
import { logError, logWarn } from "@/lib/logger";
import { rateLimit } from "@/lib/redis";
import { createAdminClient } from "@/lib/supabase/admin";

const httpsEndpoint = z
  .string()
  .url()
  .refine((u) => u.startsWith("https://"), "Endpoint push wajib HTTPS");

const subscribeSchema = z.object({
  endpoint: httpsEndpoint,
  keys: z.object({
    p256dh: z.string().min(1),
    auth: z.string().min(1),
  }),
});

const unsubscribeSchema = z.object({
  endpoint: httpsEndpoint,
});

export async function POST(request: Request) {
  const workspace = await getCurrentWorkspace();
  if (!workspace) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const allowed = await rateLimit(`rl:push:${workspace.user.id}`, 20, 60);
  if (!allowed) {
    logWarn("push.rate_limited", { userId: workspace.user.id });
    return NextResponse.json({ error: "Terlalu banyak permintaan." }, { status: 429 });
  }

  const body = await request.json().catch(() => null);
  const parsed = subscribeSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Payload subscription tidak valid" }, { status: 400 });
  }

  // family_id dan user_id selalu diambil dari sesi server (mengabaikan input client)
  const admin = createAdminClient();
  const { error } = await admin.from("push_subscriptions").upsert(
    {
      family_id: workspace.family.id,
      user_id: workspace.user.id,
      endpoint: parsed.data.endpoint,
      p256dh: parsed.data.keys.p256dh,
      auth: parsed.data.keys.auth,
      updated_at: new Date().toISOString(),
    },
    { onConflict: "endpoint" },
  );

  if (error) {
    logError("push.subscribe_failed", { userId: workspace.user.id, message: error.message });
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ ok: true });
}

export async function DELETE(request: Request) {
  const workspace = await getCurrentWorkspace();
  if (!workspace) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const allowed = await rateLimit(`rl:push:${workspace.user.id}`, 20, 60);
  if (!allowed) {
    logWarn("push.rate_limited", { userId: workspace.user.id });
    return NextResponse.json({ error: "Terlalu banyak permintaan." }, { status: 429 });
  }

  const body = await request.json().catch(() => null);
  const parsed = unsubscribeSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Endpoint tidak valid" }, { status: 400 });
  }

  const admin = createAdminClient();
  await admin
    .from("push_subscriptions")
    .delete()
    .eq("endpoint", parsed.data.endpoint)
    .eq("user_id", workspace.user.id);

  return NextResponse.json({ ok: true });
}
