import { formatCompactIDR } from "@/lib/formatters";
import type { MemberContrib } from "../queries";

interface MemberContributionCardProps {
  totalTxCount: number;
  contributions: MemberContrib[];
}

export function MemberContributionCard({
  totalTxCount,
  contributions,
}: MemberContributionCardProps) {
  return (
    <section className="bg-white rounded-2xl border border-slate-200/80 p-4 shadow-sm space-y-2.5">
      <div className="flex items-center justify-between">
        <h3 className="text-xs font-bold text-slate-900">Kontribusi Pencatatan Keluarga</h3>
        <span className="text-[11px] text-slate-500">{totalTxCount} total catatan</span>
      </div>

      <div className="w-full h-3 rounded-full overflow-hidden flex bg-slate-100">
        {contributions.map((c) => (
          <div
            key={c.userId}
            className="h-full transition-all"
            style={{ width: `${c.pct}%`, backgroundColor: c.color }}
          />
        ))}
      </div>

      <div className="grid grid-cols-2 gap-2 pt-0.5">
        {contributions.map((c) => (
          <div key={c.userId} className="bg-slate-50 rounded-xl p-2.5 border border-slate-100">
            <div className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: c.color }} />
              <span className="text-xs font-bold text-slate-800 truncate">
                {c.name} ({c.pct}%)
              </span>
            </div>
            <p className="text-[11px] text-slate-500 mt-1">
              {c.count} transaksi • {formatCompactIDR(c.total)}
            </p>
          </div>
        ))}
      </div>
    </section>
  );
}
