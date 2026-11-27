"use client";

import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from "recharts";
import { calcRatioPercent } from "@/lib/calculations";
import { formatIDR } from "@/lib/formatters";
import type { ExpenseSlice } from "../queries";

interface ExpenseDonutChartProps {
  breakdown: ExpenseSlice[];
  total: number;
}

export function ExpenseDonutChart({ breakdown, total }: ExpenseDonutChartProps) {
  return (
    <section className="bg-white rounded-2xl border border-slate-200/80 p-4 shadow-sm space-y-3">
      <div>
        <h3 className="text-xs font-bold text-slate-900">Proporsi Pengeluaran per Kategori</h3>
        <p className="text-[11px] text-slate-500">Diurutkan dari pengeluaran terbesar</p>
      </div>

      {breakdown.length > 0 ? (
        <>
          <div className="h-48 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={breakdown}
                  dataKey="amount"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  innerRadius={52}
                  outerRadius={78}
                  paddingAngle={2}
                >
                  {breakdown.map((entry) => (
                    <Cell key={entry.id} fill={entry.color} stroke="#FFFFFF" strokeWidth={2} />
                  ))}
                </Pie>
                <Tooltip
                  formatter={(value) => formatIDR(Number(value ?? 0))}
                  contentStyle={{ borderRadius: 12, fontSize: 12, borderColor: "#E2E8F0" }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>

          <div className="space-y-2 pt-2 border-t border-slate-100">
            {breakdown.map((item) => {
              const pct = calcRatioPercent(item.amount, total);
              return (
                <div key={item.id} className="flex items-center justify-between text-xs">
                  <div className="flex items-center gap-2 min-w-0">
                    <span
                      className="w-2.5 h-2.5 rounded-full shrink-0"
                      style={{ backgroundColor: item.color }}
                    />
                    <span className="font-semibold text-slate-700 truncate">{item.name}</span>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <span className="text-[11px] font-bold text-slate-400">{pct}%</span>
                    <span className="font-bold text-slate-900 w-24 text-right">
                      {formatIDR(item.amount)}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </>
      ) : (
        <div className="py-8 text-center text-xs text-slate-500">
          Belum ada data pengeluaran untuk periode ini.
        </div>
      )}
    </section>
  );
}
