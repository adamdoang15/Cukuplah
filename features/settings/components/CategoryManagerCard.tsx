"use client";

import { useActionState, useState, useTransition } from "react";
import { Archive, ArchiveRestore, Pencil, Plus } from "lucide-react";
import { BottomSheet } from "@/components/ui/BottomSheet";
import { CATEGORY_ICON_NAMES, CategoryIcon } from "@/components/ui/CategoryIcon";
import { ToastBanner } from "@/components/ui/ToastBanner";
import type { CategoryRow } from "@/types/database.types";
import {
  createCategoryAction,
  toggleArchiveCategoryAction,
  updateCategoryAction,
  type SettingsActionResult,
} from "../actions";

const initialResult: SettingsActionResult = {};

const COLOR_PRESETS = [
  { value: "#1C4D8D", label: "Navy" },
  { value: "#059669", label: "Hijau" },
  { value: "#EA580C", label: "Oranye" },
  { value: "#E11D48", label: "Merah" },
  { value: "#7C3AED", label: "Ungu" },
];

export function CategoryManagerCard({ categories }: { categories: CategoryRow[] }) {
  const [open, setOpen] = useState(false);
  const [editingCat, setEditingCat] = useState<CategoryRow | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [isToggling, startToggle] = useTransition();

  function showToastMsg(msg: string) {
    setToast(msg);
    setTimeout(() => setToast(null), 2800);
  }

  function openCreate() {
    setEditingCat(null);
    setOpen(true);
  }

  function openEdit(cat: CategoryRow) {
    setEditingCat(cat);
    setOpen(true);
  }

  function closeSheet() {
    setOpen(false);
    setEditingCat(null);
  }

  const [state, formAction, pending] = useActionState(
    async (prev: SettingsActionResult, formData: FormData) => {
      const res = formData.get("id")
        ? await updateCategoryAction(prev, formData)
        : await createCategoryAction(prev, formData);
      if (res.success) {
        closeSheet();
        showToastMsg(res.success);
      }
      return res;
    },
    initialResult,
  );

  const iconOptions =
    editingCat && !CATEGORY_ICON_NAMES.includes(editingCat.icon)
      ? [editingCat.icon, ...CATEGORY_ICON_NAMES]
      : CATEGORY_ICON_NAMES;
  const colorOptions =
    editingCat && !COLOR_PRESETS.some((c) => c.value === editingCat.color)
      ? [...COLOR_PRESETS, { value: editingCat.color, label: "Warna saat ini" }]
      : COLOR_PRESETS;

  return (
    <section className="bg-white rounded-2xl border border-slate-200/80 p-4 shadow-sm space-y-3">
      {toast && <ToastBanner message={toast} variant="success" />}

      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xs font-bold text-slate-900">Kelola Kategori</h2>
          <p className="text-[11px] text-slate-500">{categories.length} kategori terdaftar</p>
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="min-h-[40px] px-3 rounded-xl hero-gradient text-white text-xs font-semibold flex items-center gap-1 active:scale-95 transition"
        >
          <Plus className="w-3.5 h-3.5" />
          Tambah
        </button>
      </div>

      <div className="space-y-2">
        {categories.map((cat) => (
          <div
            key={cat.id}
            className={`flex items-center justify-between p-2.5 rounded-xl border ${
              cat.is_archived ? "bg-slate-50 border-slate-200 opacity-60" : "bg-white border-slate-200/80"
            }`}
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <span
                className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0"
                style={{ backgroundColor: `${cat.color}18`, color: cat.color }}
              >
                <CategoryIcon name={cat.icon} className="w-4 h-4" />
              </span>
              <div className="min-w-0">
                <p className="text-xs font-semibold text-slate-900 truncate">{cat.name}</p>
                <p className="text-[10px] text-slate-500">
                  {cat.type === "INCOME" ? "Pemasukan" : "Pengeluaran"}
                  {cat.is_archived ? " • Diarsipkan" : ""}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-1 shrink-0">
              <button
                type="button"
                onClick={() => openEdit(cat)}
                aria-label={`Edit kategori ${cat.name}`}
                className="w-11 h-11 md:w-9 md:h-9 rounded-lg text-slate-500 hover:bg-slate-100 flex items-center justify-center"
              >
                <Pencil className="w-4 h-4" />
              </button>
              <button
                type="button"
                disabled={isToggling}
                onClick={() =>
                  startToggle(async () => {
                    const res = await toggleArchiveCategoryAction(cat.id, !cat.is_archived);
                    if (res.success) showToastMsg(res.success);
                  })
                }
                aria-label={cat.is_archived ? "Aktifkan kategori" : "Arsipkan kategori"}
                className="w-11 h-11 md:w-9 md:h-9 rounded-lg text-slate-500 hover:bg-slate-100 flex items-center justify-center"
              >
                {cat.is_archived ? <ArchiveRestore className="w-4 h-4" /> : <Archive className="w-4 h-4" />}
              </button>
            </div>
          </div>
        ))}
      </div>

      <BottomSheet
        open={open}
        onClose={closeSheet}
        title={editingCat ? "Edit Kategori" : "Tambah Kategori Baru"}
      >
        {state.error && (
          <div className="mb-3 rounded-xl bg-rose-50 border border-rose-200 px-3 py-2 text-xs text-rose-700">
            {state.error}
          </div>
        )}
        <form key={editingCat?.id ?? "new"} action={formAction} className="space-y-3">
          {editingCat && <input type="hidden" name="id" value={editingCat.id} />}
          <div>
            <label htmlFor="cat-name" className="text-[11px] font-bold text-slate-600">
              Nama Kategori
            </label>
            <input
              id="cat-name"
              name="name"
              type="text"
              required
              defaultValue={editingCat?.name ?? ""}
              placeholder="Misal: Cicilan KPR, Bonus Tahunan"
              className="w-full min-h-[44px] mt-1 px-3 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-800"
            />
          </div>
          <div className={editingCat ? "" : "grid grid-cols-2 gap-2"}>
            {!editingCat && (
              <div>
                <label htmlFor="cat-type" className="text-[11px] font-bold text-slate-600">
                  Tipe
                </label>
                <select
                  id="cat-type"
                  name="type"
                  className="w-full min-h-[44px] mt-1 px-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs font-semibold text-slate-800"
                >
                  <option value="EXPENSE">Pengeluaran</option>
                  <option value="INCOME">Pemasukan</option>
                </select>
              </div>
            )}
            <div>
              <label htmlFor="cat-color" className="text-[11px] font-bold text-slate-600">
                Warna
              </label>
              <select
                id="cat-color"
                name="color"
                defaultValue={editingCat?.color ?? COLOR_PRESETS[0].value}
                className="w-full min-h-[44px] mt-1 px-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs font-semibold text-slate-800"
              >
                {colorOptions.map((c) => (
                  <option key={c.value} value={c.value}>
                    {c.label}
                  </option>
                ))}
              </select>
            </div>
          </div>
          <fieldset>
            <legend className="text-[11px] font-bold text-slate-600">Ikon</legend>
            <div className="grid grid-cols-6 gap-1.5 mt-1">
              {iconOptions.map((name) => (
                <label key={name} className="relative block">
                  <input
                    type="radio"
                    name="icon"
                    value={name}
                    aria-label={`Pilih ikon ${name}`}
                    defaultChecked={editingCat ? editingCat.icon === name : name === "tag"}
                    className="peer sr-only"
                  />
                  <span className="w-full aspect-square rounded-xl bg-slate-50 border border-slate-200 text-slate-500 flex items-center justify-center peer-checked:bg-[#1C4D8D] peer-checked:text-white peer-checked:border-[#1C4D8D] peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-[#1C4D8D]">
                    <CategoryIcon name={name} className="w-4 h-4" />
                  </span>
                </label>
              ))}
            </div>
          </fieldset>
          <button
            type="submit"
            disabled={pending}
            className="w-full min-h-[48px] rounded-2xl hero-gradient text-white text-sm font-bold shadow-md disabled:opacity-60"
          >
            {pending ? "Menyimpan..." : editingCat ? "Simpan Perubahan" : "Simpan Kategori"}
          </button>
        </form>
      </BottomSheet>
    </section>
  );
}
