import {CATEGORIES, type Category, type FilterOption} from '../types/budget';
import {CATEGORY_META} from '../data/sampleExpenses';
import {clampPercent, formatINR, formatPercent} from '../utils/format';
import {CategoryIcon} from './CategoryIcon';

interface CategoryBreakdownProps {
  categoryTotals: Record<Category, number>;
  categoryCounts: Record<Category, number>;
  budget: number;
  totalSpent: number;
  activeFilter: FilterOption;
  onSelectCategory: (category: FilterOption) => void;
}

export function CategoryBreakdown({
  categoryTotals,
  categoryCounts,
  budget,
  totalSpent,
  activeFilter,
  onSelectCategory,
}: CategoryBreakdownProps) {
  const stackDenominator = Math.max(budget, totalSpent, 1);
  const rawTotalPercent = budget > 0 ? (totalSpent / budget) * 100 : 0;

  return (
    <section
      id="categories"
      aria-labelledby="categories-heading"
      className="surface-card scroll-mt-24 rounded-2xl p-5 sm:p-6"
    >
      <div className="flex items-baseline justify-between gap-2">
        <h2
          id="categories-heading"
          className="text-base font-semibold tracking-tight text-navy-900 dark:text-white"
        >
          Categories
        </h2>
        <span className="font-mono text-xs font-medium text-navy-600 dark:text-[#BEB5CC] tabular-nums">
          {formatPercent(rawTotalPercent)} of {formatINR(budget)}
        </span>
      </div>

      {/* Stacked composition bar (always clamped within 100% width) */}
      <div
        className="mt-5 flex h-3 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-white/10"
        aria-label="Spending distribution across categories"
      >
        {CATEGORIES.map((category) => {
          const amount = categoryTotals[category];
          if (amount <= 0) {
            return null;
          }
          const segmentWidth = clampPercent((amount / stackDenominator) * 100);
          return (
            <div
              key={category}
              title={`${category}: ${formatINR(amount)}`}
              className={`h-full transition-all duration-300 ease-out ${CATEGORY_META[category].barClass}`}
              style={{width: `${segmentWidth}%`}}
            />
          );
        })}
      </div>

      <div className="mt-5 divide-y divide-slate-100 dark:divide-white/8">
        {CATEGORIES.map((category) => {
          const meta = CATEGORY_META[category];
          const amount = categoryTotals[category];
          const count = categoryCounts[category];
          const rawBudgetPercent = budget > 0 ? (amount / budget) * 100 : 0;
          const clampedWidth = clampPercent(rawBudgetPercent);
          const shareOfSpent = totalSpent > 0 ? (amount / totalSpent) * 100 : 0;
          const isSelected = activeFilter === category;
          const isCategoryOverBudget = rawBudgetPercent >= 100;
          const isCategoryHigh = rawBudgetPercent >= 80 && rawBudgetPercent < 100;

          const barFillClass = isCategoryOverBudget
            ? 'bg-red-600'
            : isCategoryHigh
              ? 'bg-amber-500'
              : meta.barClass;

          return (
            <button
              key={category}
              type="button"
              onClick={() => onSelectCategory(isSelected ? 'All' : category)}
              aria-pressed={isSelected}
              className={`row-press group -mx-2.5 flex w-[calc(100%+1.25rem)] flex-col gap-3 rounded-xl px-2.5 py-4 text-left cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D9468F]/35 ${
                isSelected
                  ? 'bg-[#FDF0F6] dark:bg-[#D9468F]/16'
                  : 'hover:bg-[#FAF5F8] dark:hover:bg-white/6'
              }`}
            >
              <div className="flex items-center justify-between gap-3">
                <div className="flex min-w-0 items-center gap-3">
                  <span
                    className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl transition-transform duration-150 group-hover:scale-105 ${meta.softBgClass} ${meta.iconColorClass}`}
                  >
                    <CategoryIcon category={category} className="h-4.5 w-4.5" />
                  </span>
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-semibold text-navy-900 dark:text-white">
                        {meta.label}
                      </span>
                      <span className="text-xs text-navy-500 dark:text-[#9A90AC] tabular-nums">
                        · {count}
                      </span>
                      {isSelected && (
                        <span className="text-xs font-medium text-[#B83276] dark:text-[#F48CC1]">
                          · Active
                        </span>
                      )}
                    </div>
                    <p className="truncate text-xs text-navy-500 dark:text-[#9A90AC]">
                      {meta.description}
                    </p>
                  </div>
                </div>

                <div className="shrink-0 text-right">
                  <p className="font-mono text-sm font-semibold text-navy-900 dark:text-white tabular-nums sm:text-base">
                    {formatINR(amount)}
                  </p>
                  <p
                    className={`font-mono text-xs tabular-nums ${
                      isCategoryOverBudget
                        ? 'font-medium text-red-700 dark:text-[#FF8A98]'
                        : isCategoryHigh
                          ? 'font-medium text-amber-700 dark:text-[#FCD34D]'
                          : 'text-navy-500 dark:text-[#9A90AC]'
                    }`}
                  >
                    {formatPercent(rawBudgetPercent)}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <div
                  className="h-2 flex-1 overflow-hidden rounded-full bg-slate-100 dark:bg-white/10"
                  role="progressbar"
                  aria-label={`${category} share of monthly budget`}
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-valuenow={Math.round(clampedWidth)}
                  aria-valuetext={`${formatINR(amount)} spent (${formatPercent(rawBudgetPercent)} of monthly budget)`}
                >
                  <div
                    className={`h-full rounded-full transition-all duration-300 ease-out ${barFillClass}`}
                    style={{width: `${clampedWidth}%`}}
                  />
                </div>
                <span className="w-12 shrink-0 text-right font-mono text-[11px] text-navy-500 dark:text-[#9A90AC] tabular-nums">
                  {totalSpent > 0 ? formatPercent(shareOfSpent) : '0%'}
                </span>
              </div>
            </button>
          );
        })}
      </div>
    </section>
  );
}
