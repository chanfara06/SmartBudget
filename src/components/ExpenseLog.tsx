import React, { useState } from 'react';
import { ExpenseItem, BudgetCategory, UserProfile } from '../types';
import { Plus, Trash2, Filter, Calendar, Tag, Layers, Package, Check, DollarSign } from 'lucide-react';

interface ExpenseLogProps {
  expenses: ExpenseItem[];
  categories: BudgetCategory[];
  profile: UserProfile;
  onAddExpense: (exp: Omit<ExpenseItem, 'id'>) => void;
  onDeleteExpense: (id: string) => void;
}

export const ExpenseLog: React.FC<ExpenseLogProps> = ({
  expenses,
  categories,
  profile,
  onAddExpense,
  onDeleteExpense,
}) => {
  const [viewMode, setViewMode] = useState<'list' | 'envelopes'>('list');
  const [filterTier, setFilterTier] = useState<string>('all');
  const [filterCategory, setFilterCategory] = useState<string>('all');
  const [searchTerm, setSearchTerm] = useState('');

  // New Expense Modal State
  const [showAddModal, setShowAddModal] = useState(false);
  const [title, setTitle] = useState('');
  const [amount, setAmount] = useState('');
  const [categoryId, setCategoryId] = useState(categories[0]?.id || 'cat_groceries');
  const [tier, setTier] = useState<'needs' | 'wants' | 'savings'>('needs');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [isRecurring, setIsRecurring] = useState(false);

  // Filtered expenses list
  const filtered = expenses.filter(e => {
    if (filterTier !== 'all' && e.tier !== filterTier) return false;
    if (filterCategory !== 'all' && e.categoryId !== filterCategory) return false;
    if (searchTerm && !e.title.toLowerCase().includes(searchTerm.toLowerCase())) return false;
    return true;
  });

  const handleAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !amount) return;
    onAddExpense({
      title,
      amount: parseFloat(amount),
      categoryId,
      date,
      tier,
      isRecurring,
    });
    setTitle('');
    setAmount('');
    setShowAddModal(false);
  };

  // Envelope calculation
  const getCategorySpent = (catId: string) => {
    return expenses
      .filter(e => e.categoryId === catId)
      .reduce((sum, e) => sum + e.amount, 0);
  };

  return (
    <div className="space-y-6 pb-12">
      
      {/* Top Header & Toolbar */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-zinc-900 border border-zinc-800 p-5 rounded-2xl shadow-xl">
        <div>
          <h2 className="text-xl font-bold text-white">Expense Tracker & Digital Envelopes</h2>
          <p className="text-xs text-zinc-400 mt-0.5">
            Log and classify every expense into Needs, Wants, or Savings jars.
          </p>
        </div>

        <div className="flex items-center space-x-2">
          {/* View mode toggle */}
          <div className="bg-zinc-800 p-1 rounded-xl flex border border-zinc-700">
            <button
              onClick={() => setViewMode('list')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                viewMode === 'list' ? 'bg-[#FF6B1A] text-black' : 'text-zinc-400 hover:text-white'
              }`}
            >
              List View
            </button>
            <button
              onClick={() => setViewMode('envelopes')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                viewMode === 'envelopes' ? 'bg-[#FF6B1A] text-black' : 'text-zinc-400 hover:text-white'
              }`}
            >
              Envelope Jars
            </button>
          </div>

          <button
            onClick={() => setShowAddModal(true)}
            className="px-4 py-2 bg-[#FF6B1A] text-black font-semibold text-xs rounded-xl hover:bg-[#FF6B1A]/90 shadow-md shadow-[#FF6B1A]/20 flex items-center space-x-1.5 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Add Expense</span>
          </button>
        </div>
      </div>

      {viewMode === 'list' ? (
        <>
          {/* Filter Bar */}
          <div className="bg-zinc-900 border border-zinc-800 p-4 rounded-xl flex flex-wrap gap-3 items-center text-xs">
            <div className="flex-1 min-w-[180px]">
              <input
                type="text"
                placeholder="Search expense titles..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full bg-zinc-800 border border-zinc-700 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-[#FF6B1A]"
              />
            </div>

            <div>
              <select
                value={filterTier}
                onChange={(e) => setFilterTier(e.target.value)}
                className="bg-zinc-800 border border-zinc-700 rounded-lg px-3 py-2 text-white"
              >
                <option value="all">All Tiers (Needs/Wants/Savings)</option>
                <option value="needs">Needs (Essential)</option>
                <option value="wants">Wants (Discretionary)</option>
                <option value="savings">Savings / Goals</option>
              </select>
            </div>

            <div>
              <select
                value={filterCategory}
                onChange={(e) => setFilterCategory(e.target.value)}
                className="bg-zinc-800 border border-zinc-700 rounded-lg px-3 py-2 text-white"
              >
                <option value="all">All Categories</option>
                {categories.map(c => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
              </select>
            </div>
          </div>

          {/* Expenses List */}
          <div className="bg-zinc-900 border border-zinc-800 rounded-2xl overflow-hidden shadow-xl">
            {filtered.length > 0 ? (
              <div className="divide-y divide-zinc-800">
                {filtered.map(exp => {
                  const cat = categories.find(c => c.id === exp.categoryId);
                  return (
                    <div key={exp.id} className="p-4 hover:bg-zinc-800/50 transition-colors flex items-center justify-between">
                      <div className="flex items-center space-x-3">
                        <div className={`w-10 h-10 rounded-xl flex items-center justify-center text-xs font-bold border ${
                          exp.tier === 'needs' ? 'bg-[#FF6B1A]/15 text-[#FF6B1A] border-[#FF6B1A]/30' : exp.tier === 'wants' ? 'bg-amber-500/15 text-amber-400 border-amber-500/30' : 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30'
                        }`}>
                          {exp.tier.substring(0, 1).toUpperCase()}
                        </div>
                        <div>
                          <div className="flex items-center space-x-2">
                            <span className="font-semibold text-white text-sm">{exp.title}</span>
                            {exp.isRecurring && (
                              <span className="text-[10px] px-1.5 py-0.5 rounded bg-zinc-800 text-zinc-400 border border-zinc-700">
                                Recurring
                              </span>
                            )}
                          </div>
                          <div className="flex items-center space-x-2 text-xs text-zinc-400 mt-0.5">
                            <span>{cat?.name || 'Category'}</span>
                            <span>•</span>
                            <span>{exp.date}</span>
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center space-x-4">
                        <span className="font-mono font-bold text-white text-base">
                          {profile.currencySymbol}{exp.amount.toFixed(2)}
                        </span>
                        <button
                          onClick={() => onDeleteExpense(exp.id)}
                          className="p-1.5 text-zinc-500 hover:text-red-400 hover:bg-zinc-800 rounded-lg transition-colors cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="text-center py-12 text-zinc-500 text-sm">
                No matching expenses found.
              </div>
            )}
          </div>
        </>
      ) : (
        /* Envelope / Jars Visual Grid */
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {categories.map(cat => {
            const spent = getCategorySpent(cat.id);
            const planned = cat.plannedMonthly;
            const percent = planned > 0 ? Math.min(100, (spent / planned) * 100) : 0;
            const remaining = planned - spent;

            return (
              <div key={cat.id} className="bg-zinc-900 border border-zinc-800 rounded-2xl p-5 shadow-xl space-y-3">
                <div className="flex justify-between items-start">
                  <div>
                    <h4 className="font-bold text-white text-base">{cat.name}</h4>
                    <span className={`text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded ${
                      cat.isEssential ? 'bg-[#FF6B1A]/20 text-[#FF6B1A]' : 'bg-amber-500/20 text-amber-400'
                    }`}>
                      {cat.isEssential ? 'Essential Need' : 'Discretionary Want'}
                    </span>
                  </div>
                  <div className="text-right">
                    <span className="text-xs text-zinc-400">Budget Jar</span>
                    <div className="font-mono font-bold text-white text-sm">
                      {profile.currencySymbol}{planned.toFixed(0)}
                    </div>
                  </div>
                </div>

                <div>
                  <div className="flex justify-between text-xs text-zinc-400 mb-1">
                    <span>Spent: {profile.currencySymbol}{spent.toFixed(2)}</span>
                    <span className={remaining < 0 ? 'text-red-400 font-bold' : 'text-emerald-400 font-bold'}>
                      {remaining >= 0 ? `${profile.currencySymbol}${remaining.toFixed(2)} left` : `${profile.currencySymbol}${Math.abs(remaining).toFixed(2)} over`}
                    </span>
                  </div>

                  <div className="w-full h-3 bg-zinc-800 rounded-full overflow-hidden p-0.5 border border-zinc-700">
                    <div 
                      className={`h-full rounded-full transition-all duration-500 ${
                        percent >= 100 ? 'bg-red-500' : percent >= 80 ? 'bg-amber-500' : 'bg-[#FF6B1A]'
                      }`}
                      style={{ width: `${percent}%` }}
                    />
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Add Expense Modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-zinc-900 border border-zinc-800 rounded-2xl max-w-md w-full p-6 space-y-4 shadow-2xl">
            <div className="flex justify-between items-center border-b border-zinc-800 pb-3">
              <h3 className="text-lg font-bold text-white">Add Expense Entry</h3>
              <button onClick={() => setShowAddModal(false)} className="text-zinc-400 hover:text-white">✕</button>
            </div>

            <form onSubmit={handleAddSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-zinc-300 mb-1">Title</label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. Souk Produce, Fuel, Rent"
                  className="w-full bg-zinc-800 border border-zinc-700 rounded-xl px-4 py-2.5 text-white text-sm focus:outline-none focus:border-[#FF6B1A]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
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
                  <label className="block text-xs font-semibold text-zinc-300 mb-1">Date</label>
                  <input
                    type="date"
                    required
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    className="w-full bg-zinc-800 border border-zinc-700 rounded-xl px-3 py-2.5 text-white text-sm focus:outline-none focus:border-[#FF6B1A]"
                  />
                </div>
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

              <div className="flex items-center space-x-2 pt-1">
                <input
                  type="checkbox"
                  id="recCheck"
                  checked={isRecurring}
                  onChange={(e) => setIsRecurring(e.target.checked)}
                  className="rounded border-zinc-700 bg-zinc-800 text-[#FF6B1A]"
                />
                <label htmlFor="recCheck" className="text-xs text-zinc-300 cursor-pointer">Recurring monthly expense</label>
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
                  Save Entry
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};
