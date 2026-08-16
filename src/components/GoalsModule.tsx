import React, { useState } from 'react';
import { EmergencyFund, GoalItem, UserProfile, BudgetCategory } from '../types';
import { calculateEmergencyFundTarget, calculateEssentialMonthlyExpenses } from '../lib/calcEngine';
import { Target, ShieldCheck, Plus, Trash2, Home, Plane, Car, GraduationCap, Heart, CheckCircle } from 'lucide-react';

interface GoalsModuleProps {
  emergencyFund: EmergencyFund;
  goals: GoalItem[];
  profile: UserProfile;
  categories: BudgetCategory[];
  surplusAmount: number;
  onUpdateEmergencyFund: (fund: EmergencyFund) => void;
  onUpdateGoals: (goals: GoalItem[]) => void;
}

export const GoalsModule: React.FC<GoalsModuleProps> = ({
  emergencyFund,
  goals,
  profile,
  categories,
  surplusAmount,
  onUpdateEmergencyFund,
  onUpdateGoals,
}) => {
  const essentialMonthly = calculateEssentialMonthlyExpenses(categories);
  const targetInfo = calculateEmergencyFundTarget(profile, essentialMonthly);

  // Emergency Fund progress
  const fundPercent = targetInfo.targetAmount > 0 
    ? Math.min(100, (emergencyFund.currentAmount / targetInfo.targetAmount) * 100) 
    : 0;

  // New Goal Modal State
  const [showAddGoal, setShowAddGoal] = useState(false);
  const [goalName, setGoalName] = useState('');
  const [targetAmount, setTargetAmount] = useState('');
  const [currentAmount, setCurrentAmount] = useState('');
  const [targetDate, setTargetDate] = useState('2027-12-31');
  const [category, setCategory] = useState<GoalItem['category']>('house');

  const handleDepositEmergency = (amount: number) => {
    onUpdateEmergencyFund({
      ...emergencyFund,
      currentAmount: emergencyFund.currentAmount + amount,
    });
  };

  const handleAddGoalSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!goalName || !targetAmount) return;
    const newGoal: GoalItem = {
      id: `goal_${Date.now()}`,
      name: goalName,
      targetAmount: parseFloat(targetAmount),
      currentAmount: parseFloat(currentAmount) || 0,
      targetDate,
      monthlyContribution: Math.round(surplusAmount * 0.2),
      category,
      iconName: 'Target',
    };
    onUpdateGoals([...goals, newGoal]);
    setGoalName('');
    setTargetAmount('');
    setCurrentAmount('');
    setShowAddGoal(false);
  };

  const handleDeleteGoal = (id: string) => {
    onUpdateGoals(goals.filter(g => g.id !== id));
  };

  const handleDepositGoal = (goalId: string, amount: number) => {
    onUpdateGoals(
      goals.map(g => g.id === goalId ? { ...g, currentAmount: g.currentAmount + amount } : g)
    );
  };

  return (
    <div className="space-y-6 pb-12">
      
      {/* Top Header */}
      <div className="bg-zinc-900 border border-zinc-800 p-6 rounded-2xl shadow-xl flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h2 className="text-xl font-bold text-white flex items-center space-x-2">
            <Target className="w-6 h-6 text-[#FF6B1A]" />
            <span>Emergency Fund & Goal Tracker</span>
          </h2>
          <p className="text-xs text-zinc-400 mt-1">
            Dynamic contribution rate suggestions tied to your real surplus capacity.
          </p>
        </div>

        <button
          onClick={() => setShowAddGoal(true)}
          className="px-4 py-2.5 bg-[#FF6B1A] text-black font-semibold text-xs rounded-xl hover:bg-[#FF6B1A]/90 shadow-md shadow-[#FF6B1A]/20 flex items-center space-x-1.5 cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>Add Savings Goal</span>
        </button>
      </div>

      {/* Emergency Fund Adaptive Module */}
      <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6 shadow-xl space-y-4">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2">
          <div>
            <span className="text-xs font-bold uppercase tracking-widest text-[#FF6B1A]">Adaptive Safety Net</span>
            <h3 className="text-lg font-bold text-white">Emergency Fund Buffer</h3>
            <p className="text-xs text-zinc-400">
              {targetInfo.mathProof}
            </p>
          </div>

          <div className="flex items-center space-x-2">
            <button
              onClick={() => handleDepositEmergency(50)}
              className="px-3 py-1.5 bg-emerald-500/20 text-emerald-400 hover:bg-emerald-500/30 border border-emerald-500/30 rounded-lg text-xs font-semibold cursor-pointer"
            >
              + Deposit {profile.currencySymbol}50
            </button>
            <button
              onClick={() => handleDepositEmergency(200)}
              className="px-3 py-1.5 bg-emerald-500 text-black hover:bg-emerald-400 rounded-lg text-xs font-bold shadow-md cursor-pointer"
            >
              + Deposit {profile.currencySymbol}200
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 bg-zinc-950 p-4 rounded-xl border border-zinc-800">
          <div>
            <span className="text-xs text-zinc-400">Essential Monthly Needs</span>
            <div className="text-lg font-extrabold text-white mt-0.5">
              {profile.currencySymbol}{essentialMonthly.toFixed(2)}
            </div>
          </div>

          <div>
            <span className="text-xs text-zinc-400">Recommended Target</span>
            <div className="text-lg font-extrabold text-[#FF6B1A] mt-0.5">
              {profile.currencySymbol}{targetInfo.targetAmount.toLocaleString()} ({targetInfo.recommendedMonths} mos)
            </div>
          </div>

          <div>
            <span className="text-xs text-zinc-400">Current Balance</span>
            <div className="text-lg font-extrabold text-emerald-400 mt-0.5">
              {profile.currencySymbol}{emergencyFund.currentAmount.toLocaleString()}
            </div>
          </div>
        </div>

        {/* Progress bar */}
        <div className="space-y-1">
          <div className="flex justify-between text-xs text-zinc-400">
            <span>Buffer progress</span>
            <span className="font-bold text-emerald-400">{fundPercent.toFixed(1)}% funded</span>
          </div>
          <div className="w-full h-3.5 bg-zinc-800 rounded-full overflow-hidden p-0.5 border border-zinc-700">
            <div 
              className="h-full bg-gradient-to-r from-emerald-500 to-teal-400 rounded-full transition-all duration-500"
              style={{ width: `${fundPercent}%` }}
            />
          </div>
        </div>
      </div>

      {/* Savings Goals Grid */}
      <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6 shadow-xl space-y-4">
        <h3 className="text-base font-bold text-white">Active Savings Goals</h3>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {goals.map(g => {
            const percent = g.targetAmount > 0 ? Math.min(100, (g.currentAmount / g.targetAmount) * 100) : 0;
            const remaining = Math.max(0, g.targetAmount - g.currentAmount);

            return (
              <div key={g.id} className="bg-zinc-800/60 border border-zinc-700/60 rounded-xl p-5 space-y-3">
                <div className="flex justify-between items-start">
                  <div>
                    <h4 className="font-bold text-white text-base">{g.name}</h4>
                    <span className="text-xs text-zinc-400">Target Date: {g.targetDate || 'Flexible'}</span>
                  </div>

                  <button
                    onClick={() => handleDeleteGoal(g.id)}
                    className="p-1 text-zinc-500 hover:text-red-400 rounded"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>

                <div className="flex justify-between items-baseline">
                  <span className="text-2xl font-extrabold text-white font-mono">
                    {profile.currencySymbol}{g.currentAmount.toLocaleString()}
                  </span>
                  <span className="text-xs text-zinc-400">
                    of {profile.currencySymbol}{g.targetAmount.toLocaleString()}
                  </span>
                </div>

                {/* Progress bar */}
                <div className="w-full h-2.5 bg-zinc-800 rounded-full overflow-hidden border border-zinc-700">
                  <div 
                    className="h-full bg-[#FF6B1A] rounded-full transition-all duration-500"
                    style={{ width: `${percent}%` }}
                  />
                </div>

                <div className="flex justify-between items-center pt-2 text-xs border-t border-zinc-700/40">
                  <span className="text-zinc-400">Remaining: {profile.currencySymbol}{remaining.toLocaleString()}</span>
                  <button
                    onClick={() => handleDepositGoal(g.id, 100)}
                    className="px-2.5 py-1 bg-[#FF6B1A]/20 text-[#FF6B1A] hover:bg-[#FF6B1A]/30 border border-[#FF6B1A]/40 rounded-lg font-semibold cursor-pointer"
                  >
                    + Deposit {profile.currencySymbol}100
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Add Goal Modal */}
      {showAddGoal && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-zinc-900 border border-zinc-800 rounded-2xl max-w-md w-full p-6 space-y-4 shadow-2xl">
            <div className="flex justify-between items-center border-b border-zinc-800 pb-3">
              <h3 className="text-lg font-bold text-white">Add Savings Goal</h3>
              <button onClick={() => setShowAddGoal(false)} className="text-zinc-400 hover:text-white">✕</button>
            </div>

            <form onSubmit={handleAddGoalSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-zinc-300 mb-1">Goal Name</label>
                <input
                  type="text"
                  required
                  value={goalName}
                  onChange={(e) => setGoalName(e.target.value)}
                  placeholder="e.g. House Down Payment, Car, Family Vacation"
                  className="w-full bg-zinc-800 border border-zinc-700 rounded-xl px-4 py-2.5 text-white text-sm focus:outline-none focus:border-[#FF6B1A]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-zinc-300 mb-1">Target Amount ({profile.currencySymbol})</label>
                  <input
                    type="number"
                    required
                    value={targetAmount}
                    onChange={(e) => setTargetAmount(e.target.value)}
                    placeholder="10000"
                    className="w-full bg-zinc-800 border border-zinc-700 rounded-xl px-4 py-2.5 text-white text-sm focus:outline-none focus:border-[#FF6B1A]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-zinc-300 mb-1">Initial Balance ({profile.currencySymbol})</label>
                  <input
                    type="number"
                    value={currentAmount}
                    onChange={(e) => setCurrentAmount(e.target.value)}
                    placeholder="0"
                    className="w-full bg-zinc-800 border border-zinc-700 rounded-xl px-4 py-2.5 text-white text-sm focus:outline-none focus:border-[#FF6B1A]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-zinc-300 mb-1">Target Date</label>
                <input
                  type="date"
                  value={targetDate}
                  onChange={(e) => setTargetDate(e.target.value)}
                  className="w-full bg-zinc-800 border border-zinc-700 rounded-xl px-4 py-2.5 text-white text-sm focus:outline-none focus:border-[#FF6B1A]"
                />
              </div>

              <div className="pt-2 flex justify-end space-x-2">
                <button
                  type="button"
                  onClick={() => setShowAddGoal(false)}
                  className="px-4 py-2 text-xs font-semibold text-zinc-400 hover:text-white"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 text-xs font-semibold bg-[#FF6B1A] text-black rounded-xl hover:bg-[#FF6B1A]/90 cursor-pointer"
                >
                  Save Goal
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};
