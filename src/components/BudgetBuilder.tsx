import React, { useState } from 'react';
import { BudgetCategory, ExpenseItem, UserProfile } from '../types';
import { calculateCategoryBaselines, calculateMonthlyIncome } from '../lib/calcEngine';
import { Sliders, Sparkles, CheckCircle2, RotateCcw } from 'lucide-react';

interface BudgetBuilderProps {
  categories: BudgetCategory[];
  expenses: ExpenseItem[];
  profile: UserProfile;
  onUpdateCategories: (cats: BudgetCategory[]) => void;
}

export const BudgetBuilder: React.FC<BudgetBuilderProps> = ({
  categories,
  expenses,
  profile,
  onUpdateCategories,
}) => {
  const [mode, setMode] = useState<'zero_based' | 'percentage'>('zero_based');
  const totalIncome = calculateMonthlyIncome(profile.incomeSources);
  const baselines = calculateCategoryBaselines(expenses, categories);

  const [workingCategories, setWorkingCategories] = useState<BudgetCategory[]>(categories);

  const totalPlanned = workingCategories.reduce((sum, c) => sum + (c.plannedMonthly || 0), 0);
  const unallocated = totalIncome - totalPlanned;

  const handleMonthlyChange = (id: string, val: number) => {
    setWorkingCategories(
      workingCategories.map(c => (c.id === id ? { ...c, plannedMonthly: Math.max(0, val) } : c))
    );
  };

  const handleApplyBaselines = () => {
    const updated = workingCategories.map(c => ({
      ...c,
      plannedMonthly: baselines[c.id] || c.plannedMonthly,
    }));
    setWorkingCategories(updated);
    onUpdateCategories(updated);
  };

  const handleApply503020 = () => {
    // 50% Needs, 30% Wants, 20% Savings
    const needsBudget = totalIncome * 0.5;
    const wantsBudget = totalIncome * 0.3;
    const savingsBudget = totalIncome * 0.2;

    const needsCats = workingCategories.filter(c => c.isEssential && c.id !== 'cat_savings');
    const wantsCats = workingCategories.filter(c => !c.isEssential && c.id !== 'cat_savings');

    const perNeed = needsCats.length > 0 ? needsBudget / needsCats.length : 0;
    const perWant = wantsCats.length > 0 ? wantsBudget / wantsCats.length : 0;

    const updated = workingCategories.map(c => {
      if (c.id === 'cat_savings') {
        return { ...c, plannedMonthly: Math.round(savingsBudget) };
      }
      if (c.isEssential) {
        return { ...c, plannedMonthly: Math.round(perNeed) };
      }
      return { ...c, plannedMonthly: Math.round(perWant) };
    });

    setWorkingCategories(updated);
    onUpdateCategories(updated);
  };

  const handleSave = () => {
    onUpdateCategories(workingCategories);
  };

  return (
    <div className="space-y-6 pb-12">
      
      {/* Top Banner */}
      <div className="bg-zinc-900 border border-zinc-800 p-6 rounded-2xl shadow-xl flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h2 className="text-xl font-bold text-white">Adaptive Budget Builder</h2>
          <p className="text-xs text-zinc-400 mt-1">
            Build your allocations with zero-based math or adaptive 8-week historical baselines.
          </p>
        </div>

        <div className="flex items-center space-x-2">
          <div className="bg-zinc-800 p-1 rounded-xl flex border border-zinc-700 text-xs font-semibold">
            <button
              onClick={() => setMode('zero_based')}
              className={`px-3 py-1.5 rounded-lg transition-all ${
                mode === 'zero_based' ? 'bg-[#FF6B1A] text-black' : 'text-zinc-400 hover:text-white'
              }`}
            >
              Zero-Based
            </button>
            <button
              onClick={() => setMode('percentage')}
              className={`px-3 py-1.5 rounded-lg transition-all ${
                mode === 'percentage' ? 'bg-[#FF6B1A] text-black' : 'text-zinc-400 hover:text-white'
              }`}
            >
              50 / 30 / 20 Rule
            </button>
          </div>

          <button
            onClick={handleSave}
            className="px-5 py-2.5 bg-[#FF6B1A] text-black font-semibold text-xs rounded-xl hover:bg-[#FF6B1A]/90 shadow-md shadow-[#FF6B1A]/20 cursor-pointer"
          >
            Save Allocation
          </button>
        </div>
      </div>

      {/* Summary Metrics Bar */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-zinc-900 border border-zinc-800 p-4 rounded-xl text-center">
          <span className="text-xs text-zinc-400">Total Monthly Income</span>
          <div className="text-xl font-extrabold text-white mt-1">
            {profile.currencySymbol}{totalIncome.toFixed(2)}
          </div>
        </div>

        <div className="bg-zinc-900 border border-zinc-800 p-4 rounded-xl text-center">
          <span className="text-xs text-zinc-400">Total Allocated Budget</span>
          <div className="text-xl font-extrabold text-[#FF6B1A] mt-1">
            {profile.currencySymbol}{totalPlanned.toFixed(2)}
          </div>
        </div>

        <div className="bg-zinc-900 border border-zinc-800 p-4 rounded-xl text-center">
          <span className="text-xs text-zinc-400">Unallocated Remaining</span>
          <div className={`text-xl font-extrabold mt-1 ${unallocated < 0 ? 'text-red-400' : 'text-emerald-400'}`}>
            {profile.currencySymbol}{unallocated.toFixed(2)}
          </div>
        </div>
      </div>

      {/* Smart Quick Actions */}
      <div className="bg-zinc-900/60 border border-zinc-800 p-4 rounded-xl flex flex-col sm:flex-row justify-between items-center gap-3">
        <div className="text-xs text-zinc-300 flex items-center space-x-2">
          <Sparkles className="w-4 h-4 text-[#FF6B1A]" />
          <span>Auto-tune budget allocations using your real spending patterns or standard rules:</span>
        </div>

        <div className="flex space-x-2">
          <button
            onClick={handleApplyBaselines}
            className="px-3 py-1.5 bg-zinc-800 hover:bg-zinc-700 border border-zinc-700 rounded-lg text-xs font-semibold text-white flex items-center space-x-1 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5 text-[#FF6B1A]" />
            <span>Apply 8-wk Adaptive Baseline</span>
          </button>

          <button
            onClick={handleApply503020}
            className="px-3 py-1.5 bg-zinc-800 hover:bg-zinc-700 border border-zinc-700 rounded-lg text-xs font-semibold text-amber-400 flex items-center space-x-1 cursor-pointer"
          >
            <span>Auto 50/30/20 Split</span>
          </button>
        </div>
      </div>

      {/* Categories Allocator List */}
      <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6 shadow-xl space-y-4">
        <h3 className="text-base font-bold text-white">Monthly Category Allocation Sliders</h3>

        <div className="space-y-4">
          {workingCategories.map(cat => {
            const histBaseline = baselines[cat.id] || cat.plannedMonthly;
            const catPercent = totalIncome > 0 ? ((cat.plannedMonthly / totalIncome) * 100).toFixed(1) : '0';

            return (
              <div key={cat.id} className="p-4 bg-zinc-800/60 border border-zinc-700/60 rounded-xl space-y-2">
                <div className="flex justify-between items-center text-xs">
                  <div>
                    <span className="font-bold text-white text-sm">{cat.name}</span>
                    <span className={`ml-2 text-[10px] px-2 py-0.5 rounded font-bold uppercase ${
                      cat.isEssential ? 'bg-[#FF6B1A]/20 text-[#FF6B1A]' : 'bg-amber-500/20 text-amber-400'
                    }`}>
                      {cat.isEssential ? 'Essential Need' : 'Want'}
                    </span>
                  </div>

                  <div className="flex items-center space-x-3">
                    <span className="text-zinc-400">Historical Avg: {profile.currencySymbol}{histBaseline.toFixed(0)}</span>
                    <div className="flex items-center space-x-1 font-mono font-bold text-white text-sm">
                      <span>{profile.currencySymbol}</span>
                      <input
                        type="number"
                        value={cat.plannedMonthly}
                        onChange={(e) => handleMonthlyChange(cat.id, parseFloat(e.target.value) || 0)}
                        className="w-24 bg-zinc-900 border border-zinc-700 rounded px-2 py-1 text-right text-white focus:outline-none focus:border-[#FF6B1A]"
                      />
                    </div>
                  </div>
                </div>

                <div className="flex items-center space-x-3">
                  <input
                    type="range"
                    min="0"
                    max={totalIncome}
                    step="10"
                    value={cat.plannedMonthly}
                    onChange={(e) => handleMonthlyChange(cat.id, parseFloat(e.target.value) || 0)}
                    className="w-full accent-[#FF6B1A] h-2 bg-zinc-800 rounded-lg appearance-none cursor-pointer"
                  />
                  <span className="text-xs text-zinc-400 w-12 text-right">{catPercent}%</span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

    </div>
  );
};
