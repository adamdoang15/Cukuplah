"use client";

import { BellRing, Check } from "lucide-react";
import { formatIDR } from "@/lib/formatters";
import type { RecurringWithRelations } from "@/features/recurring/queries";

interface DueRemindersBannerProps {
  reminders: RecurringWithRelations[];
  skipPending: boolean;
  onConfirm: (item: RecurringWithRelations) => void;
  onSkip: (id: string) => void;
}

export function DueRemindersBanner({
  reminders,
  skipPending,
  onConfirm,
  onSkip,
}: DueRemindersBannerProps) {
  if (reminders.length === 0) return null;

  return (
    <section className="space-y-2">
      {reminders.map((r) => (
        <div key={r.id} className="bg-amber-50/90 border border-amber-200 rounded-2xl p-3.5 shadow-sm">
          <div className="flex items-start gap-3">
            <div className="w-9 h-9 rounded-xl bg-amber-100 text-amber-700 flex items-center justify-center shrink-0 mt-0.5">
              <BellRing className="w-4 h-4" />
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[10px] font-bold uppercase tracking-wider text-amber-700">
                  Jatuh Tempo Hari Ini
                </span>
                <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded-md bg-white text-amber-700 border border-amber-200">
                  Pengingat
                </span>
              </div>
              <p className="text-xs font-bold text-slate-900 mt-0.5">
                {r.title} — {formatIDR(r.amount)}
              </p>
              <p className="text-[11px] text-slate-600 mt-0.5">
                Konfirmasi nominal aktual untuk langsung mencatat ke kas utama.
              </p>
              <div className="flex items-center gap-2 mt-2.5">
                <button
                  type="button"
                  onClick={() => onConfirm(r)}
                  className="min-h-[40px] px-3.5 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs font-semibold active:scale-95 transition flex items-center gap-1.5"
                >
                  <Check className="w-3.5 h-3.5" />
                  Konfirmasi &amp; Catat
                </button>
                <button
                  type="button"
                  disabled={skipPending}
                  onClick={() => onSkip(r.id)}
                  className="min-h-[40px] px-3 rounded-xl bg-white border border-amber-200 hover:bg-amber-100/60 text-amber-800 text-xs font-semibold active:scale-95 transition disabled:opacity-60"
                >
                  Lewati
                </button>
              </div>
            </div>
          </div>
        </div>
      ))}
    </section>
  );
}
