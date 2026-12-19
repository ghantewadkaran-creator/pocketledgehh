# PocketLedger — Student Budget & Expense Tracker

A clean, responsive single-page student budget and expense tracker built with **React**, **TypeScript**, **Vite**, and **Tailwind CSS**. Track your monthly allowance in INR (`₹`), monitor category spending, stay ahead of budget limits, and switch effortlessly between **Light** and **Dark** themes — with all data stored locally in your browser.

---

## Features

- **Monthly Budget Overview**: Tracks total budget (`₹5,000` sample), total spent (`₹2,850`), remaining balance (`₹2,150`), and exact usage percentage (`57%`) with clamped progress bars (`≤ 100%`).
- **Simple, User-Friendly Insights**:
  - Everyday budget parameters: **Safe per day**, **Average expense**, **Top category**, and **Biggest purchase**.
  - Clickable **Spending by category** comparison bars.
  - Clean single-ring **Budget split** donut showing spent vs remaining.
  - **Recent spending days** vertical bar chart with exact `₹` values above each bar.
- **Monthly Pace Snapshot**: Compares budget usage against elapsed days in the month with safe daily spending guidance.
- **Add & Track Expenses**:
  - Validated form supporting title, amount (`₹`), category (`Food`, `Travel`, `Education`, `Others`), and date.
  - Quick-fill amount chips (`₹50`, `₹100`, `₹250`, `₹500`) and a live balance-after preview.
  - Instant budget warning banners when approaching (`≥ 80%`) or exceeding (`≥ 100%`) your monthly cap.
- **Search, Filter & Sort Ledger**:
  - Instant category filtering (linked to category bars and donut slices), live search, sorting (`Newest`, `Oldest`, `Highest`, `Lowest`), and one-click delete.
- **Light & Dark Theme Toggle**: Persistent theme switching saved in `localStorage` with flash-free initial loading.
- **Sharp Scroll-Driven Frame Animation**: Smooth canvas-based frame-by-frame backdrop animation synced to page scroll.
- **Local Persistence & Demo Reset**: Changes persist automatically in `localStorage` with a **Reset data** option to restore sample entries anytime. No login, backend, or external API required.

---

## Tech Stack

- **React 19** & **TypeScript**
- **Vite 8**
- **Tailwind CSS v4**
- **Lucide React** icons

---

## Getting Started

1. **Install dependencies**
   ```bash
   npm install
   ```

2. **Start the development server**
   ```bash
   npm run dev
   ```
   Open `http://localhost:3000` in your browser.

3. **Type-check and build for production**
   ```bash
   npm run lint
   npm run build
   ```

4. **Preview the production build**
   ```bash
   npm run preview
   ```

---

## Project Structure

```text
├── index.html
├── package.json
├── vite.config.ts
├── public/
│   └── assets/aistudio/         # Scroll animation frame assets
└── src/
    ├── App.tsx                  # Main state, layout, filtering, and theme sync
    ├── index.css                # Tailwind v4 setup, theme tokens, and surface styles
    ├── main.tsx                 # App entry point
    ├── components/
    │   ├── AddExpenseForm.tsx
    │   ├── BudgetHeader.tsx
    │   ├── BudgetWarningBanner.tsx
    │   ├── CategoryBreakdown.tsx
    │   ├── CategoryIcon.tsx
    │   ├── MonthlyPaceSnapshot.tsx
    │   ├── RecentExpenses.tsx
    │   ├── ScrollVideoBackdrop.tsx
    │   ├── SpendingCharts.tsx
    │   ├── SummaryCards.tsx
    │   └── Toast.tsx
    ├── data/
    │   ├── sampleExpenses.ts    # Fictional sample entries totaling ₹2,850
    │   └── scrollFrames.ts      # Ordered scroll frame paths
    ├── types/
    │   └── budget.ts
    └── utils/
        └── format.ts            # INR currency, percentage, and date helpers
```

---

## Sample Data

The default demo dataset includes 12 fictional December 2026 student expenses:

| Category  | Amount |
| --------- | ------ |
| Food      | ₹1,150 |
| Education | ₹820   |
| Travel    | ₹580   |
| Others    | ₹300   |
| **Total** | **₹2,850** (out of ₹5,000 budget, ₹2,150 remaining) |

---

## License

Apache-2.0
