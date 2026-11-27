import { BrandLogo } from "@/components/ui/BrandLogo";
import { ProfileMenu } from "./ProfileMenu";

interface AppHeaderProps {
  familyName: string;
  periodLabel: string;
  userName: string;
  userInitial: string;
  userColor: string;
  isHead: boolean;
}

export function AppHeader({
  familyName,
  periodLabel,
  userName,
  userInitial,
  userColor,
  isHead,
}: AppHeaderProps) {
  return (
    <header className="bg-white border-b border-slate-200/80 px-4 md:px-6 py-3 flex items-center justify-between shrink-0 z-30">
      <div className="flex items-center gap-2.5 min-w-0 md:hidden">
          <div className="w-9 h-9 rounded-xl hero-gradient flex items-center justify-center shadow-sm shrink-0 text-[#BDE8F5]">
            <BrandLogo className="w-6 h-6" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-1.5">
              <h1 className="text-sm font-bold text-slate-900 truncate">{familyName}</h1>
              <span
                className="w-1.5 h-1.5 rounded-full bg-emerald-500 shrink-0"
                title="Sinkronisasi Aktif"
              />
            </div>
            <p className="text-[11px] font-medium text-slate-500 truncate">
              Cukuplah • {periodLabel}
            </p>
          </div>
        </div>

        <div className="hidden md:block">
          <p className="text-xs font-semibold text-slate-500">Periode Aktif: {periodLabel}</p>
        </div>

        <ProfileMenu
          familyName={familyName}
          userName={userName}
          userInitial={userInitial}
          userColor={userColor}
          isHead={isHead}
        />
    </header>
  );
}
