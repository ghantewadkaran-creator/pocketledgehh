import {ArrowUpDown, Search, Trash2, X} from 'lucide-react';
import {CATEGORIES, type Category, type Expense, type FilterOption} from '../types/budget';
import {CATEGORY_META} from '../data/sampleExpenses';
import {formatINR, formatShortDate} from '../utils/format';
import {CategoryIcon} from './CategoryIcon';

const FILTER_OPTIONS: FilterOption[] = ['All', ...CATEGORIES];

export type SortOption = 'newest' | 'oldest' | 'highest' | 'lowest';

interface RecentExpensesProps {
  expenses: Expense[];
  totalExpenseCount: number;
  categoryCounts: Record<Category, number>;
  activeFilter: FilterOption;
  searchQuery: string;
  sortBy: SortOption;
  onFilterChange: (filter: FilterOption) => void;
  onSearchChange: (value: string) => void;
  onSortChange: (sort: SortOption) => void;
  onDeleteExpense: (id: string) => void;
  onResetDemoData: () => void;
}

export function RecentExpenses({
  expenses,
  totalExpenseCount,
  categoryCounts,
  activeFilter,
  searchQuery,
  sortBy,
  onFilterChange,
  onSearchChange,
  onSortChange,
  onDeleteExpense,
  onResetDemoData,
}: RecentExpensesProps) {
  const filteredTotal = expenses.reduce((sum, item) => sum + item.amount, 0);
  const hasSearch = searchQuery.trim().length > 0;

  return (
    <section
      id="expenses"
      aria-labelledby="expenses-heading"
      className="surface-card scroll-mt-24 rounded-2xl p-5 sm:p-6 lg:p-7"
    >
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <h2
            id="expenses-heading"
            className="text-xl font-bold tracking-tight text-navy-900 dark:text-white sm:text-2xl"
          >
            Expenses
          </h2>
          <p className="mt-1 text-xs text-navy-500 dark:text-[#9A90AC] tabular-nums sm:text-sm">
            {expenses.length} of {totalExpenseCount}
            <span className="mx-1.5" aria-hidden="true">
              ·
            </span>
            {formatINR(filteredTotal)}
          </p>
        </div>

        {/* Search + Sort Controls */}
        <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
          <div className="relative">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-navy-500 dark:text-[#9A90AC]"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Search"
              aria-label="Search expenses"
              className="min-h-[40px] w-full rounded-lg border border-slate-200 bg-white pl-9 pr-8 text-sm text-navy-900 placeholder:text-slate-400 transition-colors focus:border-navy-700 focus:outline-none focus:ring-2 focus:ring-slate-100 dark:border-white/12 dark:bg-[#110D1B] dark:text-[#F5F2F8] dark:placeholder:text-[#7E748E] dark:focus:border-[#D9468F]/70 dark:focus:ring-[#D9468F]/20 sm:w-52"
            />
            {hasSearch && (
              <button
                type="button"
                onClick={() => onSearchChange('')}
                aria-label="Clear search"
                className="btn-press absolute right-2 top-1/2 flex h-6 w-6 -translate-y-1/2 items-center justify-center rounded-md text-slate-400 hover:bg-slate-100 hover:text-navy-900 dark:text-[#9A90AC] dark:hover:bg-white/10 dark:hover:text-white cursor-pointer"
              >
                <X className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            )}
          </div>

          <div className="relative">
            <ArrowUpDown
              className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-navy-500 dark:text-[#9A90AC]"
              aria-hidden="true"
            />
            <select
              value={sortBy}
              onChange={(e) => onSortChange(e.target.value as SortOption)}
              aria-label="Sort expenses"
              className="min-h-[40px] w-full rounded-lg border border-slate-200 bg-white pl-8 pr-7 text-sm text-navy-900 transition-colors focus:border-navy-700 focus:outline-none focus:ring-2 focus:ring-slate-100 dark:border-white/12 dark:bg-[#110D1B] dark:text-[#F5F2F8] dark:focus:border-[#D9468F]/70 dark:focus:ring-[#D9468F]/20 sm:w-36 cursor-pointer"
            >
              <option value="newest" className="bg-white text-navy-900 dark:bg-[#171322] dark:text-[#F5F2F8]">Newest</option>
              <option value="oldest" className="bg-white text-navy-900 dark:bg-[#171322] dark:text-[#F5F2F8]">Oldest</option>
              <option value="highest" className="bg-white text-navy-900 dark:bg-[#171322] dark:text-[#F5F2F8]">Highest</option>
              <option value="lowest" className="bg-white text-navy-900 dark:bg-[#171322] dark:text-[#F5F2F8]">Lowest</option>
            </select>
          </div>
        </div>
      </div>

      {/* Interactive segmented category filter bar */}
      <div
        role="group"
        aria-label="Filter expenses by category"
        className="mt-5 flex flex-wrap gap-1.5 rounded-2xl bg-[#F5EEF4] p-1.5 dark:bg-[#110D1B]"
      >
        {FILTER_OPTIONS.map((option) => {
          const isActive = activeFilter === option;
          const count =
            option === 'All' ? totalExpenseCount : categoryCounts[option];
          return (
            <button
              key={option}
              type="button"
              onClick={() => onFilterChange(option)}
              aria-pressed={isActive}
              className={`btn-press min-h-[36px] flex-1 rounded-xl px-3.5 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D9468F]/35 sm:flex-none ${
                isActive
                  ? 'bg-gradient-to-r from-[#D9468F] to-[#8C68F5] text-white shadow-sm'
                  : 'text-navy-600 hover:bg-white/75 hover:text-navy-900 dark:text-[#BEB5CC] dark:hover:bg-white/8 dark:hover:text-white'
              }`}
            >
              {option}{' '}
              <span
                className={`ml-1 font-mono text-[11px] tabular-nums ${
                  isActive ? 'text-white/85' : 'text-navy-500/80 dark:text-[#9A90AC]'
                }`}
              >
                {count}
              </span>
            </button>
          );
        })}
      </div>

      {expenses.length === 0 ? (
        <div className="mt-6 rounded-xl border border-dashed border-slate-200 px-6 py-12 text-center dark:border-white/14">
          <p className="text-sm font-semibold text-navy-900 dark:text-white">
            {totalExpenseCount === 0
              ? 'No expenses yet'
              : hasSearch
                ? 'No matches'
                : `No ${activeFilter} expenses`}
          </p>
          <div className="mt-4 flex flex-wrap items-center justify-center gap-3">
            {hasSearch && (
              <button
                type="button"
                onClick={() => onSearchChange('')}
                className="btn-press min-h-[40px] rounded-lg border border-slate-200 bg-white px-4 py-2 text-xs font-medium text-navy-900 hover:bg-slate-50 dark:border-white/14 dark:bg-[#211B30] dark:text-[#F5F2F8] dark:hover:bg-[#2B233D] cursor-pointer"
              >
                Clear search
              </button>
            )}
            {activeFilter !== 'All' && (
              <button
                type="button"
                onClick={() => onFilterChange('All')}
                className="btn-press min-h-[40px] rounded-lg border border-slate-200 bg-white px-4 py-2 text-xs font-medium text-navy-900 hover:bg-slate-50 dark:border-white/14 dark:bg-[#211B30] dark:text-[#F5F2F8] dark:hover:bg-[#2B233D] cursor-pointer"
              >
                Show all
              </button>
            )}
            {totalExpenseCount === 0 && (
              <button
                type="button"
                onClick={onResetDemoData}
                className="btn-press min-h-[40px] rounded-lg bg-gradient-to-r from-[#D9468F] to-[#8C68F5] px-4 py-2 text-xs font-medium text-white hover:opacity-95 cursor-pointer"
              >
                Reset data
              </button>
            )}
          </div>
        </div>
      ) : (
        <ul className="mt-5 divide-y divide-slate-100 dark:divide-white/8" aria-label="Expense transactions">
          {expenses.map((expense) => {
            const meta = CATEGORY_META[expense.category];
            return (
              <li
                key={expense.id}
                className="row-press group -mx-2 flex items-center justify-between gap-3 rounded-xl px-2 py-3.5 hover:bg-slate-50/90 dark:hover:bg-white/5 sm:px-3"
              >
                <div className="flex min-w-0 items-center gap-3.5">
                  <span
                    className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl transition-transform duration-150 group-hover:scale-105 ${meta.softBgClass} ${meta.iconColorClass}`}
                  >
                    <CategoryIcon category={expense.category} className="h-4 w-4" />
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-navy-900 dark:text-white">
                      {expense.title}
                    </p>
                    <p className="mt-0.5 flex flex-wrap items-center gap-x-1.5 text-xs text-navy-500 dark:text-[#9A90AC]">
                      <span>{expense.category}</span>
                      <span aria-hidden="true">·</span>
                      <span className="tabular-nums">{formatShortDate(expense.date)}</span>
                    </p>
                  </div>
                </div>

                <div className="flex shrink-0 items-center gap-2 sm:gap-4">
                  <span className="font-mono text-sm font-semibold text-navy-900 dark:text-white tabular-nums sm:text-base">
                    {formatINR(expense.amount)}
                  </span>
                  <button
                    type="button"
                    onClick={() => onDeleteExpense(expense.id)}
                    aria-label={`Remove ${expense.title}`}
                    title={`Remove ${expense.title}`}
                    className="btn-press flex h-9 w-9 items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-red-50 hover:text-red-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-200 dark:text-[#7E748E] dark:hover:bg-red-500/15 dark:hover:text-[#FF8A98] dark:focus-visible:ring-red-500/30 cursor-pointer"
                  >
                    <Trash2 className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
