import React, { useState } from 'react';
import { DebtItem, StrategyType, UserProfile, DebtType } from '../types';
import { calculateDebtAmortization } from '../lib/calcEngine';
import { ShieldAlert, Plus, Trash2, CheckCircle2, DollarSign, Calendar, TrendingDown, Sparkles } from 'lucide-react';
import confetti from 'canvas-confetti';

interface DebtFreedomCenterProps {
  debts: DebtItem[];
  profile: UserProfile;
  onUpdateDebts: (debts: DebtItem[]) => void;
  surplusAmount: number;
}

export const DebtFreedomCenter: React.FC<DebtFreedomCenterProps> = ({
  debts,
  profile,
  onUpdateDebts,
  surplusAmount,
}) => {
  const [strategy, setStrategy] = useState<StrategyType>('snowball');
  const [extraPayment, setExtraPayment] = useState<number>(Math.round(surplusAmount * 0.5));
  
  // Modal for new debt
  const [showAddModal, setShowAddModal] = useState(false);
  const [debtName, setDebtName] = useState('');
  const [balance, setBalance] = useState('');
  const [apr, setApr] = useState('');
  const [minPayment, setMinPayment] = useState('');
  const [debtType, setDebtType] = useState<DebtType>('credit_card');

  const plan = calculateDebtAmortization(debts, strategy, extraPayment);

  const handleAddDebt = (e: React.FormEvent) => {
    e.preventDefault();
    if (!debtName || !balance) return;
    const newDebt: DebtItem = {
      id: `debt_${Date.now()}`,
      name: debtName,
      balance: parseFloat(balance),
      apr: parseFloat(apr) || 0,
      minPayment: parseFloat(minPayment) || 25,
      type: debtType,
    };
    onUpdateDebts([...debts, newDebt]);
    setDebtName('');
    setBalance('');
    setApr('');
    setMinPayment('');
    setShowAddModal(false);
  };

  const handleDeleteDebt = (id: string) => {
    onUpdateDebts(debts.filter(d => d.id !== id));
  };

  const handleCelebrate = () => {
    confetti({
      particleCount: 100,
      spread: 70,
      origin: { y: 0.6 }
    });
  };

  return (
    <div className="space-y-6 pb-12">
      
      {/* Top Banner */}
      <div className="bg-zinc-900 border border-zinc-800 p-6 rounded-2xl shadow-xl flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h2 className="text-xl font-bold text-white flex items-center space-x-2">
            <ShieldAlert className="w-6 h-6 text-[#FF6B1A]" />
            <span>Debt Freedom Center</span>
          </h2>
          <p className="text-xs text-zinc-400 mt-1">
            Real amortization engine. Choose Snowball, Avalanche, or Hybrid strategies.
          </p>
        </div>

        <button
          onClick={() => setShowAddModal(true)}
          className="px-4 py-2.5 bg-[#FF6B1A] text-black font-semibold text-xs rounded-xl hover:bg-[#FF6B1A]/90 shadow-md shadow-[#FF6B1A]/20 flex items-center space-x-1.5 cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>Add Debt Account</span>
        </button>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        
        <div className="bg-zinc-900 border border-zinc-800 p-5 rounded-2xl shadow-xl">
          <span className="text-xs text-zinc-400 font-semibold uppercase">Total Debt Remaining</span>
          <div className="text-2xl font-extrabold text-white mt-1">
            {profile.currencySymbol}{debts.reduce((s,d)=>s+d.balance, 0).toLocaleString()}
          </div>
          <span className="text-xs text-zinc-400 mt-1 block">Across {debts.length} active account(s)</span>
        </div>

        <div className="bg-zinc-900 border border-zinc-800 p-5 rounded-2xl shadow-xl">
          <span className="text-xs text-zinc-400 font-semibold uppercase">Target Debt-Free Date</span>
          <div className="text-2xl font-extrabold text-[#FF6B1A] mt-1">
            {plan.payoffDate}
          </div>
          <span className="text-xs text-emerald-400 font-semibold mt-1 block">
            {plan.totalMonths} month(s) total
          </span>
        </div>

        <div className="bg-zinc-900 border border-zinc-800 p-5 rounded-2xl shadow-xl">
          <span className="text-xs text-zinc-400 font-semibold uppercase">Interest Saved vs Minimums</span>
          <div className="text-2xl font-extrabold text-emerald-400 mt-1">
            {profile.currencySymbol}{plan.savingsVersusMinimumOnly.toLocaleString()}
          </div>
          <span className="text-xs text-zinc-400 mt-1 block">By using strategy rollover</span>
        </div>

        <div className="bg-zinc-900 border border-zinc-800 p-5 rounded-2xl shadow-xl flex flex-col justify-between">
          <div>
            <span className="text-xs text-zinc-400 font-semibold uppercase">Monthly Payoff Commitment</span>
            <div className="text-xl font-bold text-white mt-1">
              {profile.currencySymbol}{plan.monthlyTotalPayment.toFixed(2)}
            </div>
          </div>
          <button
            onClick={handleCelebrate}
            className="w-full mt-2 py-1.5 bg-zinc-800 hover:bg-zinc-700 text-xs font-semibold text-[#FF6B1A] border border-zinc-700 rounded-lg flex items-center justify-center space-x-1 cursor-pointer"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>Celebrate Milestone!</span>
          </button>
        </div>

      </div>

      {/* Strategy Switcher & Extra Payment Slider */}
      <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6 shadow-xl space-y-6">
        <div>
          <h3 className="text-base font-bold text-white mb-2">Select Payoff Strategy</h3>
          
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div 
              onClick={() => setStrategy('snowball')}
              className={`p-4 rounded-xl border cursor-pointer transition-all ${
                strategy === 'snowball' ? 'bg-[#FF6B1A]/20 border-[#FF6B1A]' : 'bg-zinc-800/80 border-zinc-700'
              }`}
            >
              <div className="flex justify-between items-center">
                <h4 className="font-bold text-sm text-white">Debt Snowball</h4>
                <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-amber-500/20 text-amber-400">Psychological Wins</span>
              </div>
              <p className="text-xs text-zinc-400 mt-1">Smallest balance first. Builds quick momentum.</p>
            </div>

            <div 
              onClick={() => setStrategy('avalanche')}
              className={`p-4 rounded-xl border cursor-pointer transition-all ${
                strategy === 'avalanche' ? 'bg-[#FF6B1A]/20 border-[#FF6B1A]' : 'bg-zinc-800/80 border-zinc-700'
              }`}
            >
              <div className="flex justify-between items-center">
                <h4 className="font-bold text-sm text-white">Debt Avalanche</h4>
                <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-400">Math Optimal</span>
              </div>
              <p className="text-xs text-zinc-400 mt-1">Highest APR interest first. Saves maximum money.</p>
            </div>

            <div 
              onClick={() => setStrategy('hybrid')}
              className={`p-4 rounded-xl border cursor-pointer transition-all ${
                strategy === 'hybrid' ? 'bg-[#FF6B1A]/20 border-[#FF6B1A]' : 'bg-zinc-800/80 border-zinc-700'
              }`}
            >
              <div className="flex justify-between items-center">
                <h4 className="font-bold text-sm text-white">Smart Hybrid</h4>
                <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-indigo-500/20 text-indigo-400">Balanced Score</span>
              </div>
              <p className="text-xs text-zinc-400 mt-1">50% balance + 50% APR weighted scoring.</p>
            </div>
          </div>
        </div>

        {/* Extra Monthly Payment Allocator Slider */}
        <div className="p-4 bg-zinc-950 border border-zinc-800 rounded-xl space-y-2">
          <div className="flex justify-between items-center text-xs">
            <span className="text-zinc-300 font-semibold">Extra Monthly Payment Accelerator</span>
            <span className="font-mono font-bold text-[#FF6B1A] text-sm">
              +{profile.currencySymbol}{extraPayment} / month
            </span>
          </div>
          <input
            type="range"
            min="0"
            max={Math.max(500, Math.round(surplusAmount * 1.5))}
            step="10"
            value={extraPayment}
            onChange={(e) => setExtraPayment(parseInt(e.target.value))}
            className="w-full accent-[#FF6B1A] h-2 bg-zinc-800 rounded-lg appearance-none cursor-pointer"
          />
          <p className="text-[11px] text-zinc-400">
            Detected surplus this period: {profile.currencySymbol}{surplusAmount.toFixed(2)}. Allocating surplus speeds up payoff.
          </p>
        </div>
      </div>

      {/* Active Accounts Table */}
      <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6 shadow-xl space-y-4">
        <h3 className="text-base font-bold text-white">Active Debt Accounts</h3>

        <div className="divide-y divide-zinc-800">
          {debts.map(d => (
            <div key={d.id} className="py-3 flex items-center justify-between hover:bg-zinc-800/40 px-2 rounded-xl">
              <div>
                <span className="font-bold text-white text-sm">{d.name}</span>
                <div className="text-xs text-zinc-400 flex items-center space-x-3 mt-0.5">
                  <span>APR: <strong className="text-amber-400">{d.apr}%</strong></span>
                  <span>Min Payment: {profile.currencySymbol}{d.minPayment}</span>
                  <span className="capitalize">{d.type.replace('_', ' ')}</span>
                </div>
              </div>

              <div className="flex items-center space-x-4">
                <span className="font-mono font-bold text-white text-base">
                  {profile.currencySymbol}{d.balance.toLocaleString()}
                </span>
                <button
                  onClick={() => handleDeleteDebt(d.id)}
                  className="p-1.5 text-zinc-500 hover:text-red-400 hover:bg-zinc-800 rounded-lg"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Amortization Schedule Table Preview */}
      <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6 shadow-xl space-y-4">
        <h3 className="text-base font-bold text-white">Amortization Schedule Preview (First 12 Months)</h3>
        
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-zinc-300">
            <thead className="bg-zinc-800 text-zinc-400 font-semibold uppercase border-b border-zinc-700">
              <tr>
                <th className="p-3">Month</th>
                <th className="p-3">Date</th>
                <th className="p-3">Principal Paid</th>
                <th className="p-3">Interest Accrued</th>
                <th className="p-3">Remaining Total Balance</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-800">
              {plan.schedule.slice(0, 12).map(row => (
                <tr key={row.month} className="hover:bg-zinc-800/40">
                  <td className="p-3 font-mono text-zinc-400">#{row.month}</td>
                  <td className="p-3 font-semibold text-white">{row.dateStr}</td>
                  <td className="p-3 text-emerald-400 font-mono font-semibold">{profile.currencySymbol}{row.totalPrincipalPaid.toFixed(2)}</td>
                  <td className="p-3 text-amber-400 font-mono">{profile.currencySymbol}{row.totalInterestPaid.toFixed(2)}</td>
                  <td className="p-3 font-mono font-bold text-white">{profile.currencySymbol}{row.remainingBalance.toLocaleString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add Debt Modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-zinc-900 border border-zinc-800 rounded-2xl max-w-md w-full p-6 space-y-4 shadow-2xl">
            <div className="flex justify-between items-center border-b border-zinc-800 pb-3">
              <h3 className="text-lg font-bold text-white">Add Debt Account</h3>
              <button onClick={() => setShowAddModal(false)} className="text-zinc-400 hover:text-white">✕</button>
            </div>

            <form onSubmit={handleAddDebt} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-zinc-300 mb-1">Debt Name</label>
                <input
                  type="text"
                  required
                  value={debtName}
                  onChange={(e) => setDebtName(e.target.value)}
                  placeholder="e.g. Visa Card, Student Loan, Auto Loan"
                  className="w-full bg-zinc-800 border border-zinc-700 rounded-xl px-4 py-2.5 text-white text-sm focus:outline-none focus:border-[#FF6B1A]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-zinc-300 mb-1">Current Balance ({profile.currencySymbol})</label>
                  <input
                    type="number"
                    required
                    value={balance}
                    onChange={(e) => setBalance(e.target.value)}
                    placeholder="2500"
                    className="w-full bg-zinc-800 border border-zinc-700 rounded-xl px-4 py-2.5 text-white text-sm focus:outline-none focus:border-[#FF6B1A]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-zinc-300 mb-1">APR Interest Rate (%)</label>
                  <input
                    type="number"
                    step="0.1"
                    required
                    value={apr}
                    onChange={(e) => setApr(e.target.value)}
                    placeholder="18.5"
                    className="w-full bg-zinc-800 border border-zinc-700 rounded-xl px-4 py-2.5 text-white text-sm focus:outline-none focus:border-[#FF6B1A]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-zinc-300 mb-1">Minimum Monthly Payment ({profile.currencySymbol})</label>
                <input
                  type="number"
                  required
                  value={minPayment}
                  onChange={(e) => setMinPayment(e.target.value)}
                  placeholder="75"
                  className="w-full bg-zinc-800 border border-zinc-700 rounded-xl px-4 py-2.5 text-white text-sm focus:outline-none focus:border-[#FF6B1A]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-zinc-300 mb-1">Debt Type</label>
                <select
                  value={debtType}
                  onChange={(e) => setDebtType(e.target.value as DebtType)}
                  className="w-full bg-zinc-800 border border-zinc-700 rounded-xl px-4 py-2.5 text-white text-sm focus:outline-none focus:border-[#FF6B1A]"
                >
                  <option value="credit_card">Credit Card</option>
                  <option value="personal_loan">Personal Loan</option>
                  <option value="bnpl">Buy-Now-Pay-Later (BNPL)</option>
                  <option value="car_loan">Auto Loan</option>
                  <option value="mortgage">Mortgage</option>
                  <option value="student_loan">Student Loan</option>
                  <option value="family_informal">Family / Informal Debt</option>
                </select>
              </div>

              <div className="pt-2 flex justify-end space-x-2">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2 text-xs font-semibold text-zinc-400 hover:text-white"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 text-xs font-semibold bg-[#FF6B1A] text-black rounded-xl hover:bg-[#FF6B1A]/90 cursor-pointer"
                >
                  Save Debt
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};
