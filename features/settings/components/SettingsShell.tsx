"use client";

import { useState } from "react";
import { Lock, Tags, User, Users } from "lucide-react";
import type { CategoryRow } from "@/types/database.types";
import type { FamilyMemberInfo } from "@/features/family/queries";
import { ProfileSettingsCard } from "./ProfileSettingsCard";
import { SecuritySettingsCard } from "./SecuritySettingsCard";
import { FamilyMembersCard } from "./FamilyMembersCard";
import { CategoryManagerCard } from "./CategoryManagerCard";

type SectionKey = "profile" | "security" | "family" | "categories";

const SECTIONS: { id: SectionKey; label: string; desc: string; icon: typeof User }[] = [
  { id: "profile", label: "Profil Saya", desc: "Nama & info akun", icon: User },
  { id: "security", label: "Kata Sandi", desc: "Keamanan akun", icon: Lock },
  { id: "family", label: "Keluarga & Anggota", desc: "Daftar anggota", icon: Users },
  { id: "categories", label: "Kategori", desc: "Kelola kategori", icon: Tags },
];

interface SettingsShellProps {
  fullName: string;
  email: string;
  initial: string;
  color: string;
  isHead: boolean;
  familyName: string;
  members: FamilyMemberInfo[];
  currentUserId: string;
  headUserId: string | null;
  categories: CategoryRow[];
}

export function SettingsShell(props: SettingsShellProps) {
  const [active, setActive] = useState<SectionKey>("profile");

  return (
    <div className="grid grid-cols-1 md:grid-cols-12 gap-4 md:gap-6 items-start">
      <aside className="md:col-span-4 bg-white rounded-2xl border border-slate-200/80 p-2 shadow-sm grid grid-cols-2 md:grid-cols-1 gap-1">
        {SECTIONS.map(({ id, label, desc, icon: Icon }) => {
          const isSelected = active === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => setActive(id)}
              className={`min-h-[48px] px-2.5 py-2 rounded-xl flex items-center gap-2.5 text-left transition ${
                isSelected ? "bg-sky-50 text-[#0F2854]" : "hover:bg-slate-50 text-slate-700"
              }`}
            >
              <span
                className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${
                  isSelected ? "bg-[#1C4D8D] text-white" : "bg-slate-100 text-slate-600"
                }`}
              >
                <Icon className="w-4 h-4" />
              </span>
              <div className="min-w-0">
                <p className="text-xs font-bold truncate">{label}</p>
                <p className="text-[10px] text-slate-500 hidden md:block truncate">{desc}</p>
              </div>
            </button>
          );
        })}
      </aside>

      <div className="md:col-span-8">
        {active === "profile" && (
          <ProfileSettingsCard
            fullName={props.fullName}
            email={props.email}
            initial={props.initial}
            color={props.color}
            isHead={props.isHead}
          />
        )}
        {active === "security" && <SecuritySettingsCard />}
        {active === "family" && (
          <FamilyMembersCard
            familyName={props.familyName}
            members={props.members}
            currentUserId={props.currentUserId}
            headUserId={props.headUserId}
            isHead={props.isHead}
          />
        )}
        {active === "categories" && <CategoryManagerCard categories={props.categories} />}
      </div>
    </div>
  );
}
