import { redirect } from "next/navigation";
import { getCurrentWorkspace } from "@/features/family/queries";
import { getActiveCategories, getTransactions } from "@/features/transactions/queries";
import { TransactionsClient } from "@/features/transactions/components/TransactionsClient";
import { getCurrentPeriodWIB } from "@/lib/formatters";

interface PageProps {
  searchParams: Promise<{
    period?: string;
    type?: string;
    category?: string;
    member?: string;
    q?: string;
    limit?: string;
  }>;
}

export default async function TransactionsPage({ searchParams }: PageProps) {
  const workspace = await getCurrentWorkspace();
  if (!workspace) redirect("/onboarding");

  const sp = await searchParams;
  const periodWib = getCurrentPeriodWIB();
  let year = periodWib.year;
  let month = periodWib.month;

  if (sp.period && /^\d{4}-\d{2}$/.test(sp.period)) {
    const [py, pm] = sp.period.split("-").map(Number);
    year = py;
    month = pm;
  }

  const pageLimit = Math.min(Math.max(Number(sp.limit) || 30, 30), 300);

  const [rawTransactions, categories] = await Promise.all([
    getTransactions(workspace.family.id, {
      year: sp.period === "ALL" ? undefined : year,
      month: sp.period === "ALL" ? undefined : month,
      type: sp.type,
      categoryId: sp.category,
      createdBy: sp.member,
      search: sp.q,
      limit: pageLimit + 1,
    }),
    getActiveCategories(workspace.family.id),
  ]);

  const hasMore = rawTransactions.length > pageLimit;
  const transactions = hasMore ? rawTransactions.slice(0, pageLimit) : rawTransactions;

  return (
    <TransactionsClient
      transactions={transactions}
      hasMore={hasMore}
      currentLimit={pageLimit}
      categories={categories}
      members={workspace.members}
      mainBalance={workspace.family.main_balance}
      activeUserName={workspace.profile.full_name}
      todayIso={periodWib.today}
      currentMonth={month}
      currentYear={year}
      periodLabel={periodWib.label}
    />
  );
}
