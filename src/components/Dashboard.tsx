import React, { useState } from 'react';
import { 
  UserProfile, 
  ExpenseItem, 
  BudgetCategory, 
  DebtItem, 
  EmergencyFund, 
  ZoneAnalysis,
  NudgeItem
} from '../types';
import { 
  Plus, 
  AlertTriangle, 
  CheckCircle, 
  ShieldCheck, 
  Zap, 
  Flame, 
  HelpCircle,
  Clock,
  ArrowRight,
  TrendingDown,
  TrendingUp,
  Sparkles
} from 'lucide-react';
import { enhanceNudgeWithAI } from '../lib/nudgeEngine';

interface DashboardProps {
  profile: UserProfile;
  expenses: ExpenseItem[];
  categories: BudgetCategory[];
  debts: DebtItem[];
  emergencyFund: EmergencyFund;
  analysis: ZoneAnalysis;
  nudges: NudgeItem[];
  onAddExpense: (expense: Omit<ExpenseItem, 'id'>) => void;
  onNavigateTab: (tab: string) => void;
}

export const Dashboard: React.FC<DashboardProps> = ({
  profile,
  expenses,
  categories,
  debts,
  emergencyFund,
  analysis,
  nudges,
  onAddExpense,
  onNavigateTab,
}) => {
  const [showQuickAdd, setShowQuickAdd] = useState(false);
  const [selectedProof, setSelectedProof] = useState<string | null>(null);

  // Quick Add Form
  const [title, setTitle] = useState('');
  const [amount, setAmount] = useState('');
  const [categoryId, setCategoryId] = useState(categories[0]?.id || 'cat_groceries');
  const [tier, setTier] = useState<'needs' | 'wants' | 'savings'>('needs');

  // Calculate Today's spend
  const todayStr = new Date().toISOString().split('T')[0];
  const todaySpent = expenses
    .filter(e => e.date === todayStr)
    .reduce((sum, e) => sum + e.amount, 0);

  const dailyAllowance = analysis.dailyAllowance;
  const todayGaugePercent = dailyAllowance > 0 ? Math.min(100, (todaySpent / dailyAllowance) * 100) : 100;

  // Debt countdown metrics
  const totalDebtBalance = debts.reduce((sum, d) => sum + d.balance, 0);
  const topDebt = debts.length > 0 ? [...debts].sort((a, b) => b.apr - a.apr)[0] : null;

  // Emergency Fund metrics
  const essentialMonthly = categories.filter(c => c.isEssential).reduce((sum, c) => sum + c.plannedMonthly, 0);
  const emergencyTarget = essentialMonthly * emergencyFund.targetMonths;
  const emergencyPercent = emergencyTarget > 0 ? Math.min(100, (emergencyFund.currentAmount / emergencyTarget) * 100) : 0;

  const handleSubmitQuickAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !amount) return;
    onAddExpense({
      title,
      amount: parseFloat(amount),
      categoryId,
      date: todayStr,
      tier,
      isRecurring: false,
    });
    setTitle('');
    setAmount('');
    setShowQuickAdd(false);
  };

  const handleEnhanceWithAI = async (nudge: NudgeItem) => {
    const text = await enhanceNudgeWithAI(nudge, profile);
    alert(`[SmartBudget AI Money Buddy Coach]\n\n"${text}"\n\n(Derived deterministically from real figures: ${nudge.mathProof})`);
  };

  return (
    <div className="space-y-6 pb-12">
      
      {/* Zone Status Banner */}
      <div className={`p-5 rounded-2xl border flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 transition-all shadow-lg ${
        analysis.zone === 'RED'
          ? 'bg-red-950/40 border-red-500/40 text-red-200'
          : analysis.zone === 'GREEN'
          ? 'bg-emerald-950/40 border-emerald-500/40 text-emerald-200'
          : 'bg-amber-950/40 border-amber-500/40 text-amber-200'
      }`}>
        <div className="flex items-start space-x-4">
          <div className={`p-3 rounded-xl ${
            analysis.zone === 'RED' ? 'bg-red-500/20 text-red-400' : analysis.zone === 'GREEN' ? 'bg-emerald-500/20 text-emerald-400' : 'bg-amber-500/20 text-amber-400'
          }`}>
            {analysis.zone === 'RED' ? <AlertTriangle className="w-6 h-6" /> : analysis.zone === 'GREEN' ? <Zap className="w-6 h-6" /> : <ShieldCheck className="w-6 h-6" />}
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <span className="font-bold text-lg text-white">
                {analysis.zone === 'RED' ? 'RED ZONE: Over Pace Warning' : analysis.zone === 'GREEN' ? 'GREEN ZONE: Surplus Building' : 'BALANCED ZONE: On Track'}
              </span>
              <span className="text-xs font-mono font-semibold px-2 py-0.5 rounded bg-black/40 border border-current">
                {analysis.variancePercent >= 0 ? '+' : ''}{analysis.variancePercent}% variance
              </span>
            </div>
            <p className="text-xs mt-1 text-zinc-300 max-w-2xl">
              {analysis.zone === 'RED'
                ? `You are spending ${analysis.variancePercent}% faster than planned. Safe daily pace: ${profile.currencySymbol}${analysis.dailyAllowance.toFixed(2)}/day.`
                : analysis.zone === 'GREEN'
                ? `Pace is ${Math.abs(analysis.variancePercent)}% under budget. Projected monthly surplus: ${profile.currencySymbol}${analysis.surplusAmount.toFixed(2)}.`
                : `Spending pace matches expected trajectory. Projected month-end: ${profile.currencySymbol}${analysis.projectedMonthEnd.toFixed(2)} vs budget ${profile.currencySymbol}${analysis.monthlyBudget.toFixed(2)}.`}
            </p>
          </div>
        </div>

        <div className="flex items-center space-x-2 w-full sm:w-auto">
          <button
            onClick={() => setSelectedProof(analysis.mathProof)}
            className="px-3 py-2 rounded-xl text-xs font-medium bg-black/40 hover:bg-black/60 text-zinc-300 border border-zinc-700 flex items-center space-x-1 cursor-pointer"
          >
            <HelpCircle className="w-3.5 h-3.5" />
            <span>Math Proof</span>
          </button>
          
          <button
            onClick={() => setShowQuickAdd(true)}
            className="px-4 py-2 rounded-xl text-xs font-bold bg-[#FF6B1A] text-black hover:bg-[#FF6B1A]/90 shadow-md shadow-[#FF6B1A]/20 flex items-center space-x-1.5 cursor-pointer whitespace-nowrap"
          >
            <Plus className="w-4 h-4" />
            <span>Quick Expense</span>
          </button>
        </div>
      </div>

      {/* Grid Row 1: Daily Gauge + Week/Month Status + Debt & Emergency Quick Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        
        {/* Daily Spend Gauge */}
        <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-5 shadow-xl flex flex-col justify-between">
          <div>
            <div className="flex justify-between items-center mb-2">
              <span className="text-xs font-bold text-zinc-400 uppercase tracking-wider">Today's Allowance Gauge</span>
              <span className="text-xs text-[#FF6B1A] font-semibold">{profile.currencySymbol}{dailyAllowance.toFixed(2)} / day</span>
            </div>
            <div className="flex items-baseline space-x-2 mt-1">
              <span className="text-3xl font-extrabold text-white">{profile.currencySymbol}{todaySpent.toFixed(2)}</span>
              <span className="text-xs text-zinc-400">spent today</span>
            </div>

            {/* Gauge Bar */}
            <div className="w-full h-3 bg-zinc-800 rounded-full mt-4 overflow-hidden p-0.5 border border-zinc-700">
              <div 
                className={`h-full rounded-full transition-all duration-500 ${
                  todaySpent > dailyAllowance ? 'bg-red-500' : todaySpent > dailyAllowance * 0.8 ? 'bg-amber-500' : 'bg-emerald-500'
                }`}
                style={{ width: `${Math.min(100, todayGaugePercent)}%` }}
              />
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-zinc-800 flex justify-between items-center text-xs text-zinc-400">
            <span>Remaining today:</span>
            <span className={`font-bold ${dailyAllowance - todaySpent < 0 ? 'text-red-400' : 'text-emerald-400'}`}>
              {profile.currencySymbol}{Math.max(0, dailyAllowance - todaySpent).toFixed(2)}
            </span>
          </div>
        </div>

        {/* Debt Countdown Widget */}
        <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-5 shadow-xl flex flex-col justify-between">
          <div>
            <div className="flex justify-between items-center mb-2">
              <span className="text-xs font-bold text-zinc-400 uppercase tracking-wider">Debt-Free Countdown</span>
              <button onClick={() => onNavigateTab('debt')} className="text-xs text-[#FF6B1A] hover:underline flex items-center space-x-1 cursor-pointer">
                <span>Manage</span>
                <ArrowRight className="w-3 h-3" />
              </button>
            </div>

            {debts.length > 0 ? (
              <>
                <div className="text-3xl font-extrabold text-white">
                  {profile.currencySymbol}{totalDebtBalance.toLocaleString()}
                </div>
                <p className="text-xs text-zinc-400 mt-1">
                  Active accounts: {debts.length} debt(s). Top priority: <span className="text-amber-400 font-semibold">{topDebt?.name}</span> ({topDebt?.apr}% APR).
                </p>

                <div className="mt-3 p-2.5 rounded-xl bg-zinc-800/80 border border-zinc-700/60 flex items-center justify-between text-xs">
                  <span className="text-zinc-400">Minimum monthly:</span>
                  <span className="font-bold text-white">{profile.currencySymbol}{debts.reduce((s,d)=>s+d.minPayment,0).toFixed(2)}</span>
                </div>
              </>
            ) : (
              <div className="text-center py-4">
                <CheckCircle className="w-8 h-8 text-emerald-400 mx-auto mb-1" />
                <span className="text-sm font-bold text-emerald-400">Debt Free!</span>
                <p className="text-xs text-zinc-400">All surplus goes straight to building your goals.</p>
              </div>
            )}
          </div>

          <div className="mt-4 pt-3 border-t border-zinc-800 flex justify-between text-xs text-zinc-400">
            <span>Snowball Status:</span>
            <span className="text-white font-medium">Active Rollover Engine</span>
          </div>
        </div>

        {/* Emergency Buffer Thermometer */}
        <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-5 shadow-xl flex flex-col justify-between">
          <div>
            <div className="flex justify-between items-center mb-2">
              <span className="text-xs font-bold text-zinc-400 uppercase tracking-wider">Emergency Buffer</span>
              <button onClick={() => onNavigateTab('goals')} className="text-xs text-[#FF6B1A] hover:underline flex items-center space-x-1 cursor-pointer">
                <span>View Buffer</span>
                <ArrowRight className="w-3 h-3" />
              </button>
            </div>

            <div className="flex items-baseline space-x-2">
              <span className="text-3xl font-extrabold text-white">{profile.currencySymbol}{emergencyFund.currentAmount.toLocaleString()}</span>
              <span className="text-xs text-zinc-400">/ {profile.currencySymbol}{emergencyTarget.toLocaleString()}</span>
            </div>

            <div className="w-full h-3 bg-zinc-800 rounded-full mt-4 overflow-hidden p-0.5 border border-zinc-700">
              <div 
                className="h-full bg-gradient-to-r from-emerald-500 to-teal-400 rounded-full transition-all duration-500"
                style={{ width: `${emergencyPercent}%` }}
              />
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-zinc-800 flex justify-between text-xs text-zinc-400">
            <span>Buffer Coverage:</span>
            <span className="text-emerald-400 font-bold">{emergencyPercent.toFixed(0)}% of {emergencyFund.targetMonths}-month goal</span>
          </div>
        </div>

      </div>

      {/* Grid Row 2: Money Buddy Coaching Feed */}
      <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6 shadow-xl space-y-4">
        <div className="flex items-center justify-between border-b border-zinc-800 pb-3">
          <div className="flex items-center space-x-2">
            <div className="p-2 rounded-lg bg-[#FF6B1A]/20 text-[#FF6B1A]">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-white text-base">Your Money Buddy — Deterministic Coaching</h3>
              <p className="text-xs text-zinc-400">Micro-nudges generated strictly from your real transaction figures.</p>
            </div>
          </div>

          <span className="text-xs font-semibold px-2.5 py-1 rounded bg-zinc-800 text-amber-400 border border-zinc-700">
            Tone: {profile.coachingTone.toUpperCase()}
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {nudges.map(nudge => (
            <div 
              key={nudge.id}
              className="bg-zinc-800/60 border border-zinc-700/60 rounded-xl p-4 flex flex-col justify-between space-y-3 hover:border-zinc-600 transition-all"
            >
              <div>
                <div className="flex items-center justify-between mb-1">
                  <span className="text-xs font-bold text-white flex items-center space-x-1.5">
                    <span className={`w-2 h-2 rounded-full ${nudge.zone === 'RED' ? 'bg-red-500' : nudge.zone === 'GREEN' ? 'bg-emerald-500' : 'bg-amber-500'}`} />
                    <span>{nudge.title}</span>
                  </span>
                </div>
                <p className="text-xs text-zinc-300 leading-relaxed mt-1">{nudge.message}</p>
              </div>

              <div className="flex items-center justify-between pt-2 border-t border-zinc-700/40 text-[11px]">
                <button
                  onClick={() => setSelectedProof(nudge.mathProof)}
                  className="text-zinc-400 hover:text-white flex items-center space-x-1 cursor-pointer"
                >
                  <HelpCircle className="w-3.5 h-3.5" />
                  <span>Explain Math</span>
                </button>

                <button
                  onClick={() => handleEnhanceWithAI(nudge)}
                  className="text-[#FF6B1A] hover:underline font-semibold flex items-center space-x-1 cursor-pointer"
                >
                  <Sparkles className="w-3 h-3" />
                  <span>Ask AI Coach</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Quick Add Expense Modal */}
      {showQuickAdd && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-zinc-900 border border-zinc-800 rounded-2xl max-w-md w-full p-6 space-y-4 shadow-2xl">
            <div className="flex justify-between items-center border-b border-zinc-800 pb-3">
              <h3 className="text-lg font-bold text-white">Quick Log Expense</h3>
              <button onClick={() => setShowQuickAdd(false)} className="text-zinc-400 hover:text-white">✕</button>
            </div>

            <form onSubmit={handleSubmitQuickAdd} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-zinc-300 mb-1">Title / Vendor</label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g., Grocery Souk, Gas, Coffee"
                  className="w-full bg-zinc-800 border border-zinc-700 rounded-xl px-4 py-2.5 text-white text-sm focus:outline-none focus:border-[#FF6B1A]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-zinc-300 mb-1">Amount ({profile.currencySymbol})</label>
                <input
                  type="number"
                  step="0.01"
                  required
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  placeholder="0.00"
                  className="w-full bg-zinc-800 border border-zinc-700 rounded-xl px-4 py-2.5 text-white text-sm focus:outline-none focus:border-[#FF6B1A]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-zinc-300 mb-1">Category</label>
                <select
                  value={categoryId}
                  onChange={(e) => setCategoryId(e.target.value)}
                  className="w-full bg-zinc-800 border border-zinc-700 rounded-xl px-4 py-2.5 text-white text-sm focus:outline-none focus:border-[#FF6B1A]"
                >
                  {categories.map(c => (
                    <option key={c.id} value={c.id}>{c.name}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-zinc-300 mb-1">Classification Tier</label>
                <div className="grid grid-cols-3 gap-2">
                  <button
                    type="button"
                    onClick={() => setTier('needs')}
                    className={`py-2 text-xs font-semibold rounded-lg border transition-all ${
                      tier === 'needs' ? 'bg-[#FF6B1A]/20 border-[#FF6B1A] text-[#FF6B1A]' : 'bg-zinc-800 border-zinc-700 text-zinc-400'
                    }`}
                  >
                    Needs
                  </button>
                  <button
                    type="button"
                    onClick={() => setTier('wants')}
                    className={`py-2 text-xs font-semibold rounded-lg border transition-all ${
                      tier === 'wants' ? 'bg-amber-500/20 border-amber-500 text-amber-400' : 'bg-zinc-800 border-zinc-700 text-zinc-400'
                    }`}
                  >
                    Wants
                  </button>
                  <button
                    type="button"
                    onClick={() => setTier('savings')}
                    className={`py-2 text-xs font-semibold rounded-lg border transition-all ${
                      tier === 'savings' ? 'bg-emerald-500/20 border-emerald-500 text-emerald-400' : 'bg-zinc-800 border-zinc-700 text-zinc-400'
                    }`}
                  >
                    Savings
                  </button>
                </div>
              </div>

              <div className="pt-2 flex justify-end space-x-2">
                <button
                  type="button"
                  onClick={() => setShowQuickAdd(false)}
                  className="px-4 py-2 text-xs font-semibold text-zinc-400 hover:text-white"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 text-xs font-semibold bg-[#FF6B1A] text-black rounded-xl hover:bg-[#FF6B1A]/90 cursor-pointer"
                >
                  Save Entry
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Math Proof Drawer Modal */}
      {selectedProof && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-zinc-900 border border-zinc-800 rounded-2xl max-w-lg w-full p-6 space-y-4 shadow-2xl">
            <div className="flex justify-between items-center border-b border-zinc-800 pb-3">
              <h3 className="text-base font-bold text-white flex items-center space-x-2">
                <HelpCircle className="w-5 h-5 text-[#FF6B1A]" />
                <span>Deterministic Math Proof</span>
              </h3>
              <button onClick={() => setSelectedProof(null)} className="text-zinc-400 hover:text-white">✕</button>
            </div>
            
            <p className="text-xs text-zinc-300 font-mono bg-zinc-950 p-4 rounded-xl border border-zinc-800 leading-relaxed whitespace-pre-wrap">
              {selectedProof}
            </p>

            <div className="flex justify-end">
              <button
                onClick={() => setSelectedProof(null)}
                className="px-4 py-2 text-xs font-semibold bg-zinc-800 hover:bg-zinc-700 text-white rounded-xl"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};
