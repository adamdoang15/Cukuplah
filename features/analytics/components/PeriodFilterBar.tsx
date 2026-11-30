"use client";

import { useOptimistic, useTransition, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import type { AnalyticsPeriod } from "../queries";

const PERIODS: { id: AnalyticsPeriod; label: string }[] = [
  { id: "this_month", label: "Bulan Ini" },
  { id: "last_month", label: "Bulan Lalu" },
  { id: "3m", label: "3 Bulan" },
  { id: "6m", label: "6 Bulan" },
  { id: "year", label: "Tahun Ini" },
];

export function PeriodFilterBar({
  active,
  children,
}: {
  active: AnalyticsPeriod;
  children?: ReactNode;
}) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [optimisticPeriod, setOptimisticPeriod] = useOptimistic(active);

  return (
    <>
      <div className="flex items-center gap-1.5 overflow-x-auto touch-pan-x overscroll-x-contain no-scrollbar">
        {PERIODS.map((p) => (
          <button
            key={p.id}
            type="button"
            onClick={() => {
              startTransition(() => {
                setOptimisticPeriod(p.id);
                router.replace(`/analytics?period=${p.id}`);
              });
            }}
            className={`min-h-[40px] px-3.5 rounded-xl text-xs font-bold whitespace-nowrap transition active:scale-95 ${
              optimisticPeriod === p.id
                ? "bg-[#0F2854] text-white shadow-sm"
                : "bg-white border border-slate-200 text-slate-600 hover:bg-slate-50"
            }`}
          >
            {p.label}
          </button>
        ))}
      </div>

      {children && (
        <div className={`space-y-4 md:space-y-6 transition-opacity ${isPending ? "opacity-60" : ""}`}>
          {isPending && (
            <div className="rounded-xl bg-slate-100 px-3 py-2 text-center text-[11px] font-semibold text-slate-500 animate-pulse">
              Memuat laporan...
            </div>
          )}
          {children}
        </div>
      )}
    </>
  );
}
