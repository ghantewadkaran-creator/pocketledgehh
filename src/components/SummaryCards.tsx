import {
  Activity,
  PiggyBank,
  ReceiptText,
  Wallet,
} from 'lucide-react';
import {WARNING_THRESHOLD_PERCENT} from '../types/budget';
import {clampPercent, formatINR, formatPercent} from '../utils/format';

interface SummaryCardsProps {
  budget: number;
  totalSpent: number;
  expenseCount: number;
  topCategoryLabel: string | null;
  topCategoryAmount: number;
  largestExpenseTitle: string | null;
  largestExpenseAmount: number;
}

/**
 * Reference-inspired gradient KPI tiles with subtle right-side icon watermark
 * and integrated translucent bottom progress track.
 */
export function SummaryCards({
  budget,
  totalSpent,
  expenseCount,
  topCategoryLabel,
  topCategoryAmount,
  largestExpenseTitle,
  largestExpenseAmount,
}: SummaryCardsProps) {
  const remaining = budget - totalSpent;
  const rawUsagePercent = budget > 0 ? (totalSpent / budget) * 100 : 0;
  const clampedUsage = clampPercent(rawUsagePercent);
  const remainingPercent = budget > 0 ? clampPercent((Math.max(0, remaining) / budget) * 100) : 0;
  const savingsRate = budget > 0 ? Math.max(0, (remaining / budget) * 100) : 0;
  const isOverBudget = totalSpent > budget;
  const isAtLimit = totalSpent === budget;
  const isApproaching =
    !isOverBudget && !isAtLimit && rawUsagePercent >= WARNING_THRESHOLD_PERCENT;

  const usageCardGradient = isOverBudget || isAtLimit
    ? 'from-[#E53E5B] via-[#EE5A52] to-[#F47F52]'
    : isApproaching
      ? 'from-[#F59E0B] via-[#F27F4D] to-[#EC5B70]'
      : 'from-[#1FB897] via-[#34C6A3] to-[#63D9B5]';

  const usageStatusText = isOverBudget
    ? 'Over'
    : isAtLimit
      ? 'Limit'
      : isApproaching
        ? 'Near'
        : 'Safe';

  const remainingCardGradient = isOverBudget
    ? 'from-[#DC2626] via-[#E14658] to-[#EC666F]'
    : 'from-[#5A7CFA] via-[#6D6AF8] to-[#8C68F5]';

  return (
    <section aria-label="Budget summary" className="space-y-4">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {/* Budget Card */}
        <article className="kpi-tile relative flex min-h-[138px] flex-col justify-between overflow-hidden rounded-2xl bg-gradient-to-br from-[#D9468F] via-[#C648A4] to-[#9855EB] p-5 text-white">
          <Wallet
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-3 -right-3 h-24 w-24 text-white/15"
            strokeWidth={1.6}
          />
          <div className="relative z-10">
            <p className="text-xs font-medium tracking-wide text-white/90">
              Budget
            </p>
            <p className="mt-2 font-mono text-[28px] font-semibold leading-none tracking-tight tabular-nums">
              {formatINR(budget)}
            </p>
          </div>
          <div className="relative z-10 mt-5 flex items-center gap-3">
            <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-white/30">
              <div className="h-full w-full rounded-full bg-white/95" />
            </div>
            <span className="font-mono text-xs font-semibold tabular-nums text-white/95">
              100%
            </span>
          </div>
        </article>

        {/* Spent Card */}
        <article className="kpi-tile relative flex min-h-[138px] flex-col justify-between overflow-hidden rounded-2xl bg-gradient-to-br from-[#F25C84] via-[#F46F7D] to-[#FA976C] p-5 text-white">
          <ReceiptText
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-3 -right-3 h-24 w-24 text-white/15"
            strokeWidth={1.6}
          />
          <div className="relative z-10">
            <div className="flex items-center justify-between gap-2">
              <p className="text-xs font-medium tracking-wide text-white/90">
                Spent
              </p>
              <span className="font-mono text-[11px] font-medium text-white/85 tabular-nums">
                {expenseCount} {expenseCount === 1 ? 'item' : 'items'}
              </span>
            </div>
            <p className="mt-2 font-mono text-[28px] font-semibold leading-none tracking-tight tabular-nums">
              {formatINR(totalSpent)}
            </p>
          </div>
          <div className="relative z-10 mt-5 flex items-center gap-3">
            <div
              className="h-1.5 flex-1 overflow-hidden rounded-full bg-white/30"
              role="progressbar"
              aria-label="Spent ratio"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={Math.round(clampedUsage)}
            >
              <div
                className="h-full rounded-full bg-white/95 transition-all duration-300 ease-out"
                style={{width: `${clampedUsage}%`}}
              />
            </div>
            <span className="font-mono text-xs font-semibold tabular-nums text-white/95">
              {formatPercent(rawUsagePercent)}
            </span>
          </div>
        </article>

        {/* Remaining Card */}
        <article
          className={`kpi-tile relative flex min-h-[138px] flex-col justify-between overflow-hidden rounded-2xl bg-gradient-to-br p-5 text-white ${remainingCardGradient}`}
        >
          <PiggyBank
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-3 -right-3 h-24 w-24 text-white/15"
            strokeWidth={1.6}
          />
          <div className="relative z-10">
            <div className="flex items-center justify-between gap-2">
              <p className="text-xs font-medium tracking-wide text-white/90">
                Remaining
              </p>
              {isOverBudget && (
                <span className="font-mono text-[11px] font-semibold text-white">
                  Over
                </span>
              )}
            </div>
            <p className="mt-2 font-mono text-[28px] font-semibold leading-none tracking-tight tabular-nums">
              {isOverBudget ? `−${formatINR(Math.abs(remaining))}` : formatINR(remaining)}
            </p>
          </div>
          <div className="relative z-10 mt-5 flex items-center gap-3">
            <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-white/30">
              <div
                className="h-full rounded-full bg-white/95 transition-all duration-300 ease-out"
                style={{width: `${remainingPercent}%`}}
              />
            </div>
            <span className="font-mono text-xs font-semibold tabular-nums text-white/95">
              {formatPercent(savingsRate)}
            </span>
          </div>
        </article>

        {/* Usage Card */}
        <article
          className={`kpi-tile relative flex min-h-[138px] flex-col justify-between overflow-hidden rounded-2xl bg-gradient-to-br p-5 text-white ${usageCardGradient}`}
        >
          <Activity
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-3 -right-3 h-24 w-24 text-white/15"
            strokeWidth={1.6}
          />
          <div className="relative z-10">
            <div className="flex items-center justify-between gap-2">
              <p className="text-xs font-medium tracking-wide text-white/90">
                Usage
              </p>
              <span className="text-[11px] font-semibold text-white/95">
                {usageStatusText}
              </span>
            </div>
            <p className="mt-2 font-mono text-[28px] font-semibold leading-none tracking-tight tabular-nums">
              {formatPercent(rawUsagePercent)}
            </p>
          </div>
          <div className="relative z-10 mt-5 flex items-center gap-3">
            <div
              className="h-1.5 flex-1 overflow-hidden rounded-full bg-white/30"
              role="progressbar"
              aria-label="Overall monthly budget usage"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={Math.round(clampedUsage)}
              aria-valuetext={`${formatPercent(rawUsagePercent)} used`}
            >
              <div
                className="h-full rounded-full bg-white/95 transition-all duration-300 ease-out"
                style={{width: `${clampedUsage}%`}}
              />
            </div>
            <span className="font-mono text-xs font-semibold tabular-nums text-white/95">
              {formatPercent(clampedUsage)}
            </span>
          </div>
        </article>
      </div>

      {/* Minimal sharp quick strip */}
      <div className="surface-card grid grid-cols-1 divide-y divide-slate-200/60 dark:divide-white/10 rounded-2xl px-5 py-1 sm:grid-cols-3 sm:divide-x sm:divide-y-0 sm:px-6">
        <div className="flex items-center justify-between gap-3 py-3 sm:pr-6">
          <span className="text-xs font-medium text-navy-500 dark:text-[#9A90AC]">Top</span>
          <span className="truncate text-right text-sm font-semibold text-navy-900 dark:text-white tabular-nums">
            {topCategoryLabel && topCategoryAmount > 0
              ? `${topCategoryLabel} · ${formatINR(topCategoryAmount)}`
              : '—'}
          </span>
        </div>

        <div className="flex items-center justify-between gap-3 py-3 sm:px-6">
          <span className="text-xs font-medium text-navy-500 dark:text-[#9A90AC]">Largest</span>
          <span className="truncate text-right text-sm font-semibold text-navy-900 dark:text-white tabular-nums">
            {largestExpenseTitle && largestExpenseAmount > 0
              ? `${largestExpenseTitle} · ${formatINR(largestExpenseAmount)}`
              : '—'}
          </span>
        </div>

        <div className="flex items-center justify-between gap-3 py-3 sm:pl-6">
          <span className="text-xs font-medium text-navy-500 dark:text-[#9A90AC]">Saved</span>
          <span
            className={`text-right font-mono text-sm font-semibold tabular-nums ${
              isOverBudget
                ? 'text-red-700 dark:text-[#FF8A98]'
                : 'text-[#0F8A72] dark:text-[#5CE1B8]'
            }`}
          >
            {isOverBudget ? '0%' : formatPercent(savingsRate)}
          </span>
        </div>
      </div>
    </section>
  );
}
