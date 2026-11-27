"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { formatIDR } from "@/lib/formatters";
import type { TrendPoint } from "../queries";

export function CashflowBarChart({ data }: { data: TrendPoint[] }) {
  return (
    <section className="bg-white rounded-2xl border border-slate-200/80 p-4 shadow-sm space-y-3">
      <div>
        <h3 className="text-xs font-bold text-slate-900">Arus Kas 6 Bulan Terakhir</h3>
        <p className="text-[11px] text-slate-500">Perbandingan Uang Masuk vs Uang Keluar (Juta Rp)</p>
      </div>

      <div className="h-52 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} margin={{ top: 4, right: 4, left: -18, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F1F5F9" />
            <XAxis dataKey="label" tick={{ fontSize: 11, fill: "#64748B" }} axisLine={false} tickLine={false} />
            <YAxis
              tick={{ fontSize: 10, fill: "#64748B" }}
              axisLine={false}
              tickLine={false}
              tickFormatter={(v) => `${Math.round(Number(v) / 1_000_000)}jt`}
            />
            <Tooltip
              formatter={(value) => formatIDR(Number(value ?? 0))}
              contentStyle={{ borderRadius: 12, fontSize: 12, borderColor: "#E2E8F0" }}
            />
            <Legend wrapperStyle={{ fontSize: 11 }} />
            <Bar dataKey="cashIn" name="Uang Masuk" fill="#1C4D8D" radius={[6, 6, 0, 0]} />
            <Bar dataKey="cashOut" name="Uang Keluar" fill="#FB7185" radius={[6, 6, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </section>
  );
}
