"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { ChevronDown, LogOut, Settings, UserPlus } from "lucide-react";
import { ToastBanner } from "@/components/ui/ToastBanner";
import { logoutAction } from "@/features/family/actions";
import { AddMemberModal } from "@/features/settings/components/AddMemberModal";

interface ProfileMenuProps {
  familyName: string;
  userName: string;
  userInitial: string;
  userColor: string;
  isHead: boolean;
}

export function ProfileMenu({
  familyName,
  userName,
  userInitial,
  userColor,
  isHead,
}: ProfileMenuProps) {
  const [open, setOpen] = useState(false);
  const [addMemberOpen, setAddMemberOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  const shortName = userName.split(" ")[0] || userName;

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", onPointerDown);
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  function handleMemberSuccess(msg: string) {
    setToast(msg);
    setTimeout(() => setToast(null), 3200);
  }

  async function handleLogout() {
    try {
      if ("serviceWorker" in navigator) {
        const reg = await navigator.serviceWorker.getRegistration("/sw.js");
        const sub = await reg?.pushManager.getSubscription();
        if (sub) {
          await fetch("/api/push/subscribe", {
            method: "DELETE",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ endpoint: sub.endpoint }),
          });
          await sub.unsubscribe();
        }
      }
    } catch {
      // Tetap lanjutkan logout meski gagal mencabut push
    }
    await logoutAction();
  }

  return (
    <>
      {toast && (
        <div className="fixed top-4 left-1/2 -translate-x-1/2 z-50 w-[90%] max-w-sm">
          <ToastBanner message={toast} variant="success" />
        </div>
      )}

      <div ref={menuRef} className="relative">
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          aria-expanded={open}
          aria-haspopup="menu"
          className="min-h-[40px] pl-1.5 pr-2.5 py-1 rounded-full border border-slate-200 bg-slate-50 hover:bg-slate-100 active:scale-95 transition flex items-center gap-1.5"
        >
          <span
            className="w-7 h-7 rounded-full text-white text-xs font-bold flex items-center justify-center shrink-0"
            style={{ backgroundColor: userColor }}
          >
            {userInitial}
          </span>
          <span className="text-xs font-semibold text-slate-700 max-w-[100px] truncate">
            {shortName}
          </span>
          <ChevronDown
            className={`w-3.5 h-3.5 text-slate-500 transition-transform ${open ? "rotate-180" : ""}`}
          />
        </button>

        {open && (
          <div
            role="menu"
            className="absolute right-0 mt-2 w-72 bg-white rounded-2xl border border-slate-200/90 shadow-[0_18px_40px_-10px_rgba(15,40,84,0.22)] p-2 z-50 animate-fade-in"
          >
            <div className="flex items-center gap-3 p-2.5 rounded-xl bg-slate-50/80 border border-slate-100">
              <span
                className="w-10 h-10 rounded-full text-white text-sm font-bold flex items-center justify-center shrink-0"
                style={{ backgroundColor: userColor }}
              >
                {userInitial}
              </span>
              <div className="min-w-0">
                <p className="text-sm font-bold text-slate-900 truncate">{userName}</p>
                <p className="text-[11px] text-slate-500 truncate">
                  {isHead ? "Kepala Keluarga" : "Anggota Keluarga"} • {familyName}
                </p>
              </div>
            </div>

            <div className="h-px bg-slate-100 my-1.5" />

            <div className="space-y-0.5">
              <Link
                href="/settings"
                role="menuitem"
                onClick={() => setOpen(false)}
                className="w-full min-h-[44px] px-2.5 rounded-xl hover:bg-slate-100 flex items-center gap-3 text-sm font-semibold text-slate-700 transition"
              >
                <span className="w-8 h-8 rounded-full bg-slate-100 text-slate-700 flex items-center justify-center shrink-0">
                  <Settings className="w-4 h-4" />
                </span>
                <span>Pengaturan</span>
              </Link>

              {isHead && (
                <button
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    setOpen(false);
                    setAddMemberOpen(true);
                  }}
                  className="w-full min-h-[44px] px-2.5 rounded-xl hover:bg-slate-100 flex items-center gap-3 text-sm font-semibold text-slate-700 transition text-left"
                >
                  <span className="w-8 h-8 rounded-full bg-sky-100 text-[#1C4D8D] flex items-center justify-center shrink-0">
                    <UserPlus className="w-4 h-4" />
                  </span>
                  <span>Tambah Anggota</span>
                </button>
              )}

              <button
                type="button"
                role="menuitem"
                onClick={handleLogout}
                className="w-full min-h-[44px] px-2.5 rounded-xl hover:bg-rose-50 flex items-center gap-3 text-sm font-semibold text-rose-600 transition text-left"
              >
                <span className="w-8 h-8 rounded-full bg-rose-100 text-rose-600 flex items-center justify-center shrink-0">
                  <LogOut className="w-4 h-4" />
                </span>
                <span>Keluar</span>
              </button>
            </div>
          </div>
        )}
      </div>

      {isHead && (
        <AddMemberModal
          open={addMemberOpen}
          onClose={() => setAddMemberOpen(false)}
          onSuccess={handleMemberSuccess}
        />
      )}
    </>
  );
}
