import Link from "next/link";
import { Landmark, PiggyBank, Wallet } from "lucide-react";
import { formatCompactIDR, formatIDR } from "@/lib/formatters";

interface HeroBalanceCardProps {
  mainBalance: number;
  totalSavings: number;
  cashIn: number;
  cashOut: number;
  netCashflow: number;
}

export function HeroBalanceCard({
  mainBalance,
  totalSavings,
  cashIn,
  cashOut,
  netCashflow,
}: HeroBalanceCardProps) {
  const totalAssets = mainBalance + totalSavings;

  return (
    <section className="hero-gradient rounded-[26px] p-5 text-white relative overflow-hidden shadow-[0_14px_32px_-10px_rgba(15,40,84,0.45)]">
      <div className="absolute -top-10 -right-10 w-36 h-36 rounded-full bg-[#BDE8F5]/20 blur-2xl pointer-events-none" />
      <div className="absolute -bottom-12 -left-10 w-40 h-40 rounded-full bg-[#4988C4]/25 blur-2xl pointer-events-none" />

      <div className="relative z-10">
        <div className="flex items-center justify-between">
          <span className="text-xs font-medium text-[#BDE8F5] flex items-center gap-1.5">
            <Wallet className="w-3.5 h-3.5" />
            Saldo Utama (Kas Tersedia)
          </span>
          <span className="glass-pill text-[10px] font-semibold text-[#BDE8F5] px-2.5 py-1 rounded-full">
            Dompet Bersama
          </span>
        </div>

        <p className="mt-1.5 text-[28px] leading-tight font-extrabold tracking-tight">
          {formatIDR(mainBalance)}
        </p>

        <div className="grid grid-cols-2 gap-2.5 mt-4">
          <Link
            href="/savings"
            className="glass-panel rounded-2xl p-3 text-left hover:bg-white/15 active:scale-[0.98] transition"
          >
            <span className="text-[10px] font-medium text-[#BDE8F5]/90 flex items-center gap-1">
              <PiggyBank className="w-3 h-3" />
              Total Tabungan
            </span>
            <p className="text-sm font-bold text-white mt-0.5">{formatIDR(totalSavings)}</p>
          </Link>

          <div className="glass-panel rounded-2xl p-3">
            <span className="text-[10px] font-medium text-[#BDE8F5]/90 flex items-center gap-1">
              <Landmark className="w-3 h-3" />
              Total Uang Keluarga
            </span>
            <p className="text-sm font-bold text-white mt-0.5">{formatIDR(totalAssets)}</p>
          </div>
        </div>

        <div className="mt-3.5 pt-3 border-t border-white/15 grid grid-cols-3 gap-2 text-center">
          <div>
            <p className="text-[10px] text-[#BDE8F5]/80">Uang Masuk</p>
            <p className="text-xs font-bold text-emerald-300 mt-0.5">
              +{formatCompactIDR(cashIn)}
            </p>
          </div>
          <div className="border-x border-white/15 px-1">
            <p className="text-[10px] text-[#BDE8F5]/80">Uang Keluar</p>
            <p className="text-xs font-bold text-rose-300 mt-0.5">
              -{formatCompactIDR(cashOut)}
            </p>
          </div>
          <div>
            <p className="text-[10px] text-[#BDE8F5]/80">Selisih Bulan Ini</p>
            <p
              className={`text-xs font-bold mt-0.5 ${
                netCashflow >= 0 ? "text-[#BDE8F5]" : "text-amber-300"
              }`}
            >
              {netCashflow >= 0 ? "+" : ""}
              {formatCompactIDR(netCashflow)}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
