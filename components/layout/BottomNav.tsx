"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { NAV_ITEMS } from "./navItems";

export function BottomNav() {
  const pathname = usePathname();
  const [optimisticHref, setOptimisticHref] = useState<{ from: string; to: string } | null>(null);
  const currentPath =
    optimisticHref && optimisticHref.from === pathname ? optimisticHref.to : pathname;

  return (
    <nav
      aria-label="Navigasi utama"
      className="md:hidden shrink-0 bg-white border-t border-slate-200/80 px-2 pt-1.5 pb-[max(0.375rem,env(safe-area-inset-bottom,0px))] z-30"
    >
      <div className="grid grid-cols-5 gap-1">
        {NAV_ITEMS.map(({ href, label, icon: Icon }) => {
          const isActive = href === "/" ? currentPath === "/" : currentPath.startsWith(href);
          return (
            <Link
              key={href}
              href={href}
              onClick={() => {
                if (href !== pathname) setOptimisticHref({ from: pathname, to: href });
              }}
              className={`min-h-[52px] rounded-xl flex flex-col items-center justify-center gap-0.5 transition active:scale-95 ${
                isActive
                  ? "text-[#0F2854] bg-sky-50/90"
                  : "text-slate-400 hover:text-slate-600"
              }`}
            >
              <Icon className="w-5 h-5" />
              <span className="text-[10px] font-semibold">{label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
