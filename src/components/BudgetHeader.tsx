import {useEffect, useRef} from 'react';
import {Moon, Plus, Sun, Wallet} from 'lucide-react';

interface BudgetHeaderProps {
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
  onAddExpenseClick: () => void;
}

export function BudgetHeader({
  theme,
  onToggleTheme,
  onAddExpenseClick,
}: BudgetHeaderProps) {
  const progressBarRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const updateProgress = () => {
      const scrollTop = window.scrollY || document.documentElement.scrollTop || 0;
      const maxScroll = Math.max(
        1,
        document.documentElement.scrollHeight - window.innerHeight,
      );
      const ratio = Math.min(1, Math.max(0, scrollTop / maxScroll));
      if (progressBarRef.current) {
        progressBarRef.current.style.transform = `scaleX(${ratio})`;
      }
    };

    updateProgress();
    window.addEventListener('scroll', updateProgress, {passive: true});
    window.addEventListener('resize', updateProgress, {passive: true});
    return () => {
      window.removeEventListener('scroll', updateProgress);
      window.removeEventListener('resize', updateProgress);
    };
  }, []);

  const isDark = theme === 'dark';

  return (
    <header className="sticky top-0 z-30 nav-surface">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-6 px-4 py-3.5 sm:px-6 lg:px-8">
        {/* Zone 1: Brand wordmark with wallet icon */}
        <a
          href="#overview"
          className="btn-press inline-flex items-center gap-2 font-display text-lg font-bold tracking-tight text-navy-900 dark:text-white whitespace-nowrap shrink-0 rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D9468F]/40"
        >
          <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-gradient-to-br from-[#D9468F] to-[#8C68F5] text-white shadow-sm">
            <Wallet className="h-3.5 w-3.5" aria-hidden="true" />
          </span>
          PocketLedger
        </a>

        {/* Zone 2: Minimal single-line navigation links */}
        <nav
          aria-label="Primary"
          className="hidden items-center gap-7 text-sm font-medium text-navy-600 dark:text-[#BEB5CC] md:flex"
        >
          <a
            href="#overview"
            className="btn-press whitespace-nowrap shrink-0 hover:text-navy-900 dark:hover:text-white hover:underline underline-offset-8 decoration-[#D9468F]/60"
          >
            Overview
          </a>
          <a
            href="#insights"
            className="btn-press whitespace-nowrap shrink-0 hover:text-navy-900 dark:hover:text-white hover:underline underline-offset-8 decoration-[#D9468F]/60"
          >
            Insights
          </a>
          <a
            href="#categories"
            className="btn-press whitespace-nowrap shrink-0 hover:text-navy-900 dark:hover:text-white hover:underline underline-offset-8 decoration-[#D9468F]/60"
          >
            Categories
          </a>
          <a
            href="#expenses"
            className="btn-press whitespace-nowrap shrink-0 hover:text-navy-900 dark:hover:text-white hover:underline underline-offset-8 decoration-[#D9468F]/60"
          >
            Expenses
          </a>
        </nav>

        {/* Zone 3: Theme toggle + primary CTA */}
        <div className="flex shrink-0 items-center gap-2.5">
          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
            title={isDark ? 'Light mode' : 'Dark mode'}
            className="btn-press flex h-10 w-10 items-center justify-center rounded-full border border-slate-200/90 bg-white text-navy-700 shadow-xs hover:border-[#D9468F]/40 hover:text-[#D9468F] dark:border-white/15 dark:bg-[#221C31] dark:text-[#F4C27F] dark:hover:border-[#D9468F]/50 dark:hover:text-white cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D9468F]/40"
          >
            {isDark ? (
              <Sun className="h-4 w-4" aria-hidden="true" />
            ) : (
              <Moon className="h-4 w-4" aria-hidden="true" />
            )}
          </button>

          <button
            type="button"
            onClick={onAddExpenseClick}
            className="btn-press inline-flex min-h-[40px] items-center gap-1.5 rounded-full bg-gradient-to-r from-[#D9468F] to-[#8C68F5] px-4 py-2 text-sm font-semibold text-white shadow-sm hover:opacity-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D9468F]/40 focus-visible:ring-offset-2 dark:focus-visible:ring-offset-[#100D18] whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            Add expense
          </button>
        </div>
      </div>

      {/* Sharp hairline scroll-progress indicator */}
      <div
        aria-hidden="true"
        className="pointer-events-none h-[2px] w-full overflow-hidden bg-transparent"
      >
        <div
          ref={progressBarRef}
          className="h-full w-full origin-left bg-gradient-to-r from-[#D9468F] via-[#8C68F5] to-[#22B89A] will-change-transform"
          style={{transform: 'scaleX(0)'}}
        />
      </div>
    </header>
  );
}
