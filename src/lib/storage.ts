import { UserProfile, ExpenseItem, BudgetCategory, DebtItem, GoalItem, EmergencyFund } from '../types';

const STORAGE_KEYS = {
  PROFILE: 'smartbudget_profile_v1',
  EXPENSES: 'smartbudget_expenses_v1',
  CATEGORIES: 'smartbudget_categories_v1',
  DEBTS: 'smartbudget_debts_v1',
  GOALS: 'smartbudget_goals_v1',
  EMERGENCY: 'smartbudget_emergency_v1',
};

export const DEFAULT_CATEGORIES: BudgetCategory[] = [
  { id: 'cat_housing', name: 'Housing & Rent', plannedMonthly: 1200, isEssential: true, iconName: 'Home', color: '#FF6B1A' },
  { id: 'cat_groceries', name: 'Groceries & Souk', plannedMonthly: 450, isEssential: true, iconName: 'ShoppingBag', color: '#3B82F6' },
  { id: 'cat_utilities', name: 'Utilities & Power', plannedMonthly: 180, isEssential: true, iconName: 'Zap', color: '#10B981' },
  { id: 'cat_transport', name: 'Transport & Fuel', plannedMonthly: 220, isEssential: true, iconName: 'Car', color: '#F59E0B' },
  { id: 'cat_health', name: 'Health & Pharmacy', plannedMonthly: 150, isEssential: true, iconName: 'HeartPulse', color: '#EC4899' },
  { id: 'cat_dining', name: 'Dining Out & Coffee', plannedMonthly: 200, isEssential: false, iconName: 'Utensils', color: '#8B5CF6' },
  { id: 'cat_entertainment', name: 'Leisure & Subs', plannedMonthly: 100, isEssential: false, iconName: 'Film', color: '#6366F1' },
  { id: 'cat_savings', name: 'Emergency & Goals', plannedMonthly: 400, isEssential: false, iconName: 'PiggyBank', color: '#10B981' },
];

export const DEFAULT_PROFILE: UserProfile = {
  name: 'Alex Rivera',
  currencyCode: 'USD',
  currencySymbol: '$',
  incomeSources: [
    { id: 'inc_1', name: 'Primary Salary', amount: 3500, frequency: 'monthly', isStable: true },
    { id: 'inc_2', name: 'Freelance Design', amount: 600, frequency: 'irregular', isStable: false },
  ],
  householdType: 'couple_with_kids',
  kidsCount: 1,
  geography: 'urban',
  bankingAccess: 'full_bank_cards',
  personality: 'balanced',
  coachingTone: 'balanced',
  theme: 'dark',
  isOnboarded: true,
  hasCar: true,
  rentOrOwn: 'rent',
};

export const DEFAULT_DEBTS: DebtItem[] = [
  { id: 'debt_1', name: 'Visa Credit Card', balance: 3400, apr: 21.5, minPayment: 110, type: 'credit_card' },
  { id: 'debt_2', name: 'Personal Auto Loan', balance: 7800, apr: 8.9, minPayment: 215, type: 'car_loan' },
  { id: 'debt_3', name: 'Buy-Now-Pay-Later', balance: 450, apr: 15.0, minPayment: 75, type: 'bnpl' },
];

export const DEFAULT_GOALS: GoalItem[] = [
  { id: 'goal_1', name: 'House Down Payment', targetAmount: 15000, currentAmount: 4200, targetDate: '2027-12-31', monthlyContribution: 300, category: 'house', iconName: 'Home' },
  { id: 'goal_2', name: 'Family Vacation', targetAmount: 2500, currentAmount: 1100, targetDate: '2026-11-15', monthlyContribution: 150, category: 'travel', iconName: 'Plane' },
];

export const DEFAULT_EMERGENCY: EmergencyFund = {
  targetMonths: 6,
  currentAmount: 3200,
};

// Generate realistic past 30 days expenses for demo
export function generateSampleExpenses(): ExpenseItem[] {
  const expenses: ExpenseItem[] = [];
  const now = new Date();
  
  const sampleLog = [
    { title: 'Supermarket Grocery Run', amount: 142.50, cat: 'cat_groceries', tier: 'needs' as const, daysAgo: 1 },
    { title: 'Electric & Heating Bill', amount: 115.00, cat: 'cat_utilities', tier: 'needs' as const, daysAgo: 2 },
    { title: 'Gas Station Fuel', amount: 55.00, cat: 'cat_transport', tier: 'needs' as const, daysAgo: 3 },
    { title: 'Neighborhood Souk Produce', amount: 38.20, cat: 'cat_groceries', tier: 'needs' as const, daysAgo: 4 },
    { title: 'Dinner at Bistro', amount: 64.00, cat: 'cat_dining', tier: 'wants' as const, daysAgo: 5 },
    { title: 'Pharmacy Supplies', amount: 28.50, cat: 'cat_health', tier: 'needs' as const, daysAgo: 6 },
    { title: 'Streaming Subscriptions', amount: 19.99, cat: 'cat_entertainment', tier: 'wants' as const, daysAgo: 7 },
    { title: 'Weekly Groceries', amount: 125.00, cat: 'cat_groceries', tier: 'needs' as const, daysAgo: 8 },
    { title: 'Metro Transit Card', amount: 45.00, cat: 'cat_transport', tier: 'needs' as const, daysAgo: 10 },
    { title: 'Coffee Shop Workstation', amount: 14.50, cat: 'cat_dining', tier: 'wants' as const, daysAgo: 11 },
    { title: 'Monthly Apartment Rent', amount: 1200.00, cat: 'cat_housing', tier: 'needs' as const, daysAgo: 14, isRecurring: true },
    { title: 'Weekend Movie Night', amount: 32.00, cat: 'cat_entertainment', tier: 'wants' as const, daysAgo: 16 },
    { title: 'Doctor Consultation Copay', amount: 40.00, cat: 'cat_health', tier: 'needs' as const, daysAgo: 18 },
    { title: 'Bulk Supermarket Order', amount: 185.00, cat: 'cat_groceries', tier: 'needs' as const, daysAgo: 21 },
    { title: 'Car Oil Change & Service', amount: 89.00, cat: 'cat_transport', tier: 'needs' as const, daysAgo: 24 },
    { title: 'Takeout Pizza', amount: 38.00, cat: 'cat_dining', tier: 'wants' as const, daysAgo: 26 },
  ];

  sampleLog.forEach((item, index) => {
    const d = new Date(now.getTime() - item.daysAgo * 24 * 3600 * 1000);
    expenses.push({
      id: `exp_sample_${index}`,
      title: item.title,
      amount: item.amount,
      categoryId: item.cat,
      date: d.toISOString().split('T')[0],
      tier: item.tier,
      isRecurring: !!item.isRecurring,
    });
  });

  return expenses;
}

export function loadProfile(): UserProfile {
  const data = localStorage.getItem(STORAGE_KEYS.PROFILE);
  if (data) {
    try { return JSON.parse(data); } catch { /* fallback */ }
  }
  return DEFAULT_PROFILE;
}

export function saveProfile(profile: UserProfile): void {
  localStorage.setItem(STORAGE_KEYS.PROFILE, JSON.stringify(profile));
}

export function loadExpenses(): ExpenseItem[] {
  const data = localStorage.getItem(STORAGE_KEYS.EXPENSES);
  if (data) {
    try { return JSON.parse(data); } catch { /* fallback */ }
  }
  return generateSampleExpenses();
}

export function saveExpenses(expenses: ExpenseItem[]): void {
  localStorage.setItem(STORAGE_KEYS.EXPENSES, JSON.stringify(expenses));
}

export function loadCategories(): BudgetCategory[] {
  const data = localStorage.getItem(STORAGE_KEYS.CATEGORIES);
  if (data) {
    try { return JSON.parse(data); } catch { /* fallback */ }
  }
  return DEFAULT_CATEGORIES;
}

export function saveCategories(categories: BudgetCategory[]): void {
  localStorage.setItem(STORAGE_KEYS.CATEGORIES, JSON.stringify(categories));
}

export function loadDebts(): DebtItem[] {
  const data = localStorage.getItem(STORAGE_KEYS.DEBTS);
  if (data) {
    try { return JSON.parse(data); } catch { /* fallback */ }
  }
  return DEFAULT_DEBTS;
}

export function saveDebts(debts: DebtItem[]): void {
  localStorage.setItem(STORAGE_KEYS.DEBTS, JSON.stringify(debts));
}

export function loadGoals(): GoalItem[] {
  const data = localStorage.getItem(STORAGE_KEYS.GOALS);
  if (data) {
    try { return JSON.parse(data); } catch { /* fallback */ }
  }
  return DEFAULT_GOALS;
}

export function saveGoals(goals: GoalItem[]): void {
  localStorage.setItem(STORAGE_KEYS.GOALS, JSON.stringify(goals));
}

export function loadEmergencyFund(): EmergencyFund {
  const data = localStorage.getItem(STORAGE_KEYS.EMERGENCY);
  if (data) {
    try { return JSON.parse(data); } catch { /* fallback */ }
  }
  return DEFAULT_EMERGENCY;
}

export function saveEmergencyFund(fund: EmergencyFund): void {
  localStorage.setItem(STORAGE_KEYS.EMERGENCY, JSON.stringify(fund));
}

export function loadDemoData() {
  saveProfile({ ...DEFAULT_PROFILE, isOnboarded: true });
  saveExpenses(generateSampleExpenses());
  saveCategories(DEFAULT_CATEGORIES);
  saveDebts(DEFAULT_DEBTS);
  saveGoals(DEFAULT_GOALS);
  saveEmergencyFund(DEFAULT_EMERGENCY);
}

export function resetAllData() {
  localStorage.removeItem(STORAGE_KEYS.PROFILE);
  localStorage.removeItem(STORAGE_KEYS.EXPENSES);
  localStorage.removeItem(STORAGE_KEYS.CATEGORIES);
  localStorage.removeItem(STORAGE_KEYS.DEBTS);
  localStorage.removeItem(STORAGE_KEYS.GOALS);
  localStorage.removeItem(STORAGE_KEYS.EMERGENCY);
}

/**
 * Generate CSV for Track A Etsy Digital Spreadsheet export format
 */
export function generateEtsySpreadsheetCSV(
  profile: UserProfile,
  categories: BudgetCategory[],
  expenses: ExpenseItem[],
  debts: DebtItem[]
): string {
  let csv = `=== SMARTBUDGET AI - DIGITAL SPREADSHEET TEMPLATE ===\n`;
  csv += `Currency,${profile.currencyCode} (${profile.currencySymbol})\n`;
  csv += `Household,${profile.householdType}\n`;
  csv += `Geography,${profile.geography}\n\n`;

  csv += `--- BUDGET CATEGORIES & MONTHLY ALLOCATIONS ---\n`;
  csv += `Category Name,Planned Monthly (${profile.currencySymbol}),Type,Icon\n`;
  categories.forEach(c => {
    csv += `"${c.name}",${c.plannedMonthly},${c.isEssential ? 'Needs' : 'Wants'},${c.iconName}\n`;
  });

  csv += `\n--- DEBT PAYOFF TRACKER ---\n`;
  csv += `Debt Name,Current Balance (${profile.currencySymbol}),APR (%),Min Payment (${profile.currencySymbol}),Type\n`;
  debts.forEach(d => {
    csv += `"${d.name}",${d.balance},${d.apr},${d.minPayment},${d.type}\n`;
  });

  csv += `\n--- RECENT EXPENSE LOG ---\n`;
  csv += `Date,Title,Amount (${profile.currencySymbol}),Category,Tier,Recurring\n`;
  expenses.forEach(e => {
    const cat = categories.find(c => c.id === e.categoryId)?.name || e.categoryId;
    csv += `${e.date},"${e.title}",${e.amount},"${cat}",${e.tier},${e.isRecurring ? 'Yes' : 'No'}\n`;
  });

  csv += `\n--- FORMULA REFERENCE SHEET (GOOGLE SHEETS / EXCEL) ---\n`;
  csv += `Total Income,=SUM(B5:B10)\n`;
  csv += `Total Expenses,=SUM(C15:C500)\n`;
  csv += `Pace Variance,=IF(PeriodSpent>ExpectedPace,"RED ZONE","GREEN ZONE")\n`;
  csv += `Snowball Payoff,=PMT(APR/12, Months, -Balance)\n`;

  return csv;
}
