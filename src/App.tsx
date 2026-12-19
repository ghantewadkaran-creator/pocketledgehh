/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import {useCallback, useEffect, useMemo, useRef, useState} from 'react';
import {ArrowUp, RotateCcw, Wallet} from 'lucide-react';
import {
  CATEGORIES,
  MONTHLY_BUDGET,
  WARNING_THRESHOLD_PERCENT,
  type Category,
  type Expense,
  type FilterOption,
  type ToastMessage,
} from './types/budget';
import {SAMPLE_EXPENSES} from './data/sampleExpenses';
import {formatINR, isValidISODate} from './utils/format';
import {ScrollVideoBackdrop} from './components/ScrollVideoBackdrop';
import {BudgetHeader} from './components/BudgetHeader';
import {BudgetWarningBanner} from './components/BudgetWarningBanner';
import {SummaryCards} from './components/SummaryCards';
import {SpendingCharts} from './components/SpendingCharts';
import {MonthlyPaceSnapshot} from './components/MonthlyPaceSnapshot';
import {CategoryBreakdown} from './components/CategoryBreakdown';
import {AddExpenseForm} from './components/AddExpenseForm';
import {RecentExpenses, type SortOption} from './components/RecentExpenses';
import {Toast} from './components/Toast';

const STORAGE_KEY = 'pocketledger_expenses_v1';
const THEME_STORAGE_KEY = 'pocketledger_theme_v1';

type Theme = 'light' | 'dark';

function loadInitialTheme(): Theme {
  if (typeof window === 'undefined') {
    return 'light';
  }
  if (document.documentElement.classList.contains('dark')) {
    return 'dark';
  }
  try {
    const stored = window.localStorage.getItem(THEME_STORAGE_KEY);
    if (stored === 'dark' || stored === 'light') {
      return stored;
    }
    return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  } catch {
    return 'light';
  }
}

function isValidExpense(item: unknown): item is Expense {
  if (!item || typeof item !== 'object') {
    return false;
  }
  const candidate = item as Record<string, unknown>;
  return (
    typeof candidate.id === 'string' &&
    typeof candidate.title === 'string' &&
    candidate.title.trim().length > 0 &&
    typeof candidate.amount === 'number' &&
    Number.isFinite(candidate.amount) &&
    candidate.amount > 0 &&
    CATEGORIES.includes(candidate.category as Category) &&
    typeof candidate.date === 'string' &&
    isValidISODate(candidate.date)
  );
}

function loadInitialExpenses(): Expense[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return SAMPLE_EXPENSES.map((item) => ({...item}));
    }
    const parsed: unknown = JSON.parse(raw);
    if (Array.isArray(parsed) && parsed.every(isValidExpense)) {
      return parsed;
    }
    return SAMPLE_EXPENSES.map((item) => ({...item}));
  } catch {
    return SAMPLE_EXPENSES.map((item) => ({...item}));
  }
}

export default function App() {
  const [theme, setTheme] = useState<Theme>(loadInitialTheme);
  const [expenses, setExpenses] = useState<Expense[]>(loadInitialExpenses);
  const [activeFilter, setActiveFilter] = useState<FilterOption>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<SortOption>('newest');
  const [toast, setToast] = useState<ToastMessage | null>(null);
  const toastTimerRef = useRef<number | null>(null);
  const titleInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, theme);
    } catch {
      // Ignore storage errors cleanly
    }
  }, [theme]);

  const handleToggleTheme = useCallback(() => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  }, []);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(expenses));
    } catch {
      // Ignore storage quota or privacy-mode errors cleanly
    }
  }, [expenses]);

  const showToast = useCallback(
    (title: string, detail?: string, tone: ToastMessage['tone'] = 'success') => {
      if (toastTimerRef.current !== null) {
        window.clearTimeout(toastTimerRef.current);
      }
      setToast({id: Date.now(), title, detail, tone});
      toastTimerRef.current = window.setTimeout(() => {
        setToast(null);
        toastTimerRef.current = null;
      }, 3600);
    },
    [],
  );

  useEffect(() => {
    return () => {
      if (toastTimerRef.current !== null) {
        window.clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  const totalSpent = useMemo(
    () => Math.round(expenses.reduce((sum, item) => sum + item.amount, 0) * 100) / 100,
    [expenses],
  );

  const usagePercent = useMemo(
    () => (MONTHLY_BUDGET > 0 ? (totalSpent / MONTHLY_BUDGET) * 100 : 0),
    [totalSpent],
  );

  const {categoryTotals, categoryCounts} = useMemo(() => {
    const totals: Record<Category, number> = {
      Food: 0,
      Travel: 0,
      Education: 0,
      Others: 0,
    };
    const counts: Record<Category, number> = {
      Food: 0,
      Travel: 0,
      Education: 0,
      Others: 0,
    };
    for (const expense of expenses) {
      totals[expense.category] =
        Math.round((totals[expense.category] + expense.amount) * 100) / 100;
      counts[expense.category] += 1;
    }
    return {categoryTotals: totals, categoryCounts: counts};
  }, [expenses]);

  const topCategory = useMemo(() => {
    let bestCat: Category | null = null;
    let bestAmount = 0;
    for (const category of CATEGORIES) {
      if (categoryTotals[category] > bestAmount) {
        bestAmount = categoryTotals[category];
        bestCat = category;
      }
    }
    return {label: bestCat, amount: bestAmount};
  }, [categoryTotals]);

  const largestExpense = useMemo(() => {
    if (expenses.length === 0) {
      return {title: null as string | null, amount: 0};
    }
    let best = expenses[0];
    for (const item of expenses) {
      if (item.amount > best.amount) {
        best = item;
      }
    }
    return {title: best.title, amount: best.amount};
  }, [expenses]);

  const filteredExpenses = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    const subset = expenses.filter((item) => {
      const matchesCategory =
        activeFilter === 'All' || item.category === activeFilter;
      if (!matchesCategory) {
        return false;
      }
      if (!query) {
        return true;
      }
      return (
        item.title.toLowerCase().includes(query) ||
        item.category.toLowerCase().includes(query)
      );
    });

    return [...subset].sort((a, b) => {
      switch (sortBy) {
        case 'oldest':
          if (a.date !== b.date) {
            return a.date.localeCompare(b.date);
          }
          return a.id.localeCompare(b.id);
        case 'highest':
          return b.amount - a.amount;
        case 'lowest':
          return a.amount - b.amount;
        case 'newest':
        default:
          if (a.date !== b.date) {
            return b.date.localeCompare(a.date);
          }
          return b.id.localeCompare(a.id);
      }
    });
  }, [expenses, activeFilter, searchQuery, sortBy]);

  const handleAddExpense = useCallback(
    (entry: Omit<Expense, 'id'>) => {
      const uniqueId = `exp-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      const newExpense: Expense = {...entry, id: uniqueId};
      const projectedTotal = Math.round((totalSpent + entry.amount) * 100) / 100;
      const projectedPercent = (projectedTotal / MONTHLY_BUDGET) * 100;

      setExpenses((prev) => [newExpense, ...prev]);

      if (activeFilter !== 'All' && activeFilter !== entry.category) {
        setActiveFilter('All');
      }
      if (searchQuery.trim()) {
        setSearchQuery('');
      }

      if (projectedTotal > MONTHLY_BUDGET) {
        showToast(
          'Expense added — budget exceeded',
          `${entry.title} · ${formatINR(entry.amount)} (${entry.category})`,
          'warning',
        );
      } else if (projectedPercent >= WARNING_THRESHOLD_PERCENT) {
        showToast(
          'Expense added — nearing limit',
          `${entry.title} · ${formatINR(entry.amount)} (${entry.category})`,
          'warning',
        );
      } else {
        showToast(
          'Expense added',
          `${entry.title} · ${formatINR(entry.amount)} (${entry.category})`,
          'success',
        );
      }
    },
    [activeFilter, searchQuery, showToast, totalSpent],
  );

  const handleDeleteExpense = useCallback(
    (id: string) => {
      const target = expenses.find((item) => item.id === id);
      if (!target) {
        return;
      }
      setExpenses((prev) => prev.filter((item) => item.id !== id));
      showToast(
        'Expense removed',
        `${target.title} · ${formatINR(target.amount)}`,
        'neutral',
      );
    },
    [expenses, showToast],
  );

  const handleResetDemoData = useCallback(() => {
    setExpenses(SAMPLE_EXPENSES.map((item) => ({...item})));
    setActiveFilter('All');
    setSearchQuery('');
    setSortBy('newest');
    showToast(
      'Demo data restored',
      'Budget ₹5,000 · Spent ₹2,850 · Remaining ₹2,150',
      'neutral',
    );
  }, [showToast]);

  const handleJumpToAddForm = useCallback(() => {
    const formSection = document.getElementById('add-expense');
    formSection?.scrollIntoView({behavior: 'smooth', block: 'center'});
    window.setTimeout(() => {
      titleInputRef.current?.focus({preventScroll: true});
    }, 300);
  }, []);

  const handleBackToTop = useCallback(() => {
    window.scrollTo({top: 0, behavior: 'smooth'});
  }, []);

  return (
    <div className="relative min-h-screen bg-transparent text-navy-900 dark:text-[#F5F2F8]">
      {/* Sharp scroll-driven pink frame animation visible from top hero through full page */}
      <ScrollVideoBackdrop />

      <div className="relative z-10">
        <BudgetHeader
          theme={theme}
          onToggleTheme={handleToggleTheme}
          onAddExpenseClick={handleJumpToAddForm}
        />

        <main
          id="overview"
          className="mx-auto max-w-6xl scroll-mt-24 px-4 pb-16 pt-10 sm:px-6 sm:pb-24 sm:pt-14 lg:px-8"
        >
          {/* Section 1: Hero & KPI Summary Band */}
          <section className="space-y-6 sm:space-y-8">
            <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
              <div className="max-w-2xl">
                <p className="text-xs font-semibold tracking-wide text-navy-700/85 uppercase dark:text-[#F48CC1] sm:text-xs">
                  December 2026
                </p>
                <h1 className="headline-crisp mt-1.5 text-3xl font-extrabold tracking-tight text-navy-900 dark:text-white sm:text-4xl lg:text-[44px] lg:leading-[1.1]">
                  Monthly budget overview
                </h1>
              </div>

              <button
                type="button"
                onClick={handleResetDemoData}
                className="btn-press inline-flex min-h-[42px] w-fit items-center gap-2 rounded-lg border border-white bg-white/95 px-4 py-2 text-sm font-medium text-navy-700 shadow-sm hover:bg-white hover:text-navy-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D9468F]/35 dark:border-white/12 dark:bg-[#1E192D] dark:text-[#E6DDF2] dark:hover:bg-[#28213B] dark:hover:text-white whitespace-nowrap shrink-0 cursor-pointer"
              >
                <RotateCcw className="h-4 w-4" aria-hidden="true" />
                Reset data
              </button>
            </div>

            {/* Dynamic Warning Banner */}
            {usagePercent >= WARNING_THRESHOLD_PERCENT && (
              <BudgetWarningBanner
                budget={MONTHLY_BUDGET}
                totalSpent={totalSpent}
                usagePercent={usagePercent}
              />
            )}

            {/* KPI Summary Cards + Quick Metrics Strip */}
            <SummaryCards
              budget={MONTHLY_BUDGET}
              totalSpent={totalSpent}
              expenseCount={expenses.length}
              topCategoryLabel={topCategory.label}
              topCategoryAmount={topCategory.amount}
              largestExpenseTitle={largestExpense.title}
              largestExpenseAmount={largestExpense.amount}
            />
          </section>

          {/* Section 2: Simple & User-Friendly Insights */}
          <div className="mt-10 sm:mt-14">
            <SpendingCharts
              expenses={expenses}
              categoryTotals={categoryTotals}
              budget={MONTHLY_BUDGET}
              totalSpent={totalSpent}
              activeFilter={activeFilter}
              isDark={theme === 'dark'}
              onSelectCategory={setActiveFilter}
            />
          </div>

          {/* Section 3: Monthly Pace Editorial Snapshot */}
          <div className="mt-10 sm:mt-14">
            <MonthlyPaceSnapshot
              budget={MONTHLY_BUDGET}
              totalSpent={totalSpent}
              expenseCount={expenses.length}
            />
          </div>

          {/* Section 4: Add Expense & Category Breakdown Workspace */}
          <section
            className="section-backdrop mt-10 rounded-3xl p-5 sm:mt-14 sm:p-7 lg:p-8"
            aria-label="Manage expenses and categories"
          >
            <div className="mb-5">
              <h2 className="text-xl font-bold tracking-tight text-navy-900 dark:text-white sm:text-2xl">
                Add &amp; track
              </h2>
              <p className="mt-1 text-xs text-navy-600 dark:text-[#BEB5CC] sm:text-sm">
                Log a purchase and track each category
              </p>
            </div>

            <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-12">
              <div className="lg:col-span-5">
                <AddExpenseForm
                  budget={MONTHLY_BUDGET}
                  totalSpent={totalSpent}
                  onAddExpense={handleAddExpense}
                  titleInputRef={titleInputRef}
                />
              </div>

              <div className="lg:col-span-7">
                <CategoryBreakdown
                  categoryTotals={categoryTotals}
                  categoryCounts={categoryCounts}
                  budget={MONTHLY_BUDGET}
                  totalSpent={totalSpent}
                  activeFilter={activeFilter}
                  onSelectCategory={setActiveFilter}
                />
              </div>
            </div>
          </section>

          {/* Section 5: Full-Width Recent Expenses Ledger */}
          <div className="section-backdrop mt-10 rounded-3xl p-5 sm:mt-14 sm:p-7 lg:p-8">
            <RecentExpenses
              expenses={filteredExpenses}
              totalExpenseCount={expenses.length}
              categoryCounts={categoryCounts}
              activeFilter={activeFilter}
              searchQuery={searchQuery}
              sortBy={sortBy}
              onFilterChange={setActiveFilter}
              onSearchChange={setSearchQuery}
              onSortChange={setSortBy}
              onDeleteExpense={handleDeleteExpense}
              onResetDemoData={handleResetDemoData}
            />
          </div>
        </main>

        <footer className="mx-auto max-w-6xl border-t border-white/70 px-4 py-7 dark:border-white/10 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-2 text-xs text-navy-700 dark:text-[#BEB5CC]">
              <span className="inline-flex items-center gap-1.5 font-display text-sm font-bold text-navy-900 dark:text-white">
                <Wallet className="h-3.5 w-3.5 text-[#D9468F] dark:text-[#F48CC1]" aria-hidden="true" />
                PocketLedger
              </span>
              <span aria-hidden="true">·</span>
              <span>Local storage</span>
            </div>

            <div className="flex items-center gap-3 text-xs font-medium text-navy-700 dark:text-[#BEB5CC]">
              <button
                type="button"
                onClick={handleResetDemoData}
                className="btn-press transition-colors hover:text-navy-900 dark:hover:text-white cursor-pointer"
              >
                Reset
              </button>
              <button
                type="button"
                onClick={handleBackToTop}
                className="btn-press inline-flex items-center gap-1 rounded-lg border border-white bg-white/95 px-3 py-1.5 text-navy-700 shadow-xs hover:bg-white hover:text-navy-900 dark:border-white/12 dark:bg-[#1E192D] dark:text-[#E6DDF2] dark:hover:bg-[#28213B] dark:hover:text-white cursor-pointer"
              >
                <ArrowUp className="h-3.5 w-3.5" aria-hidden="true" />
                Top
              </button>
            </div>
          </div>
        </footer>
      </div>

      <Toast toast={toast} onDismiss={() => setToast(null)} />
    </div>
  );
}
