# PocketLedger — Student Budget & Expense Tracker

A calm, minimal fintech dashboard designed for students to track monthly budgets, category spending, and everyday expenses — right in the browser with zero backend, login, or external APIs.

## Design System

| Token | Value | Usage |
| --- | --- | --- |
| Background | `#F7F8F5` | Warm off-white canvas |
| Primary | `#176B4D` | Forest green brand accent, active controls, healthy bar |
| Surface | `#FFFFFF` | Rounded cards with subtle hairline borders & elevation |
| Mint | `#2C9E72` | On-track progress & healthy badges |
| Amber | `#D07D16` | Approaching-limit warning (≥ 75% used) |
| Coral Red | `#D6453D` | Over-budget alert (> 100% used) & delete actions |

Typography uses a clean modern system sans stack with `tabular-nums` on every monetary figure and percentage. Icons come from `lucide-react`.

## Core Features

- **Monthly Budget Dashboard:** Displays remaining balance, total budget, total spent, utilization percentage, average expense, status pill (`On Track` / `Approaching Limit` / `Over Budget`), and a smooth dynamic progress bar.
- **Four Category Cards:** `Food`, `Travel`, `Study`, and `Fun` with real-time spent amounts, customizable limits, progress bars, and click-to-filter interaction.
- **Add Expense Workflow:** Inline form card on desktop and focused modal on mobile/tablet with title, positive amount (`₹`), category selector, date picker, inline validation, and live remaining-budget preview.
- **Edit & Delete with Confirmation:** Full edit modal and destructive delete confirmation dialog displaying the exact transaction summary.
- **Search, Filter & Sort:** Instant search by title or category, category filter pills with item counts, and sorting by date, amount, or title (A–Z).
- **Real-Time Derived Calculations:** Every dashboard metric, category total, progress bar, and banner is recalculated client-side from actual transactions.
- **Budget & Limit Editor:** Customize the selected month's total budget and individual category limits with inline validation and sum-mismatch feedback.
- **Month Selector:** Navigate smoothly between months (`<` / `>` or dropdown). Preloaded sample months demonstrate all states:
  - **December 2026 (Default):** `₹5,000` budget · `₹2,850` spent · `₹2,150` remaining (`57%`, On Track)
  - **November 2026:** `₹5,000` budget · `₹4,250` spent · `₹750` remaining (`85%`, Approaching Limit)
  - **October 2026:** `₹5,000` budget · `₹5,240` spent · `-₹240` over (`105%`, Over Budget)
  - **January 2027:** Empty state ready for new entries
- **Local Persistence & Reset:** All transactions, budgets, and selected month persist in `localStorage` under `pocketledger_state_v1`. The **Reset** button restores default demo data after confirmation.
- **Toasts, Empty States & Accessibility:** Floating status toasts, empty month / empty search states, `Escape` key modal closing, ARIA labels, and `prefers-reduced-motion` support.

## Initial Sample Data (December 2026)

Every figure is calculated directly from these 9 sample transactions (never hardcoded):

| Category | Limit | Transactions | Spent |
| --- | ---: | --- | ---: |
| Food | ₹1,500 | Mess & Lunch Thali (`₹320`), Hostel Grocery Run (`₹410`), Filter Coffee & Snacks (`₹220`) | **₹950** |
| Travel | ₹1,000 | Campus Metro Card Top-up (`₹400`), Auto Rickshaw to Station (`₹250`) | **₹650** |
| Study | ₹1,500 | DSA Reference Workbook (`₹520`), Lab Record Printouts & Binding (`₹280`) | **₹800** |
| Fun | ₹1,000 | Weekend Movie Ticket (`₹260`), Badminton Court Share (`₹190`) | **₹450** |
| **Total** | **₹5,000** | **9 transactions** | **₹2,850** (`₹2,150` left · `57%`) |

## Tech Stack

- **React 18** + **TypeScript 5.7** (strict mode)
- **Vite 6** for fast dev server & production bundling
- **Lucide React** for icons
- **Vanilla CSS** with CSS Custom Properties, Grid, and Flexbox
- **Browser `localStorage`** for persistence

## Project Structure

```text
├── index.html
├── package.json
├── tsconfig.json
├── tsconfig.app.json
├── tsconfig.node.json
├── vite.config.ts
└── src/
    ├── main.tsx
    ├── index.css
    ├── App.tsx
    ├── vite-env.d.ts
    ├── types/budget.ts
    ├── data/seedData.ts
    ├── utils/
    │   ├── calculations.ts
    │   ├── currency.ts
    │   ├── date.ts
    │   ├── storage.ts
    │   └── validation.ts
    └── components/
        ├── BudgetBanner.tsx
        ├── BudgetOverview.tsx
        ├── BudgetSettingsModal.tsx
        ├── CategoryGrid.tsx
        ├── CategoryIcon.tsx
        ├── ConfirmDialog.tsx
        ├── ExpenseForm.tsx
        ├── ExpenseModal.tsx
        ├── Header.tsx
        ├── ToastContainer.tsx
        └── TransactionList.tsx
```

## Local Setup

### 1. Prerequisite: Node.js (v18+)
If Node.js is not installed on Windows yet, install the LTS release with `winget` (or download from https://nodejs.org):

```powershell
winget install OpenJS.NodeJS.LTS
```

Restart your terminal after installing, then verify:

```powershell
node -v
npm -v
```

### 2. Install & Run

```powershell
cd c:\Users\Student\Downloads\karan
npm install
npm run dev
```

Open the local URL printed by Vite (default: `http://localhost:5173`).

### 3. Type-Check & Production Build

```powershell
npm run typecheck
npm run build
npm run preview
```

## Push to GitHub

1. Create a new empty repository on GitHub named `pocketledger`.
2. Initialize Git and push from the project folder:

```powershell
git init
git add .
git commit -m "feat: initial PocketLedger student budget tracker"
git branch -M main
git remote add origin https://github.com/<your-username>/pocketledger.git
git push -u origin main
```

## Free Deployment Options

### Option 1: Vercel (Recommended)
1. Go to https://vercel.com and sign in with GitHub.
2. Click **Add New → Project** and import your `pocketledger` repository.
3. Framework preset is auto-detected as **Vite** (`Build Command`: `npm run build`, `Output Directory`: `dist`).
4. Click **Deploy**. You'll get a live HTTPS URL in under a minute.

### Option 2: Netlify
1. Go to https://app.netlify.com and click **Add new site → Import an existing project**.
2. Connect GitHub and choose `pocketledger`.
3. Set **Build command** to `npm run build` and **Publish directory** to `dist`.
4. Click **Deploy site**.

### Option 3: GitHub Pages
1. In `vite.config.ts`, set `base: '/pocketledger/'` (matching your repository name).
2. Install `gh-pages`: `npm install -D gh-pages`.
3. Add scripts to `package.json`:
   ```json
   "predeploy": "npm run build",
   "deploy": "gh-pages -d dist"
   ```
4. Run `npm run deploy`, then in your GitHub repo open **Settings → Pages** and select the `gh-pages` branch.

## Manual Verification Checklist

- [ ] Initial December 2026 load shows `₹5,000` budget, `₹2,850` spent, `₹2,150` remaining, `57%` used (`Food ₹950`, `Travel ₹650`, `Study ₹800`, `Fun ₹450`).
- [ ] Add Expense form blocks empty/short titles, `0`/negative amounts, invalid decimals, and invalid dates with inline errors.
- [ ] Adding an expense updates total spent, remaining, utilization bar, category card, banner, and transaction list immediately and triggers a success toast.
- [ ] Editing an expense recalculates all metrics cleanly (including moving to another category or month).
- [ ] Deleting an expense shows confirmation dialog with item details, then updates all metrics on confirm.
- [ ] Category cards and filter pills stay in sync; clicking an active card toggles back to `All`.
- [ ] Search and sort combinations work and show the "No matching expenses" empty state with a working **Clear Filters** button.
- [ ] Month selector switches cleanly to November (`85%` amber warning), October (`105%` coral over-budget), and January (empty state).
- [ ] Edit Limits updates monthly budget and category caps immediately and persists across page refresh.
- [ ] Reloading the browser preserves all changes from `localStorage`.
- [ ] Reset button shows confirmation dialog and restores default December 2026 values.
- [ ] Responsive layout works cleanly at desktop (`1280px`), tablet (`768px`), and mobile (`375px`).
