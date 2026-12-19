import {AlertCircle, AlertTriangle} from 'lucide-react';
import {WARNING_THRESHOLD_PERCENT} from '../types/budget';
import {formatINR, formatPercent} from '../utils/format';

interface BudgetWarningBannerProps {
  budget: number;
  totalSpent: number;
  usagePercent: number;
}

export function BudgetWarningBanner({
  budget,
  totalSpent,
  usagePercent,
}: BudgetWarningBannerProps) {
  if (usagePercent < WARNING_THRESHOLD_PERCENT) {
    return null;
  }

  const remaining = budget - totalSpent;
  const isExceeded = totalSpent > budget;
  const isAtLimit = totalSpent === budget;

  if (isExceeded) {
    const overBy = totalSpent - budget;
    return (
      <div
        role="alert"
        className="flex items-center gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-900 shadow-xs dark:border-red-500/35 dark:bg-[#2B141D] dark:text-[#FFC2C9]"
      >
        <AlertCircle className="h-4 w-4 shrink-0 text-red-600 dark:text-[#FF8A98]" aria-hidden="true" />
        <p className="tabular-nums">
          <span className="font-semibold">Over budget</span>
          <span className="mx-1.5" aria-hidden="true">·</span>
          <span>{formatINR(overBy)} over ({formatPercent(usagePercent)})</span>
        </p>
      </div>
    );
  }

  if (isAtLimit) {
    return (
      <div
        role="alert"
        className="flex items-center gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-900 shadow-xs dark:border-red-500/35 dark:bg-[#2B141D] dark:text-[#FFC2C9]"
      >
        <AlertCircle className="h-4 w-4 shrink-0 text-red-600 dark:text-[#FF8A98]" aria-hidden="true" />
        <p className="tabular-nums">
          <span className="font-semibold">Budget reached</span>
          <span className="mx-1.5" aria-hidden="true">·</span>
          <span>100% used</span>
        </p>
      </div>
    );
  }

  return (
    <div
      role="status"
      className="flex items-center gap-3 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-950 shadow-xs dark:border-amber-500/35 dark:bg-[#2A2013] dark:text-[#FDE68A]"
    >
      <AlertTriangle className="h-4 w-4 shrink-0 text-amber-600 dark:text-[#FBBF24]" aria-hidden="true" />
      <p className="tabular-nums">
        <span className="font-semibold">Near limit</span>
        <span className="mx-1.5" aria-hidden="true">·</span>
        <span>{formatINR(remaining)} left ({formatPercent(usagePercent)})</span>
      </p>
    </div>
  );
}
