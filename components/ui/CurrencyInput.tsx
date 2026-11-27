"use client";

import { useState } from "react";
import { parseFormattedNumber } from "@/lib/formatters";

interface CurrencyInputProps {
  id: string;
  name: string;
  defaultValue?: number;
  placeholder?: string;
  quickAmounts?: number[];
  required?: boolean;
  onValueChange?: (val: number) => void;
}

export function CurrencyInput({
  id,
  name,
  defaultValue = 0,
  placeholder = "0",
  quickAmounts,
  required = true,
  onValueChange,
}: CurrencyInputProps) {
  const [rawValue, setRawValue] = useState<number>(defaultValue);

  function updateValue(next: number) {
    const clean = Math.max(0, Math.round(next));
    setRawValue(clean);
    onValueChange?.(clean);
  }

  return (
    <div>
      <input type="hidden" name={name} value={rawValue} />
      <div className="relative">
        <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-sm font-bold text-slate-400">
          Rp
        </span>
        <input
          id={id}
          type="text"
          inputMode="numeric"
          required={required}
          value={rawValue > 0 ? rawValue.toLocaleString("id-ID") : ""}
          onChange={(e) => updateValue(parseFormattedNumber(e.target.value))}
          placeholder={placeholder}
          className="w-full min-h-[52px] pl-11 pr-4 rounded-2xl bg-slate-50 border border-slate-200 text-xl font-extrabold text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#4988C4]/40 focus:border-[#1C4D8D]"
        />
      </div>
      {quickAmounts && quickAmounts.length > 0 && (
        <div className="flex items-center gap-1.5 mt-2">
          {quickAmounts.map((delta) => (
            <button
              key={delta}
              type="button"
              onClick={() => updateValue(rawValue + delta)}
              className="flex-1 min-h-[36px] rounded-xl bg-slate-100 hover:bg-slate-200 text-[11px] font-semibold text-slate-700 active:scale-95 transition"
            >
              +{delta >= 1_000_000 ? `${delta / 1_000_000}jt` : `${delta / 1_000}rb`}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
