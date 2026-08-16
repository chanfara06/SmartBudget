import { 
  IncomeSource, 
  ExpenseItem, 
  BudgetCategory, 
  DebtItem, 
  StrategyType, 
  DebtPayoffPlan, 
  AmortizationMonth,
  ZoneAnalysis,
  UserProfile,
  GoalItem
} from '../types';

/**
 * Calculates total normalized monthly income from various income sources & frequencies
 */
export function calculateMonthlyIncome(incomeSources: IncomeSource[]): number {
  if (!incomeSources || incomeSources.length === 0) return 0;
  
  return incomeSources.reduce((total, source) => {
    switch (source.frequency) {
      case 'daily':
        return total + source.amount * 30.4375;
      case 'weekly':
        return total + source.amount * 4.3333;
      case 'biweekly':
        return total + source.amount * 2.1666;
      case 'monthly':
        return total + source.amount;
      case 'irregular':
        // Conservative 80% weight for irregular income streams
        return total + source.amount * 0.8;
      default:
        return total + source.amount;
    }
  }, 0);
}

/**
 * Returns total planned monthly budget from categories
 */
export function calculateTotalMonthlyBudget(categories: BudgetCategory[]): number {
  return categories.reduce((sum, c) => sum + (c.plannedMonthly || 0), 0);
}

/**
 * Calculates essential monthly expenses (Needs only)
 */
export function calculateEssentialMonthlyExpenses(categories: BudgetCategory[]): number {
  return categories
    .filter(c => c.isEssential)
    .reduce((sum, c) => sum + (c.plannedMonthly || 0), 0);
}

/**
 * Calculates historical adaptive category baselines using weighted 8-week average
 * (Recency weight is higher for the most recent 2 weeks)
 */
export function calculateCategoryBaselines(
  expenses: ExpenseItem[], 
  categories: BudgetCategory[]
): Record<string, number> {
  const baselines: Record<string, number> = {};
  const now = new Date();
  
  categories.forEach(cat => {
    const catExpenses = expenses.filter(e => e.categoryId === cat.id);
    if (catExpenses.length === 0) {
      baselines[cat.id] = cat.plannedMonthly;
      return;
    }

    // Group expenses into weekly buckets for past 8 weeks
    const weekBuckets = [0, 0, 0, 0, 0, 0, 0, 0];
    catExpenses.forEach(exp => {
      const expDate = new Date(exp.date);
      const diffDays = Math.floor((now.getTime() - expDate.getTime()) / (1000 * 3600 * 24));
      const weekIndex = Math.floor(diffDays / 7);
      if (weekIndex >= 0 && weekIndex < 8) {
        weekBuckets[weekIndex] += exp.amount;
      }
    });

    // Weights: W0 (last week)=0.25, W1=0.20, W2=0.15, W3=0.12, W4=0.10, W5=0.08, W6=0.05, W7=0.05
    const weights = [0.25, 0.20, 0.15, 0.12, 0.10, 0.08, 0.05, 0.05];
    let weightedWeeklyAvg = 0;
    let totalWeight = 0;

    weekBuckets.forEach((spent, i) => {
      weightedWeeklyAvg += spent * weights[i];
      totalWeight += weights[i];
    });

    const monthlyBaseline = (weightedWeeklyAvg / totalWeight) * 4.3333;
    baselines[cat.id] = Math.round(monthlyBaseline * 100) / 100;
  });

  return baselines;
}

/**
 * Section 4.2 Deterministic Zone Detection Engine
 */
export function calculateZoneAnalysis(
  expenses: ExpenseItem[],
  categories: BudgetCategory[],
  totalMonthlyIncome: number,
  refDate: Date = new Date()
): ZoneAnalysis {
  const year = refDate.getFullYear();
  const month = refDate.getMonth();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const currentDay = Math.max(1, Math.min(refDate.getDate(), daysInMonth));

  // Filter current month expenses
  const monthExpenses = expenses.filter(e => {
    const d = new Date(e.date);
    return d.getFullYear() === year && d.getMonth() === month;
  });

  const periodSpent = monthExpenses.reduce((sum, e) => sum + e.amount, 0);
  const totalMonthlyBudget = calculateTotalMonthlyBudget(categories) || (totalMonthlyIncome * 0.9);

  // Daily Allowance & Pace
  const dailyAllowance = (totalMonthlyBudget - periodSpent) / Math.max(1, daysInMonth - currentDay + 1);
  const currentDailyPace = periodSpent / currentDay;

  // Expected pace so far
  const expectedPaceSoFar = (totalMonthlyBudget / daysInMonth) * currentDay;

  // Variance % formula
  const variancePercent = expectedPaceSoFar > 0 
    ? ((periodSpent - expectedPaceSoFar) / expectedPaceSoFar) * 100 
    : 0;

  // Pace over last 14 days
  const fourteenDaysAgo = new Date(refDate.getTime() - 14 * 24 * 3600 * 1000);
  const last14Expenses = expenses.filter(e => new Date(e.date) >= fourteenDaysAgo);
  const spentLast14 = last14Expenses.reduce((sum, e) => sum + e.amount, 0);
  const dailyAvgPace14Days = last14Expenses.length > 0 ? spentLast14 / 14 : currentDailyPace;

  const daysRemaining = daysInMonth - currentDay;
  const projectedMonthEnd = Math.round((periodSpent + dailyAvgPace14Days * daysRemaining) * 100) / 100;

  // Zone determination
  let zone: 'RED' | 'BALANCED' | 'GREEN' = 'BALANCED';
  if (variancePercent >= 20) {
    zone = 'RED';
  } else if (variancePercent <= -10) {
    zone = 'GREEN';
  } else {
    zone = 'BALANCED';
  }

  // Real Surplus
  const surplusAmount = Math.max(0, totalMonthlyIncome - projectedMonthEnd);

  const mathProof = `Formula: Variance = (Period Spent ${periodSpent.toFixed(2)} - Expected ${expectedPaceSoFar.toFixed(2)}) / Expected * 100 = ${variancePercent.toFixed(1)}%. Projected month-end: ${projectedMonthEnd.toFixed(2)} based on 14-day daily pace (${dailyAvgPace14Days.toFixed(2)}/day).`;

  return {
    zone,
    variancePercent: Math.round(variancePercent * 10) / 10,
    periodSpent: Math.round(periodSpent * 100) / 100,
    expectedPeriodBudget: Math.round(expectedPaceSoFar * 100) / 100,
    dailyPace: Math.round(currentDailyPace * 100) / 100,
    dailyAllowance: Math.round(Math.max(0, dailyAllowance) * 100) / 100,
    projectedMonthEnd,
    monthlyBudget: Math.round(totalMonthlyBudget * 100) / 100,
    surplusAmount: Math.round(surplusAmount * 100) / 100,
    mathProof,
  };
}

/**
 * Section 4.4 Debt Freedom Engine - Real Amortization Schedule & Strategy Sorting
 */
export function calculateDebtAmortization(
  debts: DebtItem[],
  strategy: StrategyType,
  extraMonthlyPayment: number = 0
): DebtPayoffPlan {
  if (!debts || debts.length === 0) {
    return {
      strategy,
      totalMonths: 0,
      totalInterestPaid: 0,
      payoffDate: new Date().toLocaleDateString('en-US', { month: 'short', year: 'numeric' }),
      monthlyTotalPayment: 0,
      schedule: [],
      savingsVersusMinimumOnly: 0,
    };
  }

  // Clone debts so we can modify balances during iteration
  let workingDebts = debts.map(d => ({ ...d }));

  // Maximum values for Hybrid scoring normalization
  const maxApr = Math.max(...debts.map(d => d.apr), 1);
  const maxBalance = Math.max(...debts.map(d => d.balance), 1);

  // Strategy Sorting logic
  const sortDebts = (debtList: typeof workingDebts) => {
    return [...debtList].sort((a, b) => {
      if (strategy === 'snowball') {
        return a.balance - b.balance; // Smallest balance first
      } else if (strategy === 'avalanche') {
        return b.apr - a.apr; // Highest APR first
      } else if (strategy === 'hybrid') {
        const scoreA = (a.apr / maxApr) * 0.5 + (1 - a.balance / maxBalance) * 0.5;
        const scoreB = (b.apr / maxApr) * 0.5 + (1 - b.balance / maxBalance) * 0.5;
        return scoreB - scoreA;
      } else if (strategy === 'custom') {
        return (a.customPriorityOrder || 0) - (b.customPriorityOrder || 0);
      }
      return 0;
    });
  };

  workingDebts = sortDebts(workingDebts);

  const initialTotalMinPayment = debts.reduce((sum, d) => sum + d.minPayment, 0);
  const totalMonthlyCommitment = initialTotalMinPayment + extraMonthlyPayment;

  // Run minimums-only scenario to calculate baseline interest cost for comparison
  const minOnlyInterest = calculateMinimumsOnlyInterest(debts);

  // Month-by-month simulation
  const schedule: AmortizationMonth[] = [];
  let monthCount = 0;
  let accumulatedInterest = 0;
  const maxSafetyMonths = 360; // 30 years limit safety cap

  const startDate = new Date();

  while (workingDebts.some(d => d.balance > 0.01) && monthCount < maxSafetyMonths) {
    monthCount++;
    const simDate = new Date(startDate.getFullYear(), startDate.getMonth() + monthCount, 1);
    const dateStr = simDate.toLocaleDateString('en-US', { month: 'short', year: 'numeric' });

    let monthInterest = 0;
    let monthPrincipal = 0;
    let availableExtra = extraMonthlyPayment;

    // 1. Calculate interest accrued this month for all active debts
    workingDebts.forEach(d => {
      if (d.balance > 0) {
        const interest = d.balance * (d.apr / 100 / 12);
        monthInterest += interest;
        accumulatedInterest += interest;
      }
    });

    // Re-sort to ensure roll-over target is correct
    workingDebts = sortDebts(workingDebts);

    // 2. Pay minimum payments
    const monthBreakdown: AmortizationMonth['debtBreakdown'] = [];

    workingDebts.forEach(d => {
      if (d.balance <= 0) {
        // Roll over this debt's minimum payment to extra payment pool!
        availableExtra += d.minPayment;
        return;
      }

      const interest = d.balance * (d.apr / 100 / 12);
      let payment = Math.min(d.minPayment, d.balance + interest);

      if (payment < interest) {
        // Negative amortization protection: payment must cover interest
        payment = interest + 1;
      }

      const principal = Math.max(0, payment - interest);
      d.balance = Math.max(0, d.balance - principal);
      monthPrincipal += principal;

      monthBreakdown.push({
        debtId: d.id,
        debtName: d.name,
        payment: Math.round(payment * 100) / 100,
        interest: Math.round(interest * 100) / 100,
        balance: Math.round(d.balance * 100) / 100,
      });
    });

    // 3. Apply accumulated extra funds to the TOP ranked active debt
    const topActiveDebt = workingDebts.find(d => d.balance > 0);
    if (topActiveDebt && availableExtra > 0) {
      const extraToApply = Math.min(availableExtra, topActiveDebt.balance);
      topActiveDebt.balance -= extraToApply;
      monthPrincipal += extraToApply;

      // Update breakdown for top debt
      const item = monthBreakdown.find(b => b.debtId === topActiveDebt.id);
      if (item) {
        item.payment += extraToApply;
        item.balance = Math.round(topActiveDebt.balance * 100) / 100;
      }
    }

    const remainingTotalBalance = workingDebts.reduce((sum, d) => sum + Math.max(0, d.balance), 0);

    schedule.push({
      month: monthCount,
      dateStr,
      totalInterestPaid: Math.round(accumulatedInterest * 100) / 100,
      totalPrincipalPaid: Math.round(monthPrincipal * 100) / 100,
      remainingBalance: Math.round(remainingTotalBalance * 100) / 100,
      debtBreakdown: monthBreakdown,
    });
  }

  const finalDate = new Date(startDate.getFullYear(), startDate.getMonth() + monthCount, 1);
  const payoffDateStr = finalDate.toLocaleDateString('en-US', { month: 'short', year: 'numeric' });

  const savings = Math.max(0, minOnlyInterest - accumulatedInterest);

  return {
    strategy,
    totalMonths: monthCount,
    totalInterestPaid: Math.round(accumulatedInterest * 100) / 100,
    payoffDate: payoffDateStr,
    monthlyTotalPayment: Math.round(totalMonthlyCommitment * 100) / 100,
    schedule,
    savingsVersusMinimumOnly: Math.round(savings * 100) / 100,
  };
}

/**
 * Calculates baseline interest if user ONLY pays minimums forever
 */
function calculateMinimumsOnlyInterest(debts: DebtItem[]): number {
  let working = debts.map(d => ({ ...d }));
  let totalInterest = 0;
  let months = 0;
  while (working.some(d => d.balance > 0.01) && months < 360) {
    months++;
    working.forEach(d => {
      if (d.balance > 0) {
        const interest = d.balance * (d.apr / 100 / 12);
        totalInterest += interest;
        const payment = Math.min(d.minPayment, d.balance + interest);
        const principal = Math.max(0, payment - interest);
        d.balance = Math.max(0, d.balance - principal);
      }
    });
  }
  return totalInterest;
}

/**
 * Section 4.5 Emergency Fund & Surplus Target Formulas
 */
export function calculateEmergencyFundTarget(
  profile: UserProfile, 
  essentialMonthlyBudget: number
): { targetAmount: number; recommendedMonths: number; mathProof: string } {
  const isIrregular = profile.incomeSources.some(s => s.frequency === 'irregular' || s.frequency === 'daily' || !s.isStable);
  
  let recommendedMonths = 6;
  if (isIrregular) {
    recommendedMonths = 9;
  } else if (profile.householdType === 'couple_with_kids' || profile.householdType === 'single_parent') {
    recommendedMonths = 6;
  } else if (profile.householdType === 'single') {
    recommendedMonths = 3;
  }

  const targetAmount = Math.round(essentialMonthlyBudget * recommendedMonths);
  const mathProof = `Formula: Essential Expenses (${essentialMonthlyBudget.toFixed(2)}) × ${recommendedMonths} months (based on ${isIrregular ? 'irregular income' : 'income profile'}) = ${targetAmount.toFixed(2)}.`;

  return {
    targetAmount,
    recommendedMonths,
    mathProof,
  };
}
