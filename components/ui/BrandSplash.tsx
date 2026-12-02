"use client";

import { useEffect, useState } from "react";
import { BrandLogo } from "./BrandLogo";

export function BrandSplash() {
  const [visible, setVisible] = useState(true);
  const [fading, setFading] = useState(false);

  useEffect(() => {
    const already = sessionStorage.getItem("cukuplah_splashed");
    if (already) {
      const immediate = setTimeout(() => setVisible(false), 0);
      return () => clearTimeout(immediate);
    }

    sessionStorage.setItem("cukuplah_splashed", "1");
    const fadeTimer = setTimeout(() => setFading(true), 450);
    const hideTimer = setTimeout(() => setVisible(false), 650);
    return () => {
      clearTimeout(fadeTimer);
      clearTimeout(hideTimer);
    };
  }, []);

  if (!visible) return null;

  return (
    <div
      aria-hidden="true"
      className={`fixed inset-0 z-[100] bg-white flex items-center justify-center px-6 transition-opacity duration-200 ${
        fading ? "opacity-0 pointer-events-none" : "opacity-100"
      }`}
    >
      <div className="flex items-center gap-3.5">
        <BrandLogo className="w-16 h-16 text-[#0F2854] shrink-0" />
        <div>
          <p className="text-[28px] leading-none font-extrabold tracking-tight text-[#0F2854]">
            Cukuplah
          </p>
          <p className="text-xs font-medium text-[#0F2854]/85 mt-1.5">
            cukup hari ini, tenang masa depan
          </p>
        </div>
      </div>
    </div>
  );
}
