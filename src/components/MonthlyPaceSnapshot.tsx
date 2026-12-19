import {CalendarClock, Compass, ShieldCheck, TrendingUp} from 'lucide-react';
import {WARNING_THRESHOLD_PERCENT} from '../types/budget';
import {clampPercent, formatINR, formatPercent} from '../utils/format';

interface MonthlyPaceSnapshotProps {
  budget: number;
  totalSpent: number;
  expenseCount: number;
  daysElapsed?: number;
  daysInMonth?: number;
}

export function MonthlyPaceSnapshot({
  budget,
  totalSpent,
  expenseCount,
  daysElapsed = 18,
  daysInMonth = 31,
}: MonthlyPaceSnapshotProps) {
  const safeElapsed = Math.max(1, Math.min(daysInMonth, daysElapsed));
  const daysLeft = Math.max(0, daysInMonth - safeElapsed);
  const remaining = budget - totalSpent;
  const rawUsagePercent = budget > 0 ? (totalSpent / budget) * 100 : 0;
  const clampedUsage = clampPercent(rawUsagePercent);
  const expectedPacePercent = (safeElapsed / daysInMonth) * 100;

  const dailyAverage = totalSpent / safeElapsed;
  const safeDailyAllowance = daysLeft > 0 ? Math.max(0, remaining) / daysLeft : 0;
  const projectedMonthEnd = Math.round(dailyAverage * daysInMonth);

  const isOverBudget = totalSpent > budget;
  const isProjectedOver = projectedMonthEnd > budget;
  const isNearLimit = rawUsagePercent >= WARNING_THRESHOLD_PERCENT && !isOverBudget;

  const headline = isOverBudget
    ? 'Over budget'
    : isProjectedOver
      ? 'Watch pace'
      : isNearLimit
        ? 'Near limit'
        : 'Steady pace';

  const guidance = isOverBudget
    ? `${formatINR(Math.abs(remaining))} over · ${daysLeft}d left`
    : daysLeft > 0
      ? `${formatINR(Math.floor(safeDailyAllowance))}/day safe · ${daysLeft}d left`
      : `${formatINR(remaining)} left`;

  const statusToneClass = isOverBudget
    ? 'text-red-700 dark:text-[#FF8A98]'
    : isProjectedOver || isNearLimit
      ? 'text-amber-700 dark:text-[#FCD34D]'
      : 'text-[#0F8A72] dark:text-[#5CE1B8]';

  const statusIconColor = isOverBudget
    ? 'text-red-600 dark:text-[#FF8A98]'
    : isProjectedOver || isNearLimit
      ? 'text-amber-600 dark:text-[#FCD34D]'
      : 'text-[#22B89A] dark:text-[#5CE1B8]';

  return (
    <section
      id="pace"
      aria-labelledby="pace-heading"
      className="section-backdrop scroll-mt-24 rounded-3xl p-5 sm:p-7 lg:p-8"
    >
      <div className="surface-card surface-card-interactive overflow-hidden rounded-2xl p-6 sm:p-8 lg:p-9">
        <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12 lg:gap-12">
          <div className="lg:col-span-6">
            <div className="flex items-center gap-2 text-xs font-medium text-navy-600 dark:text-[#BEB5CC]">
              <ShieldCheck className={`h-4 w-4 ${statusIconColor}`} aria-hidden="true" />
              <span className={statusToneClass}>Day {safeElapsed}/{daysInMonth}</span>
            </div>

            <h2
              id="pace-heading"
              className="mt-2.5 text-2xl font-bold tracking-tight text-navy-900 dark:text-white sm:text-3xl"
            >
              {headline}
            </h2>

            <p className="mt-2 text-sm text-navy-600 dark:text-[#BEB5CC] tabular-nums sm:text-base">
              {guidance}
            </p>

            <div className="mt-6 max-w-md">
              <div className="flex items-center justify-between text-xs font-medium text-navy-600 dark:text-[#BEB5CC] tabular-nums">
                <span>Used {formatPercent(rawUsagePercent)}</span>
                <span>Elapsed {formatPercent(expectedPacePercent)}</span>
              </div>
              <div className="relative mt-2 h-2.5 w-full overflow-hidden rounded-full bg-[#F3EDF2] dark:bg-white/10">
                <div
                  className={`h-full rounded-full transition-all duration-300 ease-out ${
                    isOverBudget
                      ? 'bg-gradient-to-r from-[#E53E5B] to-[#F47F52]'
                      : isNearLimit || isProjectedOver
                        ? 'bg-gradient-to-r from-[#F59E0B] to-[#EC5B70]'
                        : 'bg-gradient-to-r from-[#22B89A] to-[#5B7CFA]'
                  }`}
                  style={{width: `${clampedUsage}%`}}
                />
                <span
                  aria-hidden="true"
                  title={`Day ${safeElapsed} of ${daysInMonth}`}
                  className="absolute inset-y-0 w-0.5 bg-navy-900/80 dark:bg-white/90"
                  style={{left: `${clampPercent(expectedPacePercent)}%`}}
                />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 divide-y divide-slate-200/70 dark:divide-white/10 border-t border-slate-200/70 dark:border-white/10 pt-2 sm:grid-cols-3 sm:divide-x sm:divide-y-0 sm:border-t-0 sm:pt-0 lg:col-span-6 lg:grid-cols-1 lg:divide-x-0 lg:divide-y lg:border-l lg:border-t-0 lg:pl-10">
            <div className="flex items-center justify-between gap-4 py-4 sm:flex-col sm:items-start sm:gap-1 sm:px-4 sm:py-2 sm:first:pl-0 lg:flex-row lg:items-center lg:justify-between lg:px-0 lg:py-4">
              <div className="flex items-center gap-2.5 text-sm font-medium text-navy-700 dark:text-[#CFC6DD]">
                <CalendarClock className="h-4 w-4 shrink-0 text-navy-500 dark:text-[#9A90AC]" aria-hidden="true" />
                <span>Daily limit</span>
              </div>
              <p className="font-mono text-xl font-semibold tracking-tight text-navy-900 dark:text-white tabular-nums sm:text-2xl">
                {isOverBudget ? '₹0' : formatINR(Math.floor(safeDailyAllowance))}
              </p>
            </div>

            <div className="flex items-center justify-between gap-4 py-4 sm:flex-col sm:items-start sm:gap-1 sm:px-4 sm:py-2 lg:flex-row lg:items-center lg:justify-between lg:px-0 lg:py-4">
              <div className="flex items-center gap-2.5 text-sm font-medium text-navy-700 dark:text-[#CFC6DD]">
                <TrendingUp className="h-4 w-4 shrink-0 text-navy-500 dark:text-[#9A90AC]" aria-hidden="true" />
                <span>Projected</span>
              </div>
              <p
                className={`font-mono text-xl font-semibold tracking-tight tabular-nums sm:text-2xl ${
                  isProjectedOver
                    ? 'text-amber-700 dark:text-[#FCD34D]'
                    : 'text-[#0F8A72] dark:text-[#5CE1B8]'
                }`}
              >
                {formatINR(projectedMonthEnd)}
              </p>
            </div>

            <div className="flex items-center justify-between gap-4 py-4 sm:flex-col sm:items-start sm:gap-1 sm:px-4 sm:py-2 sm:pr-0 lg:flex-row lg:items-center lg:justify-between lg:px-0 lg:py-4">
              <div className="flex items-center gap-2.5 text-sm font-medium text-navy-700 dark:text-[#CFC6DD]">
                <Compass className="h-4 w-4 shrink-0 text-navy-500 dark:text-[#9A90AC]" aria-hidden="true" />
                <span>Avg entry</span>
              </div>
              <p className="font-mono text-xl font-semibold tracking-tight text-navy-900 dark:text-white tabular-nums sm:text-2xl">
                {expenseCount > 0 ? formatINR(Math.round(totalSpent / expenseCount)) : '₹0'}
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
