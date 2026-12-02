"use client";

import { useOptimistic, useRef, type TransitionStartFunction } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Search } from "lucide-react";
import type { CategoryRow } from "@/types/database.types";
import type { FamilyMemberInfo } from "@/features/family/queries";

interface TransactionFilterBarProps {
  categories: CategoryRow[];
  members: FamilyMemberInfo[];
  currentMonth: number;
  currentYear: number;
  onTransition: TransitionStartFunction;
}

const TYPE_TABS = [
  { id: "ALL", label: "Semua" },
  { id: "CASH_IN", label: "Pemasukan" },
  { id: "CASH_OUT", label: "Pengeluaran" },
  { id: "SAVINGS", label: "Tabungan" },
];

export function TransactionFilterBar({
  categories,
  members,
  currentMonth,
  currentYear,
  onTransition,
}: TransactionFilterBarProps) {
  const router = useRouter();
  const params = useSearchParams();
  const [overrides, setOverrides] = useOptimistic<
    Record<string, string>,
    { key: string; value: string }
  >({}, (state, { key, value }) => ({ ...state, [key]: value }));

  const activeType = overrides.type ?? params.get("type") ?? "ALL";
  const activeMember = overrides.member ?? params.get("member") ?? "ALL";
  const activeCategory = overrides.category ?? params.get("category") ?? "ALL";
  const activePeriod =
    overrides.period ?? params.get("period") ?? `${currentYear}-${String(currentMonth).padStart(2, "0")}`;
  const search = params.get("q") ?? "";
  const searchTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  function setParam(key: string, value: string) {
    const next = new URLSearchParams(params.toString());
    if (!value || value === "ALL") next.delete(key);
    else next.set(key, value);
    onTransition(() => {
      setOverrides({ key, value: value || "ALL" });
      router.replace(`/transactions?${next.toString()}`);
    });
  }

  function handleSearchChange(value: string) {
    if (searchTimerRef.current) clearTimeout(searchTimerRef.current);
    searchTimerRef.current = setTimeout(() => setParam("q", value.trim()), 350);
  }

  return (
    <section className="bg-white rounded-2xl border border-slate-200/80 p-3 space-y-2.5 shadow-sm">
      <div className="relative">
        <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" aria-hidden="true" />
        <input
          key={search}
          type="search"
          aria-label="Cari catatan, kategori, atau target tabungan"
          enterKeyHint="search"
          defaultValue={search}
          onChange={(e) => handleSearchChange(e.target.value)}
          placeholder="Cari catatan, kategori, atau target tabungan..."
          className="w-full min-h-[44px] pl-9 pr-3 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#4988C4]/40 focus:border-[#1C4D8D]"
        />
      </div>

      <div className="flex items-center gap-1.5 overflow-x-auto touch-pan-x overscroll-x-contain no-scrollbar pb-0.5">
        {TYPE_TABS.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setParam("type", t.id)}
            className={`min-h-[36px] px-3 rounded-xl text-xs font-semibold whitespace-nowrap transition active:scale-95 ${
              activeType === t.id
                ? "bg-[#0F2854] text-white shadow-sm"
                : "bg-slate-100 text-slate-600 hover:bg-slate-200/70"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-2 gap-2 pt-1 border-t border-slate-100">
        <input
          type="month"
          aria-label="Filter bulan"
          value={activePeriod === "ALL" ? "" : activePeriod}
          onChange={(e) => setParam("period", e.target.value || "ALL")}
          className="min-h-[38px] px-2.5 rounded-xl bg-slate-50 border border-slate-200 text-[11px] font-semibold text-slate-700"
        />
        <select
          aria-label="Filter kategori"
          value={activeCategory}
          onChange={(e) => setParam("category", e.target.value)}
          className="min-h-[38px] px-2.5 rounded-xl bg-slate-50 border border-slate-200 text-[11px] font-semibold text-slate-700"
        >
          <option value="ALL">Semua Kategori</option>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>
      </div>

      <div className="flex items-center justify-between pt-1 border-t border-slate-100">
        <span className="text-[11px] font-semibold text-slate-500">Penginput:</span>
        <div className="flex items-center gap-1.5 overflow-x-auto touch-pan-x overscroll-x-contain no-scrollbar">
          <button
            type="button"
            onClick={() => setParam("member", "ALL")}
            className={`min-h-[32px] px-2.5 rounded-lg text-[11px] font-semibold transition active:scale-95 ${
              activeMember === "ALL"
                ? "bg-sky-100 text-[#0F2854] border border-sky-300"
                : "bg-slate-50 text-slate-600 border border-slate-200"
            }`}
          >
            Semua
          </button>
          {members.map((m) => (
            <button
              key={m.userId}
              type="button"
              onClick={() => setParam("member", m.userId)}
              className={`min-h-[32px] px-2.5 rounded-lg text-[11px] font-semibold whitespace-nowrap transition active:scale-95 ${
                activeMember === m.userId
                  ? "bg-sky-100 text-[#0F2854] border border-sky-300"
                  : "bg-slate-50 text-slate-600 border border-slate-200"
              }`}
            >
              {m.fullName.split(" ")[0]}
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
