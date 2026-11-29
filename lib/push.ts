import { after } from "next/server";
import { sendNotification, setVapidDetails } from "web-push";
import { createAdminClient } from "@/lib/supabase/admin";

interface NotifyFamilyParams {
  familyId: string;
  actorUserId: string;
  title: string;
  body: string;
  url?: string;
}

let vapidReady = false;

function ensureVapid(): boolean {
  const publicKey = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY;
  const privateKey = process.env.VAPID_PRIVATE_KEY;
  if (!publicKey || !privateKey) return false;
  if (!vapidReady) {
    setVapidDetails(
      process.env.VAPID_SUBJECT || "mailto:admin@cukuplah.app",
      publicKey,
      privateKey,
    );
    vapidReady = true;
  }
  return true;
}

async function sendToFamily({ familyId, actorUserId, title, body, url = "/transactions" }: NotifyFamilyParams) {
  if (!ensureVapid()) return;

  const admin = createAdminClient();
  const [{ data: memberRows }, { data: subs }] = await Promise.all([
    admin.from("family_members").select("user_id").eq("family_id", familyId),
    admin
      .from("push_subscriptions")
      .select("endpoint, p256dh, auth, user_id")
      .eq("family_id", familyId)
      .neq("user_id", actorUserId),
  ]);

  if (!subs?.length || !memberRows?.length) return;

  // Verifikasi ganda: hanya kirim ke user_id yang benar-benar anggota aktif keluarga ini
  const validMembers = new Set(memberRows.map((m) => m.user_id));
  const targets = subs.filter((s) => s.user_id !== actorUserId && validMembers.has(s.user_id));
  if (targets.length === 0) return;

  const payload = JSON.stringify({ title, body, url });
  const expiredEndpoints: string[] = [];

  await Promise.allSettled(
    targets.map(async (sub) => {
      try {
        await sendNotification(
          { endpoint: sub.endpoint, keys: { p256dh: sub.p256dh, auth: sub.auth } },
          payload,
        );
      } catch (err) {
        const status = (err as { statusCode?: number })?.statusCode;
        if (status === 404 || status === 410) {
          expiredEndpoints.push(sub.endpoint);
        }
      }
    }),
  );

  if (expiredEndpoints.length > 0) {
    await admin.from("push_subscriptions").delete().in("endpoint", expiredEndpoints);
  }
}

export function notifyFamilyMembers(params: NotifyFamilyParams): void {
  if (!process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY || !process.env.VAPID_PRIVATE_KEY) return;
  const task = () => sendToFamily(params).catch(() => {});
  try {
    after(task);
  } catch {
    void task();
  }
}
