import { ArrowUpDown, Home, PieChart, PiggyBank, SlidersHorizontal } from "lucide-react";

export const NAV_ITEMS = [
  { href: "/", label: "Beranda", icon: Home },
  { href: "/transactions", label: "Transaksi", icon: ArrowUpDown },
  { href: "/savings", label: "Tabungan", icon: PiggyBank },
  { href: "/budgets", label: "Anggaran", icon: SlidersHorizontal },
  { href: "/analytics", label: "Laporan", icon: PieChart },
];
