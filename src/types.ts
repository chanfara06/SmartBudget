export type CurrencyCode = 'USD' | 'EUR' | 'GBP' | 'JPY' | 'AED' | 'SAR' | 'EGP' | 'INR' | 'BRL' | 'CAD' | 'AUD' | 'KES' | 'CUSTOM';

export type IncomeFrequency = 'daily' | 'weekly' | 'biweekly' | 'monthly' | 'irregular';

export type IncomeType = 
  | 'fixed_salary' 
  | 'hourly_wage' 
  | 'daily_wage' 
  | 'freelance_gig' 
  | 'seasonal_agriculture' 
  | 'business_owner' 
  | 'retiree_pension' 
  | 'student_allowance' 
  | 'unemployed_benefits' 
  | 'no_income';

export type HouseholdType = 
  | 'single' 
  | 'couple_no_kids' 
  | 'couple_with_kids' 
  | 'single_parent' 
  | 'multi_generational' 
  | 'shared_housemates';

export type GeographyType = 'urban' | 'semi_urban' | 'rural';

export type BankingAccess = 'full_bank_cards' | 'basic_bank' | 'cash_only' | 'mobile_money';

export type DebtType = 
  | 'credit_card' 
  | 'personal_loan' 
  | 'family_informal' 
  | 'bnpl' 
  | 'mortgage' 
  | 'car_loan' 
  | 'student_loan';

export type SpendingPersonality = 'strict' | 'balanced' | 'gentle';

export type StrategyType = 'snowball' | 'avalanche' | 'hybrid' | 'custom';

export type ExpenseTier = 'needs' | 'wants' | 'savings';

export type ZoneStatus = 'RED' | 'BALANCED' | 'GREEN';

export type TimeScale = 'daily' | 'weekly' | 'monthly' | 'yearly' | 'custom';

export interface IncomeSource {
  id: string;
  name: string;
  amount: number;
  frequency: IncomeFrequency;
  isStable: boolean;
}

export interface UserProfile {
  name: string;
  currencyCode: CurrencyCode;
  currencySymbol: string;
  incomeSources: IncomeSource[];
  householdType: HouseholdType;
  kidsCount: number;
  geography: GeographyType;
  bankingAccess: BankingAccess;
  personality: SpendingPersonality;
  coachingTone: 'gentle' | 'balanced' | 'strict';
  theme: 'dark' | 'light';
  isOnboarded: boolean;
  hasCar: boolean;
  rentOrOwn: 'rent' | 'own' | 'family_owned';
}

export interface ExpenseItem {
  id: string;
  title: string;
  amount: number;
  categoryId: string;
  date: string; // ISO format YYYY-MM-DD
  tier: ExpenseTier;
  isRecurring: boolean;
  tags?: string[];
  note?: string;
}

export interface BudgetCategory {
  id: string;
  name: string;
  plannedMonthly: number;
  isEssential: boolean;
  iconName: string;
  color: string;
}

export interface DebtItem {
  id: string;
  name: string;
  balance: number;
  apr: number; // percentage e.g. 18.5
  minPayment: number;
  type: DebtType;
  customPriorityOrder?: number;
}

export interface GoalItem {
  id: string;
  name: string;
  targetAmount: number;
  currentAmount: number;
  targetDate?: string;
  monthlyContribution: number;
  category: 'house' | 'car' | 'wedding' | 'education' | 'travel' | 'emergency' | 'other';
  iconName: string;
}

export interface EmergencyFund {
  targetMonths: number; // e.g., 3, 6, 9, 12
  currentAmount: number;
  overrideEssentialExpense?: number;
}

export interface AmortizationMonth {
  month: number;
  dateStr: string;
  totalInterestPaid: number;
  totalPrincipalPaid: number;
  remainingBalance: number;
  debtBreakdown: { debtId: string; debtName: string; payment: number; interest: number; balance: number }[];
}

export interface DebtPayoffPlan {
  strategy: StrategyType;
  totalMonths: number;
  totalInterestPaid: number;
  payoffDate: string;
  monthlyTotalPayment: number;
  schedule: AmortizationMonth[];
  savingsVersusMinimumOnly: number; // interest saved compared to minimum-only payments
}

export interface ZoneAnalysis {
  zone: ZoneStatus;
  variancePercent: number;
  periodSpent: number;
  expectedPeriodBudget: number;
  dailyPace: number;
  dailyAllowance: number;
  projectedMonthEnd: number;
  monthlyBudget: number;
  surplusAmount: number;
  mathProof: string;
}

export interface NudgeItem {
  id: string;
  zone: ZoneStatus;
  title: string;
  message: string;
  enhancedMessage?: string;
  mathProof: string;
  actionTitle?: string;
  actionTab?: string;
  timestamp: string;
}
