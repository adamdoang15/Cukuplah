"use client";

import { useEffect } from "react";
import { AlertTriangle } from "lucide-react";
import { logError } from "@/lib/logger";

export default function DashboardError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    logError("ui.dashboard_error", { digest: error.digest, message: error.message });
  }, [error]);
  return (
    <div className="bg-white rounded-2xl border border-rose-200 p-6 text-center space-y-3">
      <div className="w-11 h-11 rounded-2xl bg-rose-50 text-rose-600 mx-auto flex items-center justify-center">
        <AlertTriangle className="w-5 h-5" />
      </div>
      <div>
        <h2 className="text-sm font-bold text-slate-900">Gagal Memuat Data</h2>
        <p className="text-xs text-slate-500 mt-1">{error.message || "Terjadi kesalahan."}</p>
      </div>
      <button
        type="button"
        onClick={reset}
        className="min-h-[44px] px-4 rounded-xl hero-gradient text-white text-xs font-bold active:scale-95 transition"
      >
        Coba Lagi
      </button>
    </div>
  );
}
