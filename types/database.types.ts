export type TransactionType =
  | "CASH_IN"
  | "CASH_OUT"
  | "SAVINGS_DEPOSIT"
  | "SAVINGS_WITHDRAW"
  | "SAVINGS_EXPENSE";

export type CategoryType = "INCOME" | "EXPENSE";
export type GoalStatus = "ACTIVE" | "COMPLETED" | "ARCHIVED";
export type RecurringFrequency = "WEEKLY" | "MONTHLY" | "YEARLY";
export type RecurringMode = "AUTO" | "REMINDER";

export interface ProfileRow {
  id: string;
  full_name: string;
  avatar_url: string | null;
  created_at: string;
}

export interface FamilyRow {
  id: string;
  name: string;
  invite_code: string;
  main_balance: number;
  created_by: string | null;
  created_at: string;
}

export interface CategoryRow {
  id: string;
  family_id: string;
  name: string;
  type: CategoryType;
  icon: string;
  color: string;
  is_archived: boolean;
  created_at: string;
}

export interface SavingsGoalRow {
  id: string;
  family_id: string;
  name: string;
  target_amount: number;
  current_amount: number;
  target_date: string | null;
  icon: string;
  color: string;
  status: GoalStatus;
  created_by: string | null;
  created_at: string;
  updated_at: string;
}

export interface TransactionRow {
  id: string;
  family_id: string;
  type: TransactionType;
  amount: number;
  category_id: string | null;
  savings_goal_id: string | null;
  recurring_id: string | null;
  transaction_date: string;
  note: string | null;
  created_by: string;
  created_at: string;
  updated_at: string;
}

export interface BudgetRow {
  id: string;
  family_id: string;
  category_id: string;
  month: number;
  year: number;
  limit_amount: number;
  created_by: string | null;
  created_at: string;
}

export interface RecurringRow {
  id: string;
  family_id: string;
  title: string;
  type: TransactionType;
  amount: number;
  category_id: string | null;
  savings_goal_id: string | null;
  frequency: RecurringFrequency;
  execution_mode: RecurringMode;
  day_of_month: number | null;
  next_run_date: string;
  last_run_date: string | null;
  is_active: boolean;
  created_by: string;
  created_at: string;
}

export type AssetCategoryType =
  | "GOLD"
  | "VEHICLE"
  | "PROPERTY"
  | "ELECTRONIC"
  | "INVESTMENT"
  | "OTHER";

export interface FamilyAssetRow {
  id: string;
  family_id: string;
  name: string;
  category: AssetCategoryType;
  purchase_price: number;
  purchase_date: string;
  annual_depreciation_pct: number;
  market_value: number | null;
  note: string | null;
  created_by: string | null;
  created_at: string;
  updated_at: string;
}
