"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Fingerprint, Loader2 } from "lucide-react";
import { BrandLogo } from "@/components/ui/BrandLogo";
import { createClient } from "@/lib/supabase/client";
import { loginAction, type ActionState } from "../actions";

const initialState: ActionState = {};

export function AuthForm() {
  const router = useRouter();
  const [state, formAction, pending] = useActionState(loginAction, initialState);
  const [passkeySupported, setPasskeySupported] = useState(false);
  const [passkeyPending, setPasskeyPending] = useState(false);
  const [passkeyError, setPasskeyError] = useState<string | null>(null);
  const conditionalAbortRef = useRef<AbortController | null>(null);

  useEffect(() => {
    if (
      typeof window === "undefined" ||
      !window.isSecureContext ||
      !("PublicKeyCredential" in window)
    ) {
      return;
    }

    let cancelled = false;

    async function startConditional() {
      try {
        const hasPlatform =
          (await PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable?.()) ?? true;
        if (!cancelled) setPasskeySupported(hasPlatform);

        const caps = await PublicKeyCredential.getClientCapabilities?.();
        const canConditional = caps
          ? Boolean(caps.conditionalGet)
          : Boolean(await PublicKeyCredential.isConditionalMediationAvailable?.());
        if (!canConditional || cancelled) return;

        const controller = new AbortController();
        conditionalAbortRef.current = controller;
        const supabase = createClient();
        const { data, error } = await supabase.auth.signInWithPasskey({
          options: { mediation: "conditional", signal: controller.signal },
        });
        if (!cancelled && !error && data?.session) {
          router.replace("/");
          router.refresh();
        }
      } catch {
        // Aborted or cancelled silently
      }
    }

    void startConditional();
    return () => {
      cancelled = true;
      conditionalAbortRef.current?.abort();
    };
  }, [router]);

  async function handlePasskeyLogin() {
    conditionalAbortRef.current?.abort();
    conditionalAbortRef.current = null;
    setPasskeyError(null);
    setPasskeyPending(true);
    try {
      const supabase = createClient();
      const { data, error } = await supabase.auth.signInWithPasskey();
      if (error) {
        if (error.name !== "NotAllowedError" && error.name !== "AbortError") {
          const msg = error.message || "";
          setPasskeyError(
            error.name === "SecurityError" || msg.includes("invalid for this domain")
              ? "Login biometrik hanya aktif di domain aplikasi yang terdaftar."
              : msg || "Gagal login dengan biometrik.",
          );
        }
        return;
      }
      if (data?.session) {
        router.replace("/");
        router.refresh();
      }
    } finally {
      setPasskeyPending(false);
    }
  }

  const errorMessage = passkeyError || state.error;

  return (
    <div className="w-full max-w-[400px] bg-white rounded-[28px] border border-slate-200/80 p-6 shadow-[0_20px_50px_-15px_rgba(15,40,84,0.2)] space-y-5">
      <div className="flex items-center justify-center gap-3 py-1">
        <BrandLogo className="w-16 h-16 text-[#0F2854] shrink-0" />
        <div>
          <h1 className="text-[26px] leading-none font-extrabold tracking-tight text-[#0F2854]">
            Cukuplah
          </h1>
          <p className="text-[11.5px] font-medium text-[#0F2854]/85 mt-1">
            cukup hari ini, tenang masa depan
          </p>
        </div>
      </div>

      {errorMessage && (
        <div className="rounded-xl bg-rose-50 border border-rose-200 px-3.5 py-2.5 text-xs font-medium text-rose-700">
          {errorMessage}
        </div>
      )}

      <form action={formAction} className="space-y-3.5">
        <div>
          <label htmlFor="email" className="text-xs font-bold text-slate-700">
            Email
          </label>
          <input
            id="email"
            name="email"
            type="email"
            autoComplete="username webauthn"
            spellCheck={false}
            enterKeyHint="next"
            required
            placeholder="nama@email.com"
            className="w-full min-h-[46px] mt-1 px-3.5 rounded-xl bg-slate-50 border border-slate-200 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#4988C4]/40 focus:border-[#1C4D8D]"
          />
        </div>

        <div>
          <label htmlFor="password" className="text-xs font-bold text-slate-700">
            Password
          </label>
          <input
            id="password"
            name="password"
            type="password"
            autoComplete="current-password"
            enterKeyHint="done"
            required
            minLength={6}
            placeholder="Minimal 6 karakter"
            className="w-full min-h-[46px] mt-1 px-3.5 rounded-xl bg-slate-50 border border-slate-200 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#4988C4]/40 focus:border-[#1C4D8D]"
          />
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="submit"
            disabled={pending || passkeyPending}
            className="flex-1 min-h-[48px] rounded-2xl hero-gradient text-white text-sm font-bold shadow-md active:scale-[0.98] transition disabled:opacity-60"
          >
            {pending ? "Memproses..." : "Masuk"}
          </button>

          {passkeySupported && (
            <button
              type="button"
              disabled={pending || passkeyPending}
              onClick={handlePasskeyLogin}
              aria-label="Masuk dengan Sidik Jari atau Face ID"
              title="Masuk dengan Sidik Jari atau Face ID"
              aria-busy={passkeyPending}
              className="w-12 h-12 shrink-0 rounded-2xl border border-[#1C4D8D]/25 bg-sky-50 hover:bg-sky-100 text-[#0F2854] flex items-center justify-center shadow-sm active:scale-[0.96] transition disabled:opacity-60"
            >
              {passkeyPending ? (
                <Loader2 className="w-5 h-5 animate-spin" aria-hidden="true" />
              ) : (
                <Fingerprint className="w-5 h-5" aria-hidden="true" />
              )}
            </button>
          )}
        </div>
      </form>

      <p className="text-center text-[11px] text-slate-400">
        Akun anggota keluarga dibuat oleh Kepala Keluarga di menu Pengaturan.
      </p>
    </div>
  );
}
