"use client";

import { AlertCircle, CheckCircle2, Info } from "lucide-react";

interface ToastBannerProps {
  message: string | null;
  variant?: "success" | "error" | "info";
}

export function ToastBanner({ message, variant = "success" }: ToastBannerProps) {
  if (!message) return null;

  const styles = {
    success: "bg-slate-900 text-white border-slate-700",
    error: "bg-rose-600 text-white border-rose-500",
    info: "bg-[#1C4D8D] text-white border-[#4988C4]",
  }[variant];

  const Icon = variant === "error" ? AlertCircle : variant === "info" ? Info : CheckCircle2;

  return (
    <div
      role="status"
      className={`animate-toast px-3.5 py-2.5 rounded-2xl border shadow-sm flex items-center gap-2.5 text-xs font-medium ${styles}`}
    >
      <Icon className="w-4 h-4 shrink-0" />
      <span className="flex-1 leading-snug">{message}</span>
    </div>
  );
}
