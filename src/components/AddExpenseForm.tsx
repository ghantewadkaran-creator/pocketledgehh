import {useState, type FormEvent, type RefObject} from 'react';
import {AlertCircle, Plus} from 'lucide-react';
import {
  CATEGORIES,
  WARNING_THRESHOLD_PERCENT,
  type Category,
  type Expense,
} from '../types/budget';
import {formatINR, getTodayISO, isValidISODate} from '../utils/format';

const QUICK_AMOUNTS = [50, 100, 250, 500] as const;

interface AddExpenseFormProps {
  budget: number;
  totalSpent: number;
  onAddExpense: (expense: Omit<Expense, 'id'>) => void;
  titleInputRef: RefObject<HTMLInputElement | null>;
}

interface FormErrors {
  title?: string;
  amount?: string;
  category?: string;
  date?: string;
}

export function AddExpenseForm({
  budget,
  totalSpent,
  onAddExpense,
  titleInputRef,
}: AddExpenseFormProps) {
  const [title, setTitle] = useState('');
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState<string>('Food');
  const [date, setDate] = useState(() => getTodayISO());
  const [errors, setErrors] = useState<FormErrors>({});

  const parsedPreviewAmount = Number(amount);
  const hasValidPreview =
    amount.trim() !== '' &&
    Number.isFinite(parsedPreviewAmount) &&
    parsedPreviewAmount > 0 &&
    parsedPreviewAmount <= 1000000;
  const projectedTotal = hasValidPreview
    ? Math.round((totalSpent + parsedPreviewAmount) * 100) / 100
    : totalSpent;
  const projectedRemaining = budget - projectedTotal;
  const projectedPercent = budget > 0 ? (projectedTotal / budget) * 100 : 0;

  function validate(): FormErrors {
    const nextErrors: FormErrors = {};
    const trimmedTitle = title.trim();

    if (!trimmedTitle) {
      nextErrors.title = 'Enter a short title for this expense.';
    } else if (trimmedTitle.length > 60) {
      nextErrors.title = 'Keep the title under 60 characters.';
    }

    const parsedAmount = Number(amount);
    if (!amount.trim()) {
      nextErrors.amount = 'Enter an amount in rupees.';
    } else if (!Number.isFinite(parsedAmount) || parsedAmount <= 0) {
      nextErrors.amount = 'Amount must be greater than ₹0.';
    } else if (parsedAmount > 1000000) {
      nextErrors.amount = 'Please enter a realistic expense amount.';
    }

    if (!CATEGORIES.includes(category as Category)) {
      nextErrors.category = 'Choose a valid category.';
    }

    if (!isValidISODate(date)) {
      nextErrors.date = 'Choose a valid date.';
    }

    return nextErrors;
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const validationErrors = validate();
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    const roundedAmount = Math.round(Number(amount) * 100) / 100;
    onAddExpense({
      title: title.trim(),
      amount: roundedAmount,
      category: category as Category,
      date,
    });

    setTitle('');
    setAmount('');
    setErrors({});
    titleInputRef.current?.focus();
  }

  function handleQuickAmount(value: number) {
    setAmount(String(value));
    if (errors.amount) {
      setErrors((prev) => ({...prev, amount: undefined}));
    }
  }

  return (
    <section
      id="add-expense"
      aria-labelledby="add-expense-heading"
      className="surface-card scroll-mt-24 rounded-2xl p-5 sm:p-6"
    >
      <h2
        id="add-expense-heading"
        className="text-base font-semibold tracking-tight text-navy-900 dark:text-white"
      >
        Add expense
      </h2>

      <form onSubmit={handleSubmit} noValidate className="mt-5 space-y-4">
        <div>
          <label
            htmlFor="expense-title"
            className="block text-xs font-medium text-navy-700 dark:text-[#D9CFE6]"
          >
            Title
          </label>
          <input
            ref={titleInputRef}
            id="expense-title"
            type="text"
            value={title}
            maxLength={60}
            onChange={(e) => {
              setTitle(e.target.value);
              if (errors.title) {
                setErrors((prev) => ({...prev, title: undefined}));
              }
            }}
            placeholder="Lunch, books..."
            aria-invalid={Boolean(errors.title)}
            aria-describedby={errors.title ? 'expense-title-error' : undefined}
            className={`mt-1.5 block min-h-[42px] w-full rounded-lg border bg-white px-3.5 py-2 text-sm text-navy-900 placeholder:text-slate-400 transition-colors focus:outline-none focus:ring-2 dark:bg-[#110D1B] dark:text-[#F5F2F8] dark:placeholder:text-[#7E748E] ${
              errors.title
                ? 'border-red-400 focus:border-red-500 focus:ring-red-100 dark:border-red-500/70 dark:focus:border-red-400 dark:focus:ring-red-500/20'
                : 'border-slate-200 focus:border-navy-700 focus:ring-slate-100 dark:border-white/12 dark:focus:border-[#D9468F]/70 dark:focus:ring-[#D9468F]/20'
            }`}
          />
          {errors.title && (
            <p
              id="expense-title-error"
              role="alert"
              className="mt-1.5 text-xs font-medium text-red-700 dark:text-[#FF8A98]"
            >
              {errors.title}
            </p>
          )}
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label
              htmlFor="expense-amount"
              className="block text-xs font-medium text-navy-700 dark:text-[#D9CFE6]"
            >
              Amount (₹)
            </label>
            <div className="relative mt-1.5">
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-y-0 left-3 flex items-center text-sm text-navy-500 dark:text-[#9A90AC]"
              >
                ₹
              </span>
              <input
                id="expense-amount"
                type="number"
                inputMode="decimal"
                min="1"
                step="any"
                value={amount}
                onChange={(e) => {
                  setAmount(e.target.value);
                  if (errors.amount) {
                    setErrors((prev) => ({...prev, amount: undefined}));
                  }
                }}
                placeholder="0"
                aria-invalid={Boolean(errors.amount)}
                aria-describedby={errors.amount ? 'expense-amount-error' : undefined}
                className={`block min-h-[42px] w-full rounded-lg border bg-white py-2 pl-7 pr-3 font-mono text-sm text-navy-900 tabular-nums placeholder:text-slate-400 transition-colors focus:outline-none focus:ring-2 dark:bg-[#110D1B] dark:text-[#F5F2F8] dark:placeholder:text-[#7E748E] ${
                  errors.amount
                    ? 'border-red-400 focus:border-red-500 focus:ring-red-100 dark:border-red-500/70 dark:focus:border-red-400 dark:focus:ring-red-500/20'
                    : 'border-slate-200 focus:border-navy-700 focus:ring-slate-100 dark:border-white/12 dark:focus:border-[#D9468F]/70 dark:focus:ring-[#D9468F]/20'
                }`}
              />
            </div>
            {errors.amount && (
              <p
                id="expense-amount-error"
                role="alert"
                className="mt-1.5 text-xs font-medium text-red-700 dark:text-[#FF8A98]"
              >
                {errors.amount}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="expense-category"
              className="block text-xs font-medium text-navy-700 dark:text-[#D9CFE6]"
            >
              Category
            </label>
            <select
              id="expense-category"
              value={category}
              onChange={(e) => {
                setCategory(e.target.value);
                if (errors.category) {
                  setErrors((prev) => ({...prev, category: undefined}));
                }
              }}
              aria-invalid={Boolean(errors.category)}
              aria-describedby={errors.category ? 'expense-category-error' : undefined}
              className={`mt-1.5 block min-h-[42px] w-full rounded-lg border bg-white px-3 py-2 text-sm text-navy-900 transition-colors focus:outline-none focus:ring-2 dark:bg-[#110D1B] dark:text-[#F5F2F8] ${
                errors.category
                  ? 'border-red-400 focus:border-red-500 focus:ring-red-100 dark:border-red-500/70 dark:focus:border-red-400 dark:focus:ring-red-500/20'
                  : 'border-slate-200 focus:border-navy-700 focus:ring-slate-100 dark:border-white/12 dark:focus:border-[#D9468F]/70 dark:focus:ring-[#D9468F]/20'
              }`}
            >
              {CATEGORIES.map((item) => (
                <option key={item} value={item} className="bg-white text-navy-900 dark:bg-[#171322] dark:text-[#F5F2F8]">
                  {item}
                </option>
              ))}
            </select>
            {errors.category && (
              <p
                id="expense-category-error"
                role="alert"
                className="mt-1.5 text-xs font-medium text-red-700 dark:text-[#FF8A98]"
              >
                {errors.category}
              </p>
            )}
          </div>
        </div>

        {/* Quick amount selector buttons */}
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs text-navy-500 dark:text-[#9A90AC]">Quick:</span>
          {QUICK_AMOUNTS.map((preset) => {
            const isSelected = Number(amount) === preset;
            return (
              <button
                key={preset}
                type="button"
                onClick={() => handleQuickAmount(preset)}
                className={`btn-press rounded-full border px-3 py-1 font-mono text-xs font-medium tabular-nums cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D9468F]/35 ${
                  isSelected
                    ? 'border-transparent bg-gradient-to-r from-[#D9468F] to-[#8C68F5] text-white shadow-xs'
                    : 'border-slate-200/80 bg-[#F9F4F8] text-navy-700 hover:border-[#D9468F]/30 hover:bg-white dark:border-white/12 dark:bg-[#211B30] dark:text-[#D9CFE6] dark:hover:border-[#D9468F]/45 dark:hover:bg-[#2A223D]'
                }`}
              >
                ₹{preset}
              </button>
            );
          })}
        </div>

        <div>
          <label
            htmlFor="expense-date"
            className="block text-xs font-medium text-navy-700 dark:text-[#D9CFE6]"
          >
            Date
          </label>
          <input
            id="expense-date"
            type="date"
            value={date}
            onChange={(e) => {
              setDate(e.target.value);
              if (errors.date) {
                setErrors((prev) => ({...prev, date: undefined}));
              }
            }}
            aria-invalid={Boolean(errors.date)}
            aria-describedby={errors.date ? 'expense-date-error' : undefined}
            className={`mt-1.5 block min-h-[42px] w-full rounded-lg border bg-white px-3.5 py-2 text-sm text-navy-900 tabular-nums transition-colors focus:outline-none focus:ring-2 dark:bg-[#110D1B] dark:text-[#F5F2F8] dark:[color-scheme:dark] ${
              errors.date
                ? 'border-red-400 focus:border-red-500 focus:ring-red-100 dark:border-red-500/70 dark:focus:border-red-400 dark:focus:ring-red-500/20'
                : 'border-slate-200 focus:border-navy-700 focus:ring-slate-100 dark:border-white/12 dark:focus:border-[#D9468F]/70 dark:focus:ring-[#D9468F]/20'
            }`}
          />
          {errors.date && (
            <p
              id="expense-date-error"
              role="alert"
              className="mt-1.5 text-xs font-medium text-red-700 dark:text-[#FF8A98]"
            >
              {errors.date}
            </p>
          )}
        </div>

        {/* Live balance preview after entry */}
        {hasValidPreview && (
          <div
            className={`animate-tooltip flex items-center justify-between gap-2 rounded-lg px-3 py-2 text-xs tabular-nums ${
              projectedTotal > budget
                ? 'bg-red-50 text-red-800 dark:bg-red-500/15 dark:text-[#FF9AA6]'
                : projectedPercent >= WARNING_THRESHOLD_PERCENT
                  ? 'bg-amber-50 text-amber-900 dark:bg-amber-500/15 dark:text-[#FCD34D]'
                  : 'bg-[#22B89A]/12 text-[#0F8A72] dark:bg-[#22B89A]/18 dark:text-[#5CE1B8]'
            }`}
          >
            <span className="flex items-center gap-1.5 font-medium">
              {projectedTotal > budget && (
                <AlertCircle className="h-3.5 w-3.5 shrink-0 text-red-600 dark:text-[#FF8A98]" aria-hidden="true" />
              )}
              Balance after
            </span>
            <span className="font-mono font-semibold">
              {projectedRemaining < 0
                ? `−${formatINR(Math.abs(projectedRemaining))}`
                : formatINR(projectedRemaining)}
            </span>
          </div>
        )}

        <button
          type="submit"
          className="btn-press inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#D9468F] to-[#8C68F5] px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:opacity-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D9468F]/45 focus-visible:ring-offset-2 dark:focus-visible:ring-offset-[#171322] cursor-pointer"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          Add expense
        </button>
      </form>
    </section>
  );
}
