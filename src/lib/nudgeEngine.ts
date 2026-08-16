import { ZoneAnalysis, UserProfile, DebtItem, GoalItem, NudgeItem } from '../types';

export function generateSmartNudges(
  analysis: ZoneAnalysis,
  profile: UserProfile,
  debts: DebtItem[],
  goals: GoalItem[]
): NudgeItem[] {
  const nudges: NudgeItem[] = [];
  const symbol = profile.currencySymbol;
  const now = new Date().toISOString();

  // 1. Zone-Based Core Nudges
  if (analysis.zone === 'RED') {
    nudges.push({
      id: 'nudge_red_1',
      zone: 'RED',
      title: 'Pace Warning: Red Zone Detected',
      message: `Spending is running ${analysis.variancePercent.toFixed(1)}% over expected monthly pace. At your current pace of ${symbol}${analysis.dailyPace.toFixed(2)}/day, month-end projection reaches ${symbol}${analysis.projectedMonthEnd.toFixed(2)} vs budget ${symbol}${analysis.monthlyBudget.toFixed(2)}.`,
      mathProof: analysis.mathProof,
      actionTitle: 'Review High Expenses',
      actionTab: 'expenses',
      timestamp: now,
    });

    if (profile.geography === 'urban' && profile.hasCar) {
      nudges.push({
        id: 'nudge_red_transport',
        zone: 'RED',
        title: 'Urban Commute Nudge',
        message: `Your transport pace is elevated. Shifting 2 short trips per week to transit or walking could free approximately ${symbol}${(analysis.dailyPace * 2).toFixed(2)} to help bring you back to the Amber zone.`,
        mathProof: `Based on your urban profile & daily pace (${symbol}${analysis.dailyPace}/day).`,
        actionTitle: 'Log Transport',
        actionTab: 'expenses',
        timestamp: now,
      });
    }
  } else if (analysis.zone === 'GREEN') {
    const surplus = analysis.surplusAmount;
    nudges.push({
      id: 'nudge_green_1',
      zone: 'GREEN',
      title: 'Surplus Opportunity: Green Zone',
      message: `Great pace! You are spending ${Math.abs(analysis.variancePercent).toFixed(1)}% under expected budget. You have a projected surplus of ${symbol}${surplus.toFixed(2)} this month.`,
      mathProof: analysis.mathProof,
      actionTitle: 'Allocate Surplus',
      actionTab: 'forecast',
      timestamp: now,
    });

    if (debts.length > 0) {
      const topDebt = [...debts].sort((a, b) => b.apr - a.apr)[0];
      const extraPay = Math.min(surplus * 0.5, surplus);
      nudges.push({
        id: 'nudge_green_debt',
        zone: 'GREEN',
        title: `Accelerate ${topDebt.name}`,
        message: `Putting ${symbol}${extraPay.toFixed(2)} (50% of your projected surplus) into ${topDebt.name} (APR ${topDebt.apr}%) will cut down interest and speed up your debt-free target.`,
        mathProof: `50% of detected surplus (${symbol}${surplus.toFixed(2)}) applied to top debt ${topDebt.name}.`,
        actionTitle: 'Go to Debt Center',
        actionTab: 'debt',
        timestamp: now,
      });
    }

    if (profile.kidsCount > 0 && surplus > 30) {
      nudges.push({
        id: 'nudge_green_family',
        zone: 'GREEN',
        title: 'Family Activity Budget',
        message: `With ${symbol}${surplus.toFixed(2)} surplus building, you can comfortably set aside ${symbol}${(surplus * 0.2).toFixed(2)} for a low-cost family outing without touching essential savings goals.`,
        mathProof: `20% of current computed surplus ${symbol}${surplus.toFixed(2)}.`,
        actionTitle: 'Add Goal',
        actionTab: 'goals',
        timestamp: now,
      });
    }
  } else {
    // BALANCED ZONE
    nudges.push({
      id: 'nudge_balanced_1',
      zone: 'BALANCED',
      title: 'Steady Financial Rhythm',
      message: `You are right on track. Spending is within ${analysis.variancePercent >= 0 ? '+' : ''}${analysis.variancePercent.toFixed(1)}% of your planned budget pace. Your safe daily allowance is ${symbol}${analysis.dailyAllowance.toFixed(2)}/day.`,
      mathProof: analysis.mathProof,
      actionTitle: 'View Time Scale',
      actionTab: 'analytics',
      timestamp: now,
    });
  }

  // 2. Debt Specific Nudge
  if (debts.length > 0) {
    const totalDebt = debts.reduce((sum, d) => sum + d.balance, 0);
    const minSum = debts.reduce((sum, d) => sum + d.minPayment, 0);
    nudges.push({
      id: 'nudge_debt_overview',
      zone: analysis.zone,
      title: `Debt Snowball Active: ${debts.length} Account${debts.length > 1 ? 's' : ''}`,
      message: `Total debt balance is ${symbol}${totalDebt.toLocaleString()}. Minimum monthly commitment is ${symbol}${minSum.toLocaleString()}. Even an extra ${symbol}15/month can shave months off payoff!`,
      mathProof: `Sum of ${debts.length} debt accounts with exact balances.`,
      actionTitle: 'Optimize Debt Strategy',
      actionTab: 'debt',
      timestamp: now,
    });
  }

  return nudges;
}

/**
 * Calls backend API to enhance a nudge message with Gemini AI tone rephrasing
 */
export async function enhanceNudgeWithAI(
  nudge: NudgeItem,
  profile: UserProfile
): Promise<string> {
  try {
    const res = await fetch('/api/nudge', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        rawMessage: nudge.message,
        tone: profile.coachingTone,
        context: {
          zone: nudge.zone,
          geography: profile.geography,
          household: profile.householdType,
          personality: profile.personality,
        },
      }),
    });
    if (!res.ok) return nudge.message;
    const data = await res.json();
    return data.enhancedText || nudge.message;
  } catch {
    return nudge.message;
  }
}
