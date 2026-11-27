"use client";

import { CategoryIcon } from "@/components/ui/CategoryIcon";
import type { CategoryRow } from "@/types/database.types";

interface CategoryGridPickerProps {
  categories: CategoryRow[];
  selectedId: string;
  onSelect: (id: string) => void;
}

export function CategoryGridPicker({
  categories,
  selectedId,
  onSelect,
}: CategoryGridPickerProps) {
  return (
    <div>
      <span className="text-[11px] font-bold text-slate-600">Pilih Kategori</span>
      <div className="grid grid-cols-3 gap-2 mt-1.5">
        {categories.map((cat) => {
          const selected = cat.id === selectedId;
          return (
            <button
              key={cat.id}
              type="button"
              onClick={() => onSelect(cat.id)}
              className={`min-h-[68px] p-2 rounded-2xl border text-center flex flex-col items-center justify-center gap-1 transition ${
                selected
                  ? "border-[#1C4D8D] bg-sky-50/70 ring-2 ring-[#4988C4]/30"
                  : "border-slate-200 bg-white hover:bg-slate-50"
              }`}
            >
              <span
                className="w-7 h-7 rounded-lg flex items-center justify-center"
                style={{ backgroundColor: `${cat.color}18`, color: cat.color }}
              >
                <CategoryIcon name={cat.icon} className="w-4 h-4" />
              </span>
              <span className="text-[10px] font-semibold text-slate-700 leading-tight line-clamp-1">
                {cat.name}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
