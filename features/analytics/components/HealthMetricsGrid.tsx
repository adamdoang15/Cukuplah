import { Activity, PiggyBank } from "lucide-react";

interface HealthMetricsGridProps {
  savingsRate: number;
  expenseRatio: number;
}

export function HealthMetricsGrid({ savingsRate, expenseRatio }: HealthMetricsGridProps) {
  return (
    <section className="grid grid-cols-2 gap-2.5">
      <div className="bg-white rounded-2xl border border-slate-200/80 p-3.5 shadow-sm">
        <div className="flex items-center justify-between">
          <span className="text-[11px] font-semibold text-slate-500">Porsi Ditabung</span>
          <span className="w-7 h-7 rounded-lg bg-sky-50 text-[#1C4D8D] flex items-center justify-center">
            <PiggyBank className="w-3.5 h-3.5" />
          </span>
        </div>
        <p className="text-2xl font-extrabold text-[#0F2854] mt-1">{savingsRate}%</p>
        <p
          className={`text-[10px] font-medium mt-0.5 ${
            savingsRate >= 15 ? "text-emerald-600" : "text-amber-600"
          }`}
        >
          {savingsRate >= 20 ? "Sangat Sehat (≥20%)" : savingsRate >= 10 ? "Cukup Baik" : "Perlu Ditingkatkan"}{" "}
          dari uang masuk
        </p>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200/80 p-3.5 shadow-sm">
        <div className="flex items-center justify-between">
          <span className="text-[11px] font-semibold text-slate-500">Porsi Pengeluaran</span>
          <span className="w-7 h-7 rounded-lg bg-rose-50 text-rose-600 flex items-center justify-center">
            <Activity className="w-3.5 h-3.5" />
          </span>
        </div>
        <p className="text-2xl font-extrabold text-slate-900 mt-1">{expenseRatio}%</p>
        <p
          className={`text-[10px] font-medium mt-0.5 ${
            expenseRatio <= 70 ? "text-emerald-600" : "text-rose-600"
          }`}
        >
          {expenseRatio <= 70 ? "Terkendali (≤70%)" : "Pengeluaran Tinggi"} dari uang masuk
        </p>
      </div>
    </section>
  );
}
