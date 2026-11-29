"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { BrandLogo } from "@/components/ui/BrandLogo";
import { NAV_ITEMS } from "./navItems";

interface DesktopSidebarProps {
  familyName: string;
  periodLabel: string;
}

export function DesktopSidebar({ familyName, periodLabel }: DesktopSidebarProps) {
  const pathname = usePathname();
  const [optimisticHref, setOptimisticHref] = useState<{ from: string; to: string } | null>(null);
  const currentPath =
    optimisticHref && optimisticHref.from === pathname ? optimisticHref.to : pathname;

  return (
    <aside className="hidden md:flex md:flex-col md:w-64 md:shrink-0 bg-white border-r border-slate-200/80 p-4">
      <div className="space-y-6">
        <div className="flex items-center gap-3 px-2 pt-1">
          <div className="w-10 h-10 rounded-xl hero-gradient flex items-center justify-center shadow-sm shrink-0 text-[#BDE8F5]">
            <BrandLogo className="w-7 h-7" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-1.5">
              <span className="text-sm font-extrabold text-slate-900 truncate">{familyName}</span>
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 shrink-0" />
            </div>
            <p className="text-[11px] font-medium text-slate-500 truncate">
              Cukuplah • {periodLabel}
            </p>
          </div>
        </div>

        <nav aria-label="Navigasi desktop" className="space-y-1">
          {NAV_ITEMS.map(({ href, label, icon: Icon }) => {
            const isActive = href === "/" ? currentPath === "/" : currentPath.startsWith(href);
            return (
              <Link
                key={href}
                href={href}
                prefetch={true}
                onClick={() => {
                  if (href !== pathname) setOptimisticHref({ from: pathname, to: href });
                }}
                className={`min-h-[44px] px-3 rounded-xl flex items-center gap-3 text-sm font-semibold transition active:scale-[0.98] ${
                  isActive
                    ? "bg-sky-50 text-[#0F2854] border border-sky-200/70"
                    : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span>{label}</span>
              </Link>
            );
          })}
        </nav>
      </div>
    </aside>
  );
}
