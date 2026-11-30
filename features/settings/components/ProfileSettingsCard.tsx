"use client";

import { useActionState, useEffect, useState } from "react";
import { Bell, BellOff } from "lucide-react";
import { ToastBanner } from "@/components/ui/ToastBanner";
import { updateProfileAction } from "../accountActions";
import type { SettingsActionResult } from "../actions";

const VAPID_PUBLIC_KEY = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY ?? "";

function urlBase64ToUint8Array(base64: string) {
  const padding = "=".repeat((4 - (base64.length % 4)) % 4);
  const raw = atob((base64 + padding).replace(/-/g, "+").replace(/_/g, "/"));
  return Uint8Array.from(raw, (c) => c.charCodeAt(0));
}

interface ProfileSettingsCardProps {
  fullName: string;
  email: string;
  initial: string;
  color: string;
  isHead: boolean;
}

const initialResult: SettingsActionResult = {};

export function ProfileSettingsCard({
  fullName,
  email,
  initial,
  color,
  isHead,
}: ProfileSettingsCardProps) {
  const [toast, setToast] = useState<string | null>(null);
  const [pushSupported, setPushSupported] = useState(false);
  const [pushEnabled, setPushEnabled] = useState(false);
  const [pushBusy, setPushBusy] = useState(false);
  const [pushErr, setPushErr] = useState<string | null>(null);

  useEffect(() => {
    if (
      !VAPID_PUBLIC_KEY ||
      typeof window === "undefined" ||
      !("serviceWorker" in navigator) ||
      !("PushManager" in window)
    ) {
      return;
    }
    navigator.serviceWorker
      .getRegistration("/sw.js")
      .then((reg) => reg?.pushManager.getSubscription())
      .then((sub) => {
        setPushSupported(true);
        setPushEnabled(Boolean(sub));
      })
      .catch(() => {});
  }, []);

  async function togglePush() {
    setPushErr(null);
    setPushBusy(true);
    try {
      const reg = await navigator.serviceWorker.register("/sw.js");
      await navigator.serviceWorker.ready;
      const existing = await reg.pushManager.getSubscription();

      if (existing) {
        await fetch("/api/push/subscribe", {
          method: "DELETE",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ endpoint: existing.endpoint }),
        });
        await existing.unsubscribe();
        setPushEnabled(false);
        setToast("Notifikasi perangkat ini dimatikan.");
        setTimeout(() => setToast(null), 3000);
        return;
      }

      const permission = await Notification.requestPermission();
      if (permission !== "granted") {
        setPushErr("Izin notifikasi ditolak di browser/HP Anda.");
        return;
      }

      const sub = await reg.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: urlBase64ToUint8Array(VAPID_PUBLIC_KEY),
      });

      const res = await fetch("/api/push/subscribe", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(sub.toJSON()),
      });
      if (!res.ok) {
        setPushErr("Gagal mendaftarkan notifikasi.");
        return;
      }

      setPushEnabled(true);
      setToast("Notifikasi keluarga aktif di perangkat ini.");
      setTimeout(() => setToast(null), 3000);
    } catch (err) {
      const detail = err instanceof Error && err.message ? err.message : "";
      setPushErr(
        detail
          ? `Gagal mengaktifkan notifikasi: ${detail}`
          : "Browser tidak mendukung push notifikasi.",
      );
    } finally {
      setPushBusy(false);
    }
  }

  const [state, formAction, pending] = useActionState(
    async (prev: SettingsActionResult, formData: FormData) => {
      const res = await updateProfileAction(prev, formData);
      if (res.success) {
        setToast(res.success);
        setTimeout(() => setToast(null), 3000);
      }
      return res;
    },
    initialResult,
  );

  return (
    <section className="bg-white rounded-2xl border border-slate-200/80 p-4 md:p-5 shadow-sm space-y-4">
      {toast && <ToastBanner message={toast} variant="success" />}

      <div className="flex items-center gap-3 pb-3 border-b border-slate-100">
        <span
          className="w-12 h-12 rounded-full text-white text-base font-bold flex items-center justify-center shrink-0"
          style={{ backgroundColor: color }}
        >
          {initial}
        </span>
        <div className="min-w-0">
          <h2 className="text-sm font-bold text-slate-900 truncate">{fullName}</h2>
          <p className="text-xs text-slate-500">
            {isHead ? "Kepala Keluarga" : "Anggota Keluarga"}
          </p>
        </div>
      </div>

      {state.error && (
        <div className="rounded-xl bg-rose-50 border border-rose-200 px-3 py-2 text-xs text-rose-700">
          {state.error}
        </div>
      )}

      <form action={formAction} className="space-y-3.5">
        <div>
          <label htmlFor="prof-name" className="text-xs font-bold text-slate-700">
            Nama Lengkap / Panggilan
          </label>
          <input
            id="prof-name"
            name="fullName"
            type="text"
            required
            defaultValue={fullName}
            className="w-full min-h-[44px] mt-1 px-3 rounded-xl bg-slate-50 border border-slate-200 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#4988C4]/40 focus:border-[#1C4D8D]"
          />
        </div>

        <div>
          <label htmlFor="prof-email" className="text-xs font-bold text-slate-700">
            Email Akun
          </label>
          <input
            id="prof-email"
            type="email"
            value={email}
            disabled
            className="w-full min-h-[44px] mt-1 px-3 rounded-xl bg-slate-100 border border-slate-200 text-sm text-slate-500 cursor-not-allowed"
          />
        </div>

        <button
          type="submit"
          disabled={pending}
          className="min-h-[46px] px-5 rounded-2xl hero-gradient text-white text-xs font-bold shadow-sm active:scale-[0.98] transition disabled:opacity-60"
        >
          {pending ? "Menyimpan..." : "Simpan Profil"}
        </button>
      </form>

      {pushSupported && (
        <div className="pt-4 border-t border-slate-100 space-y-2.5">
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="text-xs font-bold text-slate-800">Notifikasi Transaksi Keluarga</p>
              <p className="text-[11px] text-slate-500">
                Terima pemberitahuan saat anggota lain mencatat transaksi atau tabungan.
              </p>
            </div>
            <button
              type="button"
              disabled={pushBusy}
              onClick={togglePush}
              className={`min-h-[40px] px-3.5 rounded-xl text-xs font-bold flex items-center gap-1.5 shrink-0 active:scale-95 transition disabled:opacity-60 ${
                pushEnabled
                  ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                  : "bg-slate-100 text-slate-700 hover:bg-slate-200"
              }`}
            >
              {pushEnabled ? <Bell className="w-3.5 h-3.5" /> : <BellOff className="w-3.5 h-3.5" />}
              {pushBusy ? "Memproses..." : pushEnabled ? "Aktif" : "Aktifkan"}
            </button>
          </div>
          {pushErr && <p className="text-[11px] text-rose-600">{pushErr}</p>}
        </div>
      )}
    </section>
  );
}
