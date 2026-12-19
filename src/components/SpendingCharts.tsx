import {useMemo, useState} from 'react';
import {
  BarChart3,
  CalendarDays,
  PieChart,
  Receipt,
  Sparkles,
  Wallet,
} from 'lucide-react';
import {
  CATEGORIES,
  MONTHLY_BUDGET,
  type Category,
  type Expense,
  type FilterOption,
} from '../types/budget';
import {CATEGORY_META} from '../data/sampleExpenses';
import {
  clampPercent,
  formatINR,
  formatPercent,
  formatShortDate,
} from '../utils/format';
import {CategoryIcon} from './CategoryIcon';

interface SpendingChartsProps {
  expenses: Expense[];
  categoryTotals: Record<Category, number>;
  budget: number;
  totalSpent: number;
  activeFilter: FilterOption;
  isDark: boolean;
  onSelectCategory: (category: FilterOption) => void;
}

const DAYS_IN_MONTH = 31;
const REFERENCE_DAY = 18;

const CATEGORY_HEX: Record<Category, string> = {
  Food: '#22B89A',
  Education: '#D9468F',
  Travel: '#5B7CFA',
  Others: '#F46482',
};

/**
 * Simple, student-friendly Insights section:
 * 1. Four clear everyday budget parameters (Safe per day, Avg expense, Biggest category, Largest spend)
 * 2. Simple sorted horizontal category bars (click to filter)
 * 3. Clean single-ring Budget Split Donut (Spent vs Remaining)
 * 4. Simple vertical bars for your recent spending days with values right above each bar
 */
export function SpendingCharts({
  expenses,
  categoryTotals,
  budget,
  totalSpent,
  activeFilter,
  isDark,
  onSelectCategory,
}: SpendingChartsProps) {
  const [hoveredCat, setHoveredCat] = useState<Category | null>(null);
  const [activeBarDate, setActiveBarDate] = useState<string | null>(null);

  const effectiveBudget = budget > 0 ? budget : MONTHLY_BUDGET;
  const remaining = effectiveBudget - totalSpent;
  const isOverBudget = totalSpent > effectiveBudget;
  const rawUsagePercent =
    effectiveBudget > 0 ? (totalSpent / effectiveBudget) * 100 : 0;
  const clampedUsage = clampPercent(rawUsagePercent);

  const daysLeft = useMemo(() => {
    const dayNumbers = expenses
      .map((item) => Number(item.date.split('-')[2]))
      .filter((day) => Number.isFinite(day) && day >= 1 && day <= DAYS_IN_MONTH);
    const currentDay = Math.max(REFERENCE_DAY, ...(dayNumbers.length ? dayNumbers : [REFERENCE_DAY]));
    return Math.max(0, DAYS_IN_MONTH - currentDay);
  }, [expenses]);

  const safePerDay =
    isOverBudget || daysLeft <= 0 ? 0 : Math.floor(Math.max(0, remaining) / daysLeft);
  const avgExpense = expenses.length > 0 ? Math.round(totalSpent / expenses.length) : 0;

  // Categories sorted highest spend first for instant readability
  const sortedCategories = useMemo(
    () =>
      [...CATEGORIES].sort(
        (a, b) => categoryTotals[b] - categoryTotals[a],
      ),
    [categoryTotals],
  );

  const topCategory = sortedCategories[0];
  const topCategoryAmount = categoryTotals[topCategory];
  const topCategoryShare =
    totalSpent > 0 ? (topCategoryAmount / totalSpent) * 100 : 0;

  const largestExpense = useMemo(() => {
    if (expenses.length === 0) {
      return null;
    }
    return expenses.reduce((best, item) =>
      item.amount > best.amount ? item : best,
    );
  }, [expenses]);

  // Recent 6 spending dates as clean vertical bars (chronological left -> right)
  const recentDays = useMemo(() => {
    const map = new Map<string, {date: string; total: number; count: number}>();
    for (const item of expenses) {
      const existing = map.get(item.date) ?? {date: item.date, total: 0, count: 0};
      existing.total = Math.round((existing.total + item.amount) * 100) / 100;
      existing.count += 1;
      map.set(item.date, existing);
    }
    return Array.from(map.values())
      .sort((a, b) => b.date.localeCompare(a.date))
      .slice(0, 6)
      .reverse();
  }, [expenses]);

  const maxRecentTotal = useMemo(
    () => Math.max(...recentDays.map((d) => d.total), 1),
    [recentDays],
  );

  // Simple single-ring donut geometry (Spent vs Remaining)
  const donutSize = 180;
  const strokeW = 20;
  const radius = (donutSize - strokeW) / 2;
  const circumference = 2 * Math.PI * radius;
  const spentArcLength = (clampedUsage / 100) * circumference;

  const categorySlices = useMemo(() => {
    if (totalSpent <= 0) {
      return [];
    }
    let offset = 0;
    return sortedCategories
      .filter((cat) => categoryTotals[cat] > 0)
      .map((cat) => {
        const share = categoryTotals[cat] / effectiveBudget;
        const clampedShare = Math.min(share, Math.max(0, 1 - offset / circumference));
        const length = clampedShare * circumference;
        const slice = {
          category: cat,
          length,
          offset,
          color: CATEGORY_HEX[cat],
        };
        offset += length;
        return slice;
      });
  }, [categoryTotals, circumference, effectiveBudget, sortedCategories, totalSpent]);

  const focusedCategory =
    hoveredCat ?? (activeFilter !== 'All' ? activeFilter : null);

  const selectedDayInfo =
    recentDays.find((d) => d.date === activeBarDate) ?? null;

  return (
    <section
      id="insights"
      aria-labelledby="insights-heading"
      className="section-backdrop scroll-mt-24 rounded-3xl p-5 sm:p-7 lg:p-8"
    >
      {/* Section Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2
            id="insights-heading"
            className="text-xl font-bold tracking-tight text-navy-900 dark:text-white sm:text-2xl"
          >
            Insights
          </h2>
          <p className="mt-1 text-xs text-navy-600 dark:text-[#BEB5CC] sm:text-sm">
            Simple overview of where your money goes
          </p>
        </div>

        {activeFilter !== 'All' && (
          <button
            type="button"
            onClick={() => onSelectCategory('All')}
            className="btn-press rounded-full bg-white px-3.5 py-1.5 text-xs font-semibold text-navy-700 shadow-xs ring-1 ring-slate-200 hover:text-navy-900 dark:bg-[#241C35] dark:text-[#F5F2F8] dark:ring-white/12 cursor-pointer"
          >
            Filter: {activeFilter} ×
          </button>
        )}
      </div>

      {/* 1. Simple Everyday Budget Parameters (replaces complex heatmap) */}
      <div className="mt-6 grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
        <div className="surface-card rounded-2xl p-4">
          <div className="flex items-center justify-between text-xs font-medium text-navy-500 dark:text-[#9A90AC]">
            <span>Safe per day</span>
            <CalendarDays className="h-4 w-4 text-[#22B89A] dark:text-[#5CE1B8]" aria-hidden="true" />
          </div>
          <p className="mt-2 font-mono text-2xl font-bold text-navy-900 dark:text-white tabular-nums">
            {formatINR(safePerDay)}
          </p>
          <p className="mt-1 text-xs text-navy-500 dark:text-[#9A90AC] tabular-nums">
            {daysLeft > 0 ? `${daysLeft} days left in Dec` : 'Month ending'}
          </p>
        </div>

        <div className="surface-card rounded-2xl p-4">
          <div className="flex items-center justify-between text-xs font-medium text-navy-500 dark:text-[#9A90AC]">
            <span>Average expense</span>
            <Receipt className="h-4 w-4 text-[#5B7CFA] dark:text-[#99B2FF]" aria-hidden="true" />
          </div>
          <p className="mt-2 font-mono text-2xl font-bold text-navy-900 dark:text-white tabular-nums">
            {formatINR(avgExpense)}
          </p>
          <p className="mt-1 text-xs text-navy-500 dark:text-[#9A90AC] tabular-nums">
            Across {expenses.length} {expenses.length === 1 ? 'entry' : 'entries'}
          </p>
        </div>

        <button
          type="button"
          onClick={() =>
            topCategoryAmount > 0 &&
            onSelectCategory(activeFilter === topCategory ? 'All' : topCategory)
          }
          className="surface-card surface-card-interactive rounded-2xl p-4 text-left cursor-pointer"
        >
          <div className="flex items-center justify-between text-xs font-medium text-navy-500 dark:text-[#9A90AC]">
            <span>Top category</span>
            <PieChart className="h-4 w-4 text-[#D9468F] dark:text-[#F48CC1]" aria-hidden="true" />
          </div>
          <p className="mt-2 text-2xl font-bold tracking-tight text-navy-900 dark:text-white">
            {topCategoryAmount > 0 ? topCategory : '—'}
          </p>
          <p className="mt-1 text-xs text-navy-500 dark:text-[#9A90AC] tabular-nums">
            {topCategoryAmount > 0
              ? `${formatINR(topCategoryAmount)} · ${formatPercent(topCategoryShare)} of spend`
              : 'No expenses yet'}
          </p>
        </button>

        <div className="surface-card rounded-2xl p-4">
          <div className="flex items-center justify-between text-xs font-medium text-navy-500 dark:text-[#9A90AC]">
            <span>Biggest purchase</span>
            <Sparkles className="h-4 w-4 text-[#F46482] dark:text-[#FFA28A]" aria-hidden="true" />
          </div>
          <p className="mt-2 font-mono text-2xl font-bold text-navy-900 dark:text-white tabular-nums">
            {largestExpense ? formatINR(largestExpense.amount) : '₹0'}
          </p>
          <p className="mt-1 truncate text-xs text-navy-500 dark:text-[#9A90AC]">
            {largestExpense ? largestExpense.title : 'Nothing logged'}
          </p>
        </div>
      </div>

      {/* 2. Simple Charts Row: Horizontal Category Bars + Clean Donut */}
      <div className="mt-5 grid grid-cols-1 items-stretch gap-5 lg:grid-cols-12">
        {/* Simple Category Comparison Bars */}
        <article className="surface-card flex flex-col justify-between rounded-2xl p-5 sm:p-6 lg:col-span-7">
          <div className="flex items-baseline justify-between gap-2">
            <div>
              <h3 className="text-base font-semibold tracking-tight text-navy-900 dark:text-white">
                Spending by category
              </h3>
              <p className="mt-0.5 text-xs text-navy-500 dark:text-[#9A90AC]">
                Tap any category to filter your expenses
              </p>
            </div>
            <span className="font-mono text-xs font-semibold text-navy-700 dark:text-[#BEB5CC] tabular-nums">
              {formatINR(totalSpent)}
            </span>
          </div>

          <div className="mt-5 space-y-3.5">
            {sortedCategories.map((cat) => {
              const meta = CATEGORY_META[cat];
              const amount = categoryTotals[cat];
              const shareOfSpent =
                totalSpent > 0 ? (amount / totalSpent) * 100 : 0;
              const isSelected = activeFilter === cat;

              return (
                <button
                  key={cat}
                  type="button"
                  onMouseEnter={() => setHoveredCat(cat)}
                  onMouseLeave={() => setHoveredCat(null)}
                  onClick={() => onSelectCategory(isSelected ? 'All' : cat)}
                  aria-pressed={isSelected}
                  className={`row-press group -mx-2 block w-[calc(100%+1rem)] rounded-xl px-2 py-2 text-left cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D9468F]/35 ${
                    isSelected
                      ? 'bg-[#FDF0F6] dark:bg-[#D9468F]/16'
                      : 'hover:bg-[#FAF5F8] dark:hover:bg-white/6'
                  }`}
                >
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2.5">
                      <span
                        className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${meta.softBgClass} ${meta.iconColorClass}`}
                      >
                        <CategoryIcon category={cat} className="h-4 w-4" />
                      </span>
                      <span className="text-sm font-semibold text-navy-900 dark:text-white">
                        {meta.label}
                      </span>
                      {isSelected && (
                        <span className="text-[11px] font-semibold text-[#B83276] dark:text-[#F48CC1]">
                          Active
                        </span>
                      )}
                    </div>

                    <div className="flex items-baseline gap-2 tabular-nums">
                      <span className="font-mono text-sm font-semibold text-navy-900 dark:text-white">
                        {formatINR(amount)}
                      </span>
                      <span className="w-10 text-right font-mono text-xs text-navy-500 dark:text-[#9A90AC]">
                        {formatPercent(shareOfSpent)}
                      </span>
                    </div>
                  </div>

                  <div className="mt-2 h-3 w-full overflow-hidden rounded-full bg-[#F3EDF2] dark:bg-white/10">
                    <div
                      className={`h-full rounded-full transition-all duration-300 ease-out ${meta.barClass}`}
                      style={{
                        width: `${amount > 0 ? Math.max(4, clampPercent(shareOfSpent)) : 0}%`,
                      }}
                    />
                  </div>
                </button>
              );
            })}
          </div>
        </article>

        {/* Simple Single-Ring Budget Split Donut */}
        <article className="surface-card flex flex-col justify-between rounded-2xl p-5 sm:p-6 lg:col-span-5">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h3 className="text-base font-semibold tracking-tight text-navy-900 dark:text-white">
                Budget split
              </h3>
              <p className="mt-0.5 text-xs text-navy-500 dark:text-[#9A90AC]">
                Used vs remaining this month
              </p>
            </div>
            <Wallet className="h-4 w-4 text-navy-500 dark:text-[#9A90AC]" aria-hidden="true" />
          </div>

          <div className="relative mx-auto my-5 flex h-[180px] w-[180px] items-center justify-center">
            <svg
              viewBox={`0 0 ${donutSize} ${donutSize}`}
              className="h-full w-full -rotate-90"
              role="img"
              aria-label={`${formatPercent(rawUsagePercent)} of monthly budget used`}
            >
              {/* Unspent track */}
              <circle
                cx={donutSize / 2}
                cy={donutSize / 2}
                r={radius}
                fill="none"
                stroke={isDark ? 'rgba(255,255,255,0.1)' : '#F1E8EE'}
                strokeWidth={strokeW}
              />

              {/* Category segments inside the single clean ring */}
              {isOverBudget ? (
                <circle
                  cx={donutSize / 2}
                  cy={donutSize / 2}
                  r={radius}
                  fill="none"
                  stroke="#E53E5B"
                  strokeWidth={strokeW}
                  strokeDasharray={`${spentArcLength} ${circumference}`}
                  strokeLinecap="round"
                />
              ) : (
                categorySlices.map((slice) => {
                  const isDimmed =
                    focusedCategory !== null && focusedCategory !== slice.category;
                  return (
                    <circle
                      key={slice.category}
                      cx={donutSize / 2}
                      cy={donutSize / 2}
                      r={radius}
                      fill="none"
                      stroke={slice.color}
                      strokeWidth={
                        focusedCategory === slice.category ? strokeW + 3 : strokeW
                      }
                      strokeDasharray={`${Math.max(slice.length - 2, 2)} ${circumference}`}
                      strokeDashoffset={-slice.offset}
                      className="cursor-pointer transition-all duration-200"
                      style={{opacity: isDimmed ? 0.28 : 1}}
                      onMouseEnter={() => setHoveredCat(slice.category)}
                      onMouseLeave={() => setHoveredCat(null)}
                      onClick={() =>
                        onSelectCategory(
                          activeFilter === slice.category ? 'All' : slice.category,
                        )
                      }
                    />
                  );
                })
              )}
            </svg>

            <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
              <span className="text-[11px] font-medium text-navy-500 dark:text-[#9A90AC]">
                {focusedCategory ? focusedCategory : 'Used'}
              </span>
              <span className="font-mono text-2xl font-bold text-navy-900 dark:text-white tabular-nums">
                {focusedCategory
                  ? formatINR(categoryTotals[focusedCategory])
                  : formatPercent(rawUsagePercent)}
              </span>
              <span className="text-[11px] text-navy-500 dark:text-[#9A90AC] tabular-nums">
                {focusedCategory
                  ? `${formatPercent((categoryTotals[focusedCategory] / effectiveBudget) * 100)} of budget`
                  : `of ${formatINR(effectiveBudget)}`}
              </span>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 border-t border-slate-100 pt-4 text-xs dark:border-white/10">
            <div className="rounded-xl bg-[#FAF4F8] px-3 py-2.5 dark:bg-white/5">
              <p className="text-navy-500 dark:text-[#9A90AC]">Spent</p>
              <p className="mt-0.5 font-mono text-sm font-bold text-navy-900 dark:text-white tabular-nums">
                {formatINR(totalSpent)}
              </p>
            </div>
            <div className="rounded-xl bg-[#FAF4F8] px-3 py-2.5 dark:bg-white/5">
              <p className="text-navy-500 dark:text-[#9A90AC]">
                {isOverBudget ? 'Over by' : 'Remaining'}
              </p>
              <p
                className={`mt-0.5 font-mono text-sm font-bold tabular-nums ${
                  isOverBudget
                    ? 'text-[#D63653] dark:text-[#FF8A98]'
                    : 'text-[#0F8A72] dark:text-[#5CE1B8]'
                }`}
              >
                {formatINR(Math.abs(remaining))}
              </p>
            </div>
          </div>
        </article>
      </div>

      {/* 3. Simple Recent Spending Days Bar Chart (easy to read at a glance) */}
      <article className="surface-card mt-5 rounded-2xl p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#D9468F]/12 text-[#B83276] dark:bg-[#D9468F]/20 dark:text-[#F48CC1]">
              <BarChart3 className="h-4 w-4" aria-hidden="true" />
            </span>
            <div>
              <h3 className="text-base font-semibold tracking-tight text-navy-900 dark:text-white">
                Recent spending days
              </h3>
              <p className="text-xs text-navy-500 dark:text-[#9A90AC] tabular-nums">
                {selectedDayInfo
                  ? `${formatShortDate(selectedDayInfo.date)} · ${formatINR(selectedDayInfo.total)} across ${selectedDayInfo.count} ${selectedDayInfo.count === 1 ? 'item' : 'items'}`
                  : 'Total spent on your latest active dates'}
              </p>
            </div>
          </div>
          {recentDays.length > 0 && (
            <span className="font-mono text-xs font-medium text-navy-500 dark:text-[#9A90AC] tabular-nums">
              Highest: {formatINR(maxRecentTotal)}
            </span>
          )}
        </div>

        {recentDays.length === 0 ? (
          <p className="mt-6 rounded-xl bg-[#FAF5F8] py-8 text-center text-sm text-navy-500 dark:bg-white/5 dark:text-[#9A90AC]">
            Add an expense to see daily bars here
          </p>
        ) : (
          <div className="mt-6 grid grid-cols-3 gap-3 sm:grid-cols-6 sm:gap-4">
            {recentDays.map((day) => {
              const heightPct = Math.max(12, Math.round((day.total / maxRecentTotal) * 100));
              const isSelected = activeBarDate === day.date;
              const isPeak = day.total === maxRecentTotal;

              return (
                <button
                  key={day.date}
                  type="button"
                  onMouseEnter={() => setActiveBarDate(day.date)}
                  onMouseLeave={() => setActiveBarDate(null)}
                  onClick={() =>
                    setActiveBarDate((prev) => (prev === day.date ? null : day.date))
                  }
                  className={`group flex flex-col items-center rounded-xl p-2 transition-colors cursor-pointer ${
                    isSelected
                      ? 'bg-[#FDF0F6] dark:bg-[#D9468F]/16'
                      : 'hover:bg-[#FAF5F8] dark:hover:bg-white/5'
                  }`}
                >
                  <span className="font-mono text-xs font-semibold text-navy-900 dark:text-white tabular-nums">
                    {formatINR(day.total)}
                  </span>

                  <div className="mt-2 flex h-28 w-full max-w-[52px] items-end justify-center rounded-lg bg-[#F5EEF4] p-1 dark:bg-white/8">
                    <div
                      className={`w-full rounded-md transition-all duration-300 ease-out ${
                        isPeak
                          ? 'bg-gradient-to-t from-[#D9468F] to-[#8C68F5]'
                          : 'bg-gradient-to-t from-[#5B7CFA] to-[#7AD7C2] opacity-90 group-hover:opacity-100'
                      }`}
                      style={{height: `${heightPct}%`}}
                    />
                  </div>

                  <span className="mt-2 text-xs font-medium text-navy-600 dark:text-[#BEB5CC] tabular-nums">
                    {formatShortDate(day.date)}
                  </span>
                </button>
              );
            })}
          </div>
        )}
      </article>
    </section>
  );
}
