"use client";

import { useState, useTransition } from "react";
import { PiggyBank } from "lucide-react";
import { BottomSheet } from "@/components/ui/BottomSheet";
import { ToastBanner } from "@/components/ui/ToastBanner";
import { AssetsTabPanel } from "@/features/assets/components/AssetsTabPanel";
import { formatIDR } from "@/lib/formatters";
import type { FamilyAssetRow, SavingsGoalRow } from "@/types/database.types";
import { deleteSavingsGoalAction } from "../actions";
import { NewGoalModal } from "./NewGoalModal";
import { SavingsActionDrawer, type SavingsActionType } from "./SavingsActionDrawer";
import { SavingsGoalCard } from "./SavingsGoalCard";
import { SavingsSummaryCard } from "./SavingsSummaryCard";

interface SavingsClientProps {
  initialTab: "goals" | "assets";
  goals: SavingsGoalRow[];
  assets: FamilyAssetRow[];
  mainBalance: number;
  currentYear: number;
  currentMonth: number;
  todayIso: string;
}

export function SavingsClient({
  initialTab,
  goals,
  assets,
  mainBalance,
  currentYear,
  currentMonth,
  todayIso,
}: SavingsClientProps) {
  const [tab, setTab] = useState<"goals" | "assets">(initialTab);
  const [goalModal, setGoalModal] = useState<{ open: boolean; editGoal: SavingsGoalRow | null }>({
    open: false,
    editGoal: null,
  });
  const [actionModal, setActionModal] = useState<{
    open: boolean;
    type: SavingsActionType;
    goalId: string;
  }>({ open: false, type: "SAVINGS_DEPOSIT", goalId: "" });
  const [deleteGoal, setDeleteGoal] = useState<SavingsGoalRow | null>(null);
  const [toast, setToast] = useState<{ msg: string; variant: "success" | "error" } | null>(null);
  const [isDeleting, startDeleteTransition] = useTransition();

  const totalSavings = goals.reduce((s, g) => s + g.current_amount, 0);
  const totalTarget = goals.reduce((s, g) => s + g.target_amount, 0);

  function showToast(msg: string, variant: "success" | "error" = "success") {
    setToast({ msg, variant });
    setTimeout(() => setToast(null), 3200);
  }

  function handleDeleteConfirm() {
    if (!deleteGoal) return;
    const goalId = deleteGoal.id;
    startDeleteTransition(async () => {
      const res = await deleteSavingsGoalAction(goalId);
      setDeleteGoal(null);
      if (res.error) showToast(res.error, "error");
      else if (res.success) showToast(res.success, "success");
    });
  }

  function switchTab(next: "goals" | "assets") {
    setTab(next);
    window.history.replaceState(null, "", `/savings?tab=${next}`);
  }

  return (
    <div className="space-y-3.5">
      {toast && <ToastBanner message={toast.msg} variant={toast.variant} />}

      <div className="bg-slate-200/70 p-1 rounded-2xl grid grid-cols-2 gap-1">
        <button
          type="button"
          onClick={() => switchTab("goals")}
          className={`min-h-[44px] rounded-xl text-xs font-bold transition active:scale-95 ${
            tab === "goals" ? "bg-white text-[#0F2854] shadow-sm" : "text-slate-600"
          }`}
        >
          Target Tabungan
        </button>
        <button
          type="button"
          onClick={() => switchTab("assets")}
          className={`min-h-[44px] rounded-xl text-xs font-bold transition active:scale-95 ${
            tab === "assets" ? "bg-white text-[#0F2854] shadow-sm" : "text-slate-600"
          }`}
        >
          Aset Keluarga
        </button>
      </div>

      {tab === "assets" ? (
        <AssetsTabPanel assets={assets} todayIso={todayIso} onToast={showToast} />
      ) : (
        <>
          <SavingsSummaryCard
            totalSavings={totalSavings}
            totalTarget={totalTarget}
            mainBalance={mainBalance}
            onNewGoal={() => setGoalModal({ open: true, editGoal: null })}
          />

          {goals.length > 0 ? (
            <section className="grid grid-cols-1 md:grid-cols-2 gap-3 md:gap-4">
              {goals.map((goal) => (
                <SavingsGoalCard
                  key={goal.id}
                  goal={goal}
                  currentYear={currentYear}
                  currentMonth={currentMonth}
                  todayIso={todayIso}
                  onEdit={(g) => setGoalModal({ open: true, editGoal: g })}
                  onDelete={(g) => setDeleteGoal(g)}
                  onAction={(type, goalId) => setActionModal({ open: true, type, goalId })}
                />
              ))}
            </section>
          ) : (
            <div className="bg-white rounded-2xl border border-slate-200 p-8 text-center space-y-2">
              <div className="w-11 h-11 rounded-2xl bg-sky-50 text-[#1C4D8D] mx-auto flex items-center justify-center">
                <PiggyBank className="w-5 h-5" />
              </div>
              <p className="text-xs font-bold text-slate-800">Belum Ada Target Tabungan</p>
              <p className="text-[11px] text-slate-500">
                Buat target tabungan seperti Dana Darurat atau Biaya Sekolah.
              </p>
            </div>
          )}
        </>
      )}

      <NewGoalModal
        open={goalModal.open}
        editGoal={goalModal.editGoal}
        onClose={() => setGoalModal({ open: false, editGoal: null })}
        onSuccess={showToast}
      />
      <SavingsActionDrawer
        open={actionModal.open}
        onClose={() => setActionModal((prev) => ({ ...prev, open: false }))}
        actionType={actionModal.type}
        initialGoalId={actionModal.goalId}
        goals={goals}
        mainBalance={mainBalance}
        todayIso={todayIso}
        onSuccess={showToast}
      />

      <BottomSheet
        open={Boolean(deleteGoal)}
        onClose={() => !isDeleting && setDeleteGoal(null)}
        title="Hapus Target Tabungan?"
      >
        {deleteGoal && (
          <div className="space-y-4">
            <p className="text-xs text-slate-600 leading-relaxed">
              Target <b className="text-slate-900">{deleteGoal.name}</b> akan dihapus dari daftar aktif.
            </p>
            {deleteGoal.current_amount > 0 && (
              <div className="rounded-xl bg-amber-50 border border-amber-200 px-3 py-2.5 text-xs text-amber-900">
                Sisa saldo <b>{formatIDR(deleteGoal.current_amount)}</b> akan otomatis dikembalikan ke{" "}
                <b>Saldo Utama</b>.
              </div>
            )}
            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                disabled={isDeleting}
                onClick={() => setDeleteGoal(null)}
                className="min-h-[44px] rounded-xl border border-slate-200 text-xs font-bold text-slate-700 hover:bg-slate-50 transition"
              >
                Batal
              </button>
              <button
                type="button"
                disabled={isDeleting}
                onClick={handleDeleteConfirm}
                className="min-h-[44px] rounded-xl bg-rose-600 hover:bg-rose-700 text-xs font-bold text-white active:scale-95 disabled:opacity-60 transition"
              >
                {isDeleting ? "Menghapus..." : "Ya, Hapus Target"}
              </button>
            </div>
          </div>
        )}
      </BottomSheet>
    </div>
  );
}
