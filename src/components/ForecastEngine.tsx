import React, { useState } from 'react';
import { ExpenseItem, BudgetCategory, UserProfile, DebtItem, GoalItem } from '../types';
import { calculateZoneAnalysis, calculateMonthlyIncome, calculateTotalMonthlyBudget, calculateDebtAmortization } from '../lib/calcEngine';
import { Sliders, AlertTriangle, Zap, ArrowRight, ShieldCheck } from 'lucide-react';

interface ForecastEngineProps {
  expenses: ExpenseItem[];
  categories: BudgetCategory[];
  profile: UserProfile;
  debts: DebtItem[];
  goals: GoalItem[];
}

export const ForecastEngine: React.FC<ForecastEngineProps> = ({
  expenses,
  categories,
  profile,
  debts,
  goals,
}) => {
  const totalIncome = calculateMonthlyIncome(profile.incomeSources);
  const analysis = calculateZoneAnalysis(expenses, categories, totalIncome);

  // What-If Simulator sliders (Category delta multipliers or specific budget tweaks)
  const [sliderMods, setSliderMods] = useState<Record<string, number>>({});

  const handleSliderChange = (catId: string, deltaPercent: number) => {
    setSliderMods({ ...sliderMods, [catId]: deltaPercent });
  };

  // Compute modified budget & surplus from sliders
  let simulatedBudget = 0;
  categories.forEach(c => {
    const mod = sliderMods[c.id] || 0;
    const tweaked = c.plannedMonthly * (1 + mod / 100);
    simulatedBudget += tweaked;
  });

  const simulatedSurplus = Math.max(0, totalIncome - simulatedBudget);
  const originalSurplus = analysis.surplusAmount;
  const extraSurplusGenerated = simulatedSurplus - originalSurplus;

  // Impact on Debt Amortization if extra surplus applied
  const baseDebtPlan = calculateDebtAmortization(debts, 'snowball', 0);
  const simulatedDebtPlan = calculateDebtAmortization(debts, 'snowball', extraSurplusGenerated > 0 ? extraSurplusGenerated * 0.5 : 0);

  const monthsSavedOnDebt = baseDebtPlan.totalMonths - simulatedDebtPlan.totalMonths;
  const interestSavedOnDebt = baseDebtPlan.totalInterestPaid - simulatedDebtPlan.totalInterestPaid;

  return (
    <div className="space-y-6 pb-12">
      
      {/* Top Header */}
      <div className="bg-zinc-900 border border-zinc-800 p-6 rounded-2xl shadow-xl">
        <h2 className="text-xl font-bold text-white">Forecast & Interactive What-If Simulator</h2>
        <p className="text-xs text-zinc-400 mt-1">
          Simulate spending changes in real time and observe exact impacts on your debt-free target date and savings rate.
        </p>
      </div>

      {/* Current Pace Forecast Warning Card */}
      <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6 shadow-xl space-y-4">
        <div className="flex items-center space-x-3">
          <div className="p-3 rounded-xl bg-[#FF6B1A]/20 text-[#FF6B1A]">
            <Zap className="w-6 h-6" />
          </div>
          <div>
            <h3 className="text-base font-bold text-white">Month-End Pace Forecast</h3>
            <span className="text-xs text-zinc-400 font-mono">
              Calculation based on your last 14 days of spending ({profile.currencySymbol}{(analysis.dailyPace).toFixed(2)}/day).
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
          <div className="bg-zinc-800/80 p-4 rounded-xl border border-zinc-700">
            <span className="text-xs text-zinc-400">Current Spent Month-to-Date</span>
            <div className="text-xl font-extrabold text-white mt-1">
              {profile.currencySymbol}{analysis.periodSpent.toFixed(2)}
            </div>
          </div>

          <div className="bg-zinc-800/80 p-4 rounded-xl border border-zinc-700">
            <span className="text-xs text-zinc-400">Projected Month-End Total</span>
            <div className={`text-xl font-extrabold mt-1 ${analysis.projectedMonthEnd > analysis.monthlyBudget ? 'text-red-400' : 'text-emerald-400'}`}>
              {profile.currencySymbol}{analysis.projectedMonthEnd.toFixed(2)}
            </div>
          </div>

          <div className="bg-zinc-800/80 p-4 rounded-xl border border-zinc-700">
            <span className="text-xs text-zinc-400">Monthly Budget Threshold</span>
            <div className="text-xl font-extrabold text-[#FF6B1A] mt-1">
              {profile.currencySymbol}{analysis.monthlyBudget.toFixed(2)}
            </div>
          </div>
        </div>

        <p className="text-[11px] text-zinc-400 italic bg-zinc-950 p-3 rounded-xl border border-zinc-800">
          * Transparent math note: Estimate is strictly calculated from historical 14-day daily pace projection, not a speculative AI guess.
        </p>
      </div>

      {/* Interactive What-If Simulator */}
      <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6 shadow-xl space-y-6">
        <div className="flex justify-between items-center border-b border-zinc-800 pb-4">
          <div>
            <h3 className="text-base font-bold text-white flex items-center space-x-2">
              <Sliders className="w-5 h-5 text-[#FF6B1A]" />
              <span>What-If Category Spending Simulator</span>
            </h3>
            <p className="text-xs text-zinc-400 mt-0.5">
              Drag category sliders to trim or expand spending and see live ripple effects.
            </p>
          </div>

          <button
            onClick={() => setSliderMods({})}
            className="text-xs text-zinc-400 hover:text-white underline cursor-pointer"
          >
            Reset Sliders
          </button>
        </div>

        {/* Impact Live Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 bg-zinc-950 p-5 rounded-2xl border border-zinc-800">
          <div>
            <span className="text-xs text-zinc-400">New Monthly Surplus</span>
            <div className="text-2xl font-extrabold text-emerald-400 mt-1">
              {profile.currencySymbol}{simulatedSurplus.toFixed(2)}
            </div>
            <span className="text-[11px] text-zinc-400">
              {extraSurplusGenerated >= 0 ? `+${profile.currencySymbol}${extraSurplusGenerated.toFixed(2)} extra surplus` : `${profile.currencySymbol}${extraSurplusGenerated.toFixed(2)} surplus reduction`}
            </span>
          </div>

          <div>
            <span className="text-xs text-zinc-400">Impact on Debt Payoff</span>
            <div className="text-xl font-bold text-[#FF6B1A] mt-1">
              {monthsSavedOnDebt > 0 ? `${monthsSavedOnDebt} month(s) faster!` : 'No debt change'}
            </div>
            <span className="text-[11px] text-zinc-400">
              {interestSavedOnDebt > 0 ? `Saves ${profile.currencySymbol}${interestSavedOnDebt.toFixed(2)} in interest` : 'Adjust sliders to create surplus'}
            </span>
          </div>

          <div>
            <span className="text-xs text-zinc-400">Simulated Debt Free Date</span>
            <div className="text-xl font-bold text-white mt-1">
              {simulatedDebtPlan.payoffDate || 'N/A'}
            </div>
            <span className="text-[11px] text-zinc-400">Strategy: Snowball Rollover</span>
          </div>
        </div>

        {/* Sliders list */}
        <div className="space-y-4 pt-2">
          {categories.map(cat => {
            const mod = sliderMods[cat.id] || 0;
            const tweaked = cat.plannedMonthly * (1 + mod / 100);

            return (
              <div key={cat.id} className="p-4 bg-zinc-800/60 border border-zinc-700/60 rounded-xl space-y-2">
                <div className="flex justify-between items-center text-xs">
                  <span className="font-bold text-white text-sm">{cat.name}</span>
                  <div className="text-right">
                    <span className="font-mono font-bold text-white text-sm">
                      {profile.currencySymbol}{tweaked.toFixed(0)}
                    </span>
                    <span className={`ml-2 font-mono ${mod < 0 ? 'text-emerald-400 font-bold' : mod > 0 ? 'text-red-400 font-bold' : 'text-zinc-400'}`}>
                      ({mod > 0 ? `+${mod}%` : `${mod}%`})
                    </span>
                  </div>
                </div>

                <div className="flex items-center space-x-3">
                  <span className="text-[10px] text-emerald-400 w-12 text-left">-50% (Cut)</span>
                  <input
                    type="range"
                    min="-50"
                    max="50"
                    step="5"
                    value={mod}
                    onChange={(e) => handleSliderChange(cat.id, parseInt(e.target.value))}
                    className="w-full accent-[#FF6B1A] h-2 bg-zinc-800 rounded-lg appearance-none cursor-pointer"
                  />
                  <span className="text-[10px] text-red-400 w-12 text-right">+50% (Increase)</span>
                </div>
              </div>
            );
          })}
        </div>

      </div>

    </div>
  );
};
