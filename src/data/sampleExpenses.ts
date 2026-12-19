import type {Category, CategoryMeta, Expense} from '../types/budget';

/**
 * Reference-inspired harmonious pink/plum/violet/teal gradient palette.
 * Pairs seamlessly with the soft pink scroll-driven video animation.
 */
export const CATEGORY_META: Record<Category, CategoryMeta> = {
  Food: {
    label: 'Food',
    description: 'Meals & groceries',
    barClass: 'bg-gradient-to-r from-[#22B89A] to-[#4ED1B4]',
    softBgClass: 'bg-[#22B89A]/12 dark:bg-[#22B89A]/18',
    iconColorClass: 'text-[#0F8A72] dark:text-[#5CE1B8]',
    swatchColor: '#22B89A',
  },
  Travel: {
    label: 'Travel',
    description: 'Metro & commute',
    barClass: 'bg-gradient-to-r from-[#5B7CFA] to-[#8C68FF]',
    softBgClass: 'bg-[#5B7CFA]/12 dark:bg-[#5B7CFA]/18',
    iconColorClass: 'text-[#435BE0] dark:text-[#99B2FF]',
    swatchColor: '#5B7CFA',
  },
  Education: {
    label: 'Education',
    description: 'Books & printouts',
    barClass: 'bg-gradient-to-r from-[#D9468F] to-[#A855F7]',
    softBgClass: 'bg-[#D9468F]/12 dark:bg-[#D9468F]/18',
    iconColorClass: 'text-[#B83276] dark:text-[#F48CC1]',
    swatchColor: '#D9468F',
  },
  Others: {
    label: 'Others',
    description: 'Hostel & top-ups',
    barClass: 'bg-gradient-to-r from-[#F46482] to-[#FA9B6D]',
    softBgClass: 'bg-[#F46482]/12 dark:bg-[#F46482]/18',
    iconColorClass: 'text-[#D64565] dark:text-[#FFA28A]',
    swatchColor: '#F46482',
  },
};

/**
 * Sample student expenses totaling exactly ₹2,850 against a ₹5,000 monthly budget:
 * Food:      180 + 520 + 140 + 310 = 1,150
 * Travel:    300 + 120 + 160       =   580
 * Education: 490 + 180 + 150       =   820
 * Others:    150 + 150             =   300
 * Total:                             2,850 (Remaining: ₹2,150, Usage: 57%)
 */
export const SAMPLE_EXPENSES: Expense[] = [
  {
    id: 'exp-1',
    title: 'Campus canteen lunch',
    amount: 180,
    category: 'Food',
    date: '2026-12-18',
  },
  {
    id: 'exp-2',
    title: 'Metro card recharge',
    amount: 300,
    category: 'Travel',
    date: '2026-12-16',
  },
  {
    id: 'exp-3',
    title: 'Grocery run & fruits',
    amount: 520,
    category: 'Food',
    date: '2026-12-15',
  },
  {
    id: 'exp-4',
    title: 'Data structures textbook',
    amount: 490,
    category: 'Education',
    date: '2026-12-14',
  },
  {
    id: 'exp-5',
    title: 'Laundry service',
    amount: 150,
    category: 'Others',
    date: '2026-12-13',
  },
  {
    id: 'exp-6',
    title: 'Evening tea & snacks',
    amount: 140,
    category: 'Food',
    date: '2026-12-12',
  },
  {
    id: 'exp-7',
    title: 'Auto-rickshaw to lab',
    amount: 120,
    category: 'Travel',
    date: '2026-12-11',
  },
  {
    id: 'exp-8',
    title: 'Spiral binding & printouts',
    amount: 180,
    category: 'Education',
    date: '2026-12-09',
  },
  {
    id: 'exp-9',
    title: 'Mess dinner coupons',
    amount: 310,
    category: 'Food',
    date: '2026-12-08',
  },
  {
    id: 'exp-10',
    title: 'Phone data top-up',
    amount: 150,
    category: 'Others',
    date: '2026-12-06',
  },
  {
    id: 'exp-11',
    title: 'Weekend bus pass',
    amount: 160,
    category: 'Travel',
    date: '2026-12-05',
  },
  {
    id: 'exp-12',
    title: 'Lab notebook & stationery',
    amount: 150,
    category: 'Education',
    date: '2026-12-03',
  },
];
