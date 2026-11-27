export default function DashboardLoading() {
  return (
    <div className="space-y-4 animate-pulse">
      <div className="h-48 rounded-[26px] bg-slate-200/80" />
      <div className="grid grid-cols-3 gap-2.5">
        <div className="h-20 rounded-2xl bg-slate-200/70" />
        <div className="h-20 rounded-2xl bg-slate-200/70" />
        <div className="h-20 rounded-2xl bg-slate-200/70" />
      </div>
      <div className="space-y-2">
        <div className="h-16 rounded-2xl bg-slate-200/70" />
        <div className="h-16 rounded-2xl bg-slate-200/70" />
        <div className="h-16 rounded-2xl bg-slate-200/70" />
      </div>
    </div>
  );
}
