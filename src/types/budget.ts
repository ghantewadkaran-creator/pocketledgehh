export const CATEGORIES = ['Food', 'Travel', 'Education', 'Others'] as const;

export type Category = (typeof CATEGORIES)[number];

export type FilterOption = 'All' | Category;

export const MONTHLY_BUDGET = 5000;

export const WARNING_THRESHOLD_PERCENT = 80;

export interface Expense {
  id: string;
  title: string;
  amount: number;
  category: Category;
  date: string; // YYYY-MM-DD
}

export interface CategoryMeta {
  label: Category;
  description: string;
  barClass: string;
  softBgClass: string;
  iconColorClass: string;
  swatchColor: string;
}

export interface ToastMessage {
  id: number;
  title: string;
  detail?: string;
  tone: 'success' | 'neutral' | 'warning';
}
