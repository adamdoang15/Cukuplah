"use client";

import { useActionState, useState, useTransition } from "react";
import { Landmark, Pencil, Plus, Trash2 } from "lucide-react";
import { BottomSheet } from "@/components/ui/BottomSheet";
import { CurrencyInput } from "@/components/ui/CurrencyInput";
import { ASSET_CATEGORY_META, calcAssetValuation, type AssetCategory } from "@/lib/calculations";
import { formatDateIndo, formatIDR } from "@/lib/formatters";
import type { FamilyAssetRow } from "@/types/database.types";
import {
  createAssetAction,
  deleteAssetAction,
  updateAssetAction,
  type AssetActionResult,
} from "../actions";

interface AssetsTabPanelProps {
  assets: FamilyAssetRow[];
  todayIso: string;
  onToast: (msg: string, variant?: "success" | "error") => void;
}

const initialResult: AssetActionResult = {};

function AssetForm({
  editAsset,
  todayIso,
  onClose,
  onSuccess,
}: {
  editAsset: FamilyAssetRow | null;
  todayIso: string;
  onClose: () => void;
  onSuccess: (msg: string) => void;
}) {
  const isEdit = Boolean(editAsset);
  const [category, setCategory] = useState<AssetCategory>(editAsset?.category ?? "GOLD");
  const [depPct, setDepPct] = useState<string>(
    String(editAsset?.annual_depreciation_pct ?? ASSET_CATEGORY_META[editAsset?.category ?? "GOLD"].defaultDepreciationPct),
  );

  const [state, formAction, pending] = useActionState(
    async (prev: AssetActionResult, formData: FormData) => {
      const action = isEdit ? updateAssetAction : createAssetAction;
      const res = await action(prev, formData);
      if (res.success) {
        onClose();
        onSuccess(res.success);
      }
      return res;
    },
    initialResult,
  );

  return (
    <>
      {state.error && (
        <div className="mb-3 rounded-xl bg-rose-50 border border-rose-200 px-3 py-2 text-xs font-medium text-rose-700">
          {state.error}
        </div>
      )}

      <form action={formAction} className="space-y-3.5">
        {editAsset && <input type="hidden" name="id" value={editAsset.id} />}

        <div>
          <label htmlFor="asset-name" className="text-[11px] font-bold text-slate-600">
            Nama Aset
          </label>
          <input
            id="asset-name"
            name="name"
            type="text"
            required
            defaultValue={editAsset?.name ?? ""}
            placeholder="Misal: Emas Antam 5 gr, Honda Beat"
            className="w-full min-h-[44px] mt-1 px-3 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-800"
          />
        </div>

        <div className="grid grid-cols-2 gap-2.5">
          <div>
            <label htmlFor="asset-cat" className="text-[11px] font-bold text-slate-600">
              Jenis Aset
            </label>
            <select
              id="asset-cat"
              name="category"
              value={category}
              onChange={(e) => {
                const next = e.target.value as AssetCategory;
                setCategory(next);
                if (!isEdit) setDepPct(String(ASSET_CATEGORY_META[next].defaultDepreciationPct));
              }}
              className="w-full min-h-[44px] mt-1 px-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs font-semibold text-slate-800"
            >
              {(Object.keys(ASSET_CATEGORY_META) as AssetCategory[]).map((key) => (
                <option key={key} value={key}>
                  {ASSET_CATEGORY_META[key].label}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="asset-date" className="text-[11px] font-bold text-slate-600">
              Tanggal Beli
            </label>
            <input
              id="asset-date"
              name="purchaseDate"
              type="date"
              required
              defaultValue={editAsset?.purchase_date ?? todayIso}
              className="w-full min-h-[44px] mt-1 px-3 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-800"
            />
          </div>
        </div>

        <div>
          <label htmlFor="asset-price" className="text-[11px] font-bold text-slate-600">
            Harga Beli / Modal Awal (IDR)
          </label>
          <div className="mt-1">
            <CurrencyInput
              id="asset-price"
              name="purchasePrice"
              defaultValue={editAsset?.purchase_price ?? 0}
              placeholder="5.000.000"
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2.5">
          <div>
            <label htmlFor="asset-dep" className="text-[11px] font-bold text-slate-600">
              Penyusutan / Tahun (%)
            </label>
            <input
              id="asset-dep"
              name="annualDepreciationPct"
              type="number"
              min="0"
              max="100"
              step="0.5"
              value={depPct}
              onChange={(e) => setDepPct(e.target.value)}
              className="w-full min-h-[44px] mt-1 px-3 rounded-xl bg-slate-50 border border-slate-200 text-xs font-semibold text-slate-800"
            />
          </div>
          <div>
            <label htmlFor="asset-market" className="text-[11px] font-bold text-slate-600">
              Nilai Pasar (Opsional)
            </label>
            <input
              id="asset-market"
              name="marketValue"
              type="number"
              min="0"
              defaultValue={editAsset?.market_value ?? ""}
              placeholder="Kosong = otomatis"
              className="w-full min-h-[44px] mt-1 px-3 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-800"
            />
          </div>
        </div>

        <div>
          <label htmlFor="asset-note" className="text-[11px] font-bold text-slate-600">
            Catatan (Opsional)
          </label>
          <input
            id="asset-note"
            name="note"
            type="text"
            defaultValue={editAsset?.note ?? ""}
            placeholder="Misal: 5 gram Antam, Plat B 1234 XYZ"
            className="w-full min-h-[44px] mt-1 px-3 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-800"
          />
        </div>

        <button
          type="submit"
          disabled={pending}
          className="w-full min-h-[48px] rounded-2xl hero-gradient text-white text-sm font-bold shadow-md active:scale-[0.98] transition disabled:opacity-60"
        >
          {pending ? "Menyimpan..." : isEdit ? "Simpan Perubahan" : "Simpan Aset"}
        </button>
      </form>
    </>
  );
}

export function AssetsTabPanel({ assets, todayIso, onToast }: AssetsTabPanelProps) {
  const [modal, setModal] = useState<{ open: boolean; editAsset: FamilyAssetRow | null }>({
    open: false,
    editAsset: null,
  });
  const [deleteAsset, setDeleteAsset] = useState<FamilyAssetRow | null>(null);
  const [isDeleting, startDelete] = useTransition();

  const valued = assets.map((a) => ({
    asset: a,
    ...calcAssetValuation({
      purchasePrice: a.purchase_price,
      purchaseDateIso: a.purchase_date,
      annualDepreciationPct: a.annual_depreciation_pct,
      marketValue: a.market_value,
      todayIso,
    }),
  }));

  const totalCurrent = valued.reduce((s, x) => s + x.currentValue, 0);
  const totalPurchase = valued.reduce((s, x) => s + x.asset.purchase_price, 0);
  const totalDelta = totalCurrent - totalPurchase;

  function confirmDelete() {
    if (!deleteAsset) return;
    const id = deleteAsset.id;
    startDelete(async () => {
      const res = await deleteAssetAction(id);
      setDeleteAsset(null);
      if (res.error) onToast(res.error, "error");
      else if (res.success) onToast(res.success, "success");
    });
  }

  return (
    <div className="space-y-3.5">
      <section className="hero-gradient rounded-[22px] p-4 text-white shadow-md space-y-3">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-[11px] font-semibold text-[#BDE8F5]">Estimasi Total Aset Keluarga</p>
            <h2 className="text-2xl font-extrabold tracking-tight mt-0.5">{formatIDR(totalCurrent)}</h2>
            <p className="text-[11px] text-white/80 mt-1">
              Modal beli: {formatIDR(totalPurchase)} •{" "}
              <span className={totalDelta >= 0 ? "text-emerald-300 font-semibold" : "text-amber-200 font-semibold"}>
                {totalDelta >= 0 ? `+${formatIDR(totalDelta)}` : formatIDR(totalDelta)}
              </span>
            </p>
          </div>
          <button
            type="button"
            onClick={() => setModal({ open: true, editAsset: null })}
            className="min-h-[40px] px-3.5 rounded-xl bg-white text-[#0F2854] text-xs font-bold shadow-sm active:scale-95 transition flex items-center gap-1 shrink-0"
          >
            <Plus className="w-3.5 h-3.5" />
            Tambah Aset
          </button>
        </div>
      </section>

      {valued.length > 0 ? (
        <section className="grid grid-cols-1 md:grid-cols-2 gap-3 md:gap-4">
          {valued.map(({ asset, currentValue, delta, isManualMarket }) => {
            const meta = ASSET_CATEGORY_META[asset.category];
            const isGain = delta >= 0;
            return (
              <div key={asset.id} className="bg-white rounded-2xl border border-slate-200/80 p-4 shadow-sm space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <span
                      className="inline-block text-[10px] font-bold px-2 py-0.5 rounded-full mb-1"
                      style={{ backgroundColor: `${meta.color}18`, color: meta.color }}
                    >
                      {meta.label}
                    </span>
                    <h3 className="text-sm font-bold text-slate-900 truncate">{asset.name}</h3>
                    <p className="text-[11px] text-slate-500">
                      Beli {formatDateIndo(asset.purchase_date, todayIso)}
                      {asset.note ? ` • ${asset.note}` : ""}
                    </p>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={() => setModal({ open: true, editAsset: asset })}
                      aria-label={`Edit aset ${asset.name}`}
                      className="w-8 h-8 rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-700 flex items-center justify-center"
                    >
                      <Pencil className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeleteAsset(asset)}
                      aria-label={`Hapus aset ${asset.name}`}
                      className="w-8 h-8 rounded-lg text-slate-400 hover:bg-rose-50 hover:text-rose-600 flex items-center justify-center"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2 bg-slate-50 rounded-xl p-2.5 border border-slate-100">
                  <div>
                    <p className="text-[10px] text-slate-500">
                      {isManualMarket ? "Nilai Pasar" : `Estimasi (-${asset.annual_depreciation_pct}%/thn)`}
                    </p>
                    <p className="text-sm font-extrabold text-slate-900 mt-0.5">{formatIDR(currentValue)}</p>
                  </div>
                  <div>
                    <p className="text-[10px] text-slate-500">Modal: {formatIDR(asset.purchase_price)}</p>
                    <p className={`text-xs font-bold mt-1 ${isGain ? "text-emerald-600" : "text-amber-700"}`}>
                      {isGain ? `+${formatIDR(delta)}` : formatIDR(delta)}
                    </p>
                  </div>
                </div>
              </div>
            );
          })}
        </section>
      ) : (
        <div className="bg-white rounded-2xl border border-slate-200 p-8 text-center space-y-2">
          <div className="w-11 h-11 rounded-2xl bg-sky-50 text-[#1C4D8D] mx-auto flex items-center justify-center">
            <Landmark className="w-5 h-5" />
          </div>
          <p className="text-xs font-bold text-slate-800">Belum Ada Aset Terdaftar</p>
          <p className="text-[11px] text-slate-500">
            Catat emas, kendaraan, properti, atau elektronik keluarga tanpa mencampur Saldo Utama.
          </p>
        </div>
      )}

      <BottomSheet
        open={modal.open}
        onClose={() => setModal({ open: false, editAsset: null })}
        title={modal.editAsset ? "Edit Aset Keluarga" : "Tambah Aset Keluarga"}
      >
        {modal.open && (
          <AssetForm
            key={modal.editAsset?.id ?? "new"}
            editAsset={modal.editAsset}
            todayIso={todayIso}
            onClose={() => setModal({ open: false, editAsset: null })}
            onSuccess={(msg) => onToast(msg, "success")}
          />
        )}
      </BottomSheet>

      <BottomSheet
        open={Boolean(deleteAsset)}
        onClose={() => !isDeleting && setDeleteAsset(null)}
        title="Hapus Aset?"
      >
        {deleteAsset && (
          <div className="space-y-4">
            <p className="text-xs text-slate-600">
              Aset <b className="text-slate-900">{deleteAsset.name}</b> akan dihapus dari daftar aset keluarga (tidak memengaruhi Saldo Utama).
            </p>
            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                disabled={isDeleting}
                onClick={() => setDeleteAsset(null)}
                className="min-h-[44px] rounded-xl border border-slate-200 text-xs font-bold text-slate-700 hover:bg-slate-50 transition"
              >
                Batal
              </button>
              <button
                type="button"
                disabled={isDeleting}
                onClick={confirmDelete}
                className="min-h-[44px] rounded-xl bg-rose-600 hover:bg-rose-700 text-xs font-bold text-white active:scale-95 disabled:opacity-60 transition"
              >
                {isDeleting ? "Menghapus..." : "Ya, Hapus"}
              </button>
            </div>
          </div>
        )}
      </BottomSheet>
    </div>
  );
}
