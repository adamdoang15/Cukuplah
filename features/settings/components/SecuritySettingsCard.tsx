"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import { Fingerprint, Plus, ShieldCheck, Trash2 } from "lucide-react";
import { ToastBanner } from "@/components/ui/ToastBanner";
import { createClient } from "@/lib/supabase/client";
import type { PasskeyListItem } from "@supabase/supabase-js";
import { changePasswordAction } from "../accountActions";
import type { SettingsActionResult } from "../actions";

const initialResult: SettingsActionResult = {};

export function SecuritySettingsCard() {
  const [toast, setToast] = useState<string | null>(null);
  const formRef = useRef<HTMLFormElement>(null);
  const [passkeySupported, setPasskeySupported] = useState(false);
  const [passkeys, setPasskeys] = useState<PasskeyListItem[]>([]);
  const [passkeyName, setPasskeyName] = useState("");
  const [passkeyBusy, setPasskeyBusy] = useState(false);
  const [passkeyErr, setPasskeyErr] = useState<string | null>(null);

  function showToast(msg: string) {
    setToast(msg);
    setTimeout(() => setToast(null), 3200);
  }

  useEffect(() => {
    if (
      typeof window === "undefined" ||
      !window.isSecureContext ||
      !("PublicKeyCredential" in window)
    ) {
      return;
    }

    let active = true;
    const supabase = createClient();
    supabase.auth.passkey
      .list()
      .then(({ data }) => {
        if (!active) return;
        setPasskeySupported(true);
        if (data) setPasskeys(data);
      })
      .catch(() => {});

    return () => {
      active = false;
    };
  }, []);

  async function handleRegisterPasskey() {
    setPasskeyErr(null);
    setPasskeyBusy(true);
    try {
      const supabase = createClient();
      const { data, error } = await supabase.auth.registerPasskey();
      if (error) {
        if (error.name !== "NotAllowedError" && error.name !== "AbortError") {
          setPasskeyErr(error.message || "Gagal mendaftarkan passkey.");
        }
        return;
      }

      const label = passkeyName.trim();
      if (data?.id && label) {
        await supabase.auth.passkey.update({ passkeyId: data.id, friendlyName: label });
      }
      setPasskeyName("");

      const { data: refreshed } = await supabase.auth.passkey.list();
      if (refreshed) setPasskeys(refreshed);
      showToast("Login biometrik (Passkey) berhasil ditambahkan.");
    } finally {
      setPasskeyBusy(false);
    }
  }

  async function handleDeletePasskey(passkeyId: string) {
    setPasskeyErr(null);
    setPasskeyBusy(true);
    try {
      const supabase = createClient();
      const { error } = await supabase.auth.passkey.delete({ passkeyId });
      if (error) {
        setPasskeyErr(error.message || "Gagal menghapus passkey.");
        return;
      }
      setPasskeys((prev) => prev.filter((p) => p.id !== passkeyId));
      showToast("Passkey dihapus.");
    } finally {
      setPasskeyBusy(false);
    }
  }

  const [state, formAction, pending] = useActionState(
    async (prev: SettingsActionResult, formData: FormData) => {
      const res = await changePasswordAction(prev, formData);
      if (res.success) {
        formRef.current?.reset();
        showToast(res.success);
      }
      return res;
    },
    initialResult,
  );

  return (
    <section className="bg-white rounded-2xl border border-slate-200/80 p-4 md:p-5 shadow-sm space-y-4">
      {toast && <ToastBanner message={toast} variant="success" />}

      <div className="flex items-center gap-2.5 pb-3 border-b border-slate-100">
        <span className="w-9 h-9 rounded-xl bg-sky-50 text-[#1C4D8D] flex items-center justify-center shrink-0">
          <ShieldCheck className="w-4 h-4" />
        </span>
        <div>
          <h2 className="text-sm font-bold text-slate-900">Kata Sandi &amp; Keamanan</h2>
          <p className="text-[11px] text-slate-500">Perbarui kata sandi akun Anda secara berkala</p>
        </div>
      </div>

      {state.error && (
        <div className="rounded-xl bg-rose-50 border border-rose-200 px-3 py-2 text-xs text-rose-700">
          {state.error}
        </div>
      )}

      <form ref={formRef} action={formAction} className="space-y-3.5">
        <div>
          <label htmlFor="cur-pass" className="text-xs font-bold text-slate-700">
            Kata Sandi Saat Ini
          </label>
          <input
            id="cur-pass"
            name="currentPassword"
            type="password"
            autoComplete="current-password"
            required
            minLength={6}
            className="w-full min-h-[44px] mt-1 px-3 rounded-xl bg-slate-50 border border-slate-200 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#4988C4]/40 focus:border-[#1C4D8D]"
          />
        </div>

        <div>
          <label htmlFor="new-pass" className="text-xs font-bold text-slate-700">
            Kata Sandi Baru
          </label>
          <input
            id="new-pass"
            name="newPassword"
            type="password"
            autoComplete="new-password"
            required
            minLength={6}
            placeholder="Minimal 6 karakter"
            className="w-full min-h-[44px] mt-1 px-3 rounded-xl bg-slate-50 border border-slate-200 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#4988C4]/40 focus:border-[#1C4D8D]"
          />
        </div>

        <div>
          <label htmlFor="conf-pass" className="text-xs font-bold text-slate-700">
            Ulangi Kata Sandi Baru
          </label>
          <input
            id="conf-pass"
            name="confirmPassword"
            type="password"
            autoComplete="new-password"
            required
            minLength={6}
            className="w-full min-h-[44px] mt-1 px-3 rounded-xl bg-slate-50 border border-slate-200 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#4988C4]/40 focus:border-[#1C4D8D]"
          />
        </div>

        <button
          type="submit"
          disabled={pending}
          className="min-h-[46px] px-5 rounded-2xl hero-gradient text-white text-xs font-bold shadow-sm active:scale-[0.98] transition disabled:opacity-60"
        >
          {pending ? "Memperbarui..." : "Ubah Kata Sandi"}
        </button>
      </form>

      <div className="pt-4 border-t border-slate-100 space-y-3">
        <div className="flex items-center gap-2.5">
          <span className="w-9 h-9 rounded-xl bg-sky-50 text-[#1C4D8D] flex items-center justify-center shrink-0">
            <Fingerprint className="w-4 h-4" aria-hidden="true" />
          </span>
          <div>
            <h3 className="text-xs font-bold text-slate-900">Login Biometrik (Passkey)</h3>
            <p className="text-[11px] text-slate-500">
              Masuk cepat pakai Sidik Jari, Face ID, atau Windows Hello
            </p>
          </div>
        </div>

        {!passkeySupported ? (
          <p className="text-[11px] text-slate-500 bg-slate-50 border border-slate-200 rounded-xl px-3 py-2">
            Perangkat atau koneksi saat ini belum mendukung Passkey (wajib HTTPS atau localhost).
          </p>
        ) : (
          <>
            {passkeyErr && (
              <div className="rounded-xl bg-rose-50 border border-rose-200 px-3 py-2 text-xs text-rose-700">
                {passkeyErr}
              </div>
            )}

            {passkeys.length > 0 && (
              <div className="space-y-2">
                {passkeys.map((pk) => (
                  <div
                    key={pk.id}
                    className="flex items-center justify-between gap-2 p-2.5 rounded-xl bg-slate-50 border border-slate-200"
                  >
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-slate-800 truncate">
                        {pk.friendly_name || "Perangkat Biometrik"}
                      </p>
                      <p className="text-[10px] text-slate-500">
                        Ditambahkan {new Date(pk.created_at).toLocaleDateString("id-ID")}
                      </p>
                    </div>
                    <button
                      type="button"
                      disabled={passkeyBusy}
                      onClick={() => handleDeletePasskey(pk.id)}
                      aria-label={`Hapus passkey ${pk.friendly_name || "perangkat"}`}
                      className="w-10 h-10 rounded-xl text-slate-400 hover:text-rose-600 hover:bg-rose-50 flex items-center justify-center shrink-0 disabled:opacity-50"
                    >
                      <Trash2 className="w-4 h-4" aria-hidden="true" />
                    </button>
                  </div>
                ))}
              </div>
            )}

            <div className="flex flex-col sm:flex-row gap-2">
              <input
                type="text"
                value={passkeyName}
                onChange={(e) => setPasskeyName(e.target.value)}
                maxLength={60}
                aria-label="Nama perangkat passkey"
                placeholder="Nama perangkat (misal: HP Utama)"
                className="flex-1 min-h-[44px] px-3 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#4988C4]/40 focus:border-[#1C4D8D]"
              />
              <button
                type="button"
                disabled={passkeyBusy}
                onClick={handleRegisterPasskey}
                className="min-h-[44px] px-4 rounded-xl border border-[#1C4D8D]/25 bg-sky-50 hover:bg-sky-100 text-[#0F2854] text-xs font-bold flex items-center justify-center gap-1.5 active:scale-[0.98] transition disabled:opacity-60 shrink-0"
              >
                <Plus className="w-4 h-4" aria-hidden="true" />
                {passkeyBusy ? "Memproses..." : "Tambah Passkey"}
              </button>
            </div>
          </>
        )}
      </div>
    </section>
  );
}
