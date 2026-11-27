"use client";

import { useState } from "react";
import { PiggyBank } from "lucide-react";
import { ToastBanner } from "@/components/ui/ToastBanner";
import type { SavingsGoalRow } from "@/types/database.types";
import { NewGoalModal } from "./NewGoalModal";
import { SavingsActionDrawer, type SavingsActionType } from "./SavingsActionDrawer";
import { SavingsGoalCard } from "./SavingsGoalCard";
import { SavingsSummaryCard } from "./SavingsSummaryCard";

interface SavingsClientProps {
  goals: SavingsGoalRow[];
  mainBalance: number;
  currentYear: number;
  currentMonth: number;
  todayIso: string;
}

export function SavingsClient({
  goals,
  mainBalance,
  currentYear,
  currentMonth,
  todayIso,
}: SavingsClientProps) {
  const [goalModal, setGoalModal] = useState<{ open: boolean; editGoal: SavingsGoalRow | null }>({
    open: false,
    editGoal: null,
  });
  const [actionModal, setActionModal] = useState<{
    open: boolean;
    type: SavingsActionType;
    goalId: string;
  }>({ open: false, type: "SAVINGS_DEPOSIT", goalId: "" });
  const [toast, setToast] = useState<string | null>(null);

  const totalSavings = goals.reduce((s, g) => s + g.current_amount, 0);
  const totalTarget = goals.reduce((s, g) => s + g.target_amount, 0);

  function showToast(msg: string) {
    setToast(msg);
    setTimeout(() => setToast(null), 3200);
  }

  return (
    <div className="space-y-3.5">
      {toast && <ToastBanner message={toast} variant="success" />}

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
    </div>
  );
}
