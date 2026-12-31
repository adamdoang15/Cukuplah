import type { ReactNode } from "react";
import { AppHeader } from "./AppHeader";
import { BottomNav } from "./BottomNav";
import { DesktopSidebar } from "./DesktopSidebar";
import { ServiceWorkerRegister } from "./ServiceWorkerRegister";

interface AppShellProps {
  familyName: string;
  periodLabel: string;
  userName: string;
  userInitial: string;
  userColor: string;
  isHead: boolean;
  children: ReactNode;
}

export function AppShell({
  familyName,
  periodLabel,
  userName,
  userInitial,
  userColor,
  isHead,
  children,
}: AppShellProps) {
  return (
    <div className="h-[100dvh] flex bg-[#F8FAFC] overflow-hidden">
      <ServiceWorkerRegister />
      <DesktopSidebar familyName={familyName} periodLabel={periodLabel} />

      <div className="flex-1 flex flex-col min-w-0 h-full overflow-hidden">
        <AppHeader
          familyName={familyName}
          periodLabel={periodLabel}
          userName={userName}
          userInitial={userInitial}
          userColor={userColor}
          isHead={isHead}
        />
        <main className="flex-1 overflow-y-auto overscroll-y-contain no-scrollbar px-4 py-4 md:px-6 md:py-6">
          <div className="max-w-5xl mx-auto space-y-4 md:space-y-6">{children}</div>
        </main>
        <BottomNav />
      </div>
    </div>
  );
}
