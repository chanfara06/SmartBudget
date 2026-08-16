import React, { useState } from 'react';
import { ExpenseItem, BudgetCategory, UserProfile, TimeScale } from '../types';
import { 
  ResponsiveContainer, 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  Tooltip, 
  PieChart, 
  Pie, 
  Cell 
} from 'recharts';
import { TrendingUp, Award, DollarSign, Calendar } from 'lucide-react';

interface AnalyticsHubProps {
  expenses: ExpenseItem[];
  categories: BudgetCategory[];
  profile: UserProfile;
}

export const AnalyticsHub: React.FC<AnalyticsHubProps> = ({
  expenses,
  categories,
  profile,
}) => {
  const [timeScale, setTimeScale] = useState<TimeScale>('monthly');

  // Colors for category pie chart
  const PIE_COLORS = ['#FF6B1A', '#3B82F6', '#10B981', '#F59E0B', '#EC4899', '#8B5CF6', '#6366F1', '#14B8A6'];

  // Aggregate spending by date timeline
  const getTimelineData = () => {
    const map: Record<string, number> = {};
    expenses.forEach(e => {
      let key = e.date;
      if (timeScale === 'weekly') {
        const d = new Date(e.date);
        const weekNum = Math.ceil(d.getDate() / 7);
        key = `W${weekNum} ${d.toLocaleString('en-US', { month: 'short' })}`;
      } else if (timeScale === 'monthly') {
        key = e.date.substring(0, 7); // YYYY-MM
      } else if (timeScale === 'yearly') {
        key = e.date.substring(0, 4);
      }
      map[key] = (map[key] || 0) + e.amount;
    });

    return Object.keys(map).sort().map(k => ({
      period: k,
      amount: Math.round(map[k] * 100) / 100,
    }));
  };

  const timelineData = getTimelineData();

  // Category breakdown
  const categoryTotals: Record<string, number> = {};
  let totalSpent = 0;
  expenses.forEach(e => {
    categoryTotals[e.categoryId] = (categoryTotals[e.categoryId] || 0) + e.amount;
    totalSpent += e.amount;
  });

  const pieData = Object.keys(categoryTotals).map(catId => {
    const cat = categories.find(c => c.id === catId);
    return {
      name: cat?.name || 'Other',
      value: Math.round(categoryTotals[catId] * 100) / 100,
      percent: totalSpent > 0 ? ((categoryTotals[catId] / totalSpent) * 100).toFixed(1) : 0,
    };
  }).sort((a, b) => b.value - a.value);

  const top3 = pieData.slice(0, 3);
  const biggestExpense = [...expenses].sort((a, b) => b.amount - a.amount)[0];

  return (
    <div className="space-y-6 pb-12">
      
      {/* Top Header & Time-Scale Tabs */}
      <div className="bg-zinc-900 border border-zinc-800 p-6 rounded-2xl shadow-xl flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h2 className="text-xl font-bold text-white">Time-Scale Analytics Hub</h2>
          <p className="text-xs text-zinc-400 mt-1">
            Zoom across daily, weekly, monthly, and yearly timeline views.
          </p>
        </div>

        <div className="bg-zinc-800 p-1 rounded-xl flex border border-zinc-700 text-xs font-semibold">
          {(['daily', 'weekly', 'monthly', 'yearly'] as TimeScale[]).map(ts => (
            <button
              key={ts}
              onClick={() => setTimeScale(ts)}
              className={`px-3.5 py-1.5 rounded-lg capitalize transition-all ${
                timeScale === ts ? 'bg-[#FF6B1A] text-black font-bold' : 'text-zinc-400 hover:text-white'
              }`}
            >
              {ts}
            </button>
          ))}
        </div>
      </div>

      {/* Top Highlights */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        
        <div className="bg-zinc-900 border border-zinc-800 p-5 rounded-2xl shadow-xl">
          <span className="text-xs text-zinc-400 uppercase font-semibold">Total Tracked Spending</span>
          <div className="text-2xl font-extrabold text-white mt-1">
            {profile.currencySymbol}{totalSpent.toFixed(2)}
          </div>
          <span className="text-xs text-zinc-400 mt-2 block">Across all recorded transactions</span>
        </div>

        <div className="bg-zinc-900 border border-zinc-800 p-5 rounded-2xl shadow-xl">
          <span className="text-xs text-zinc-400 uppercase font-semibold">Top Expense Category</span>
          <div className="text-xl font-bold text-[#FF6B1A] mt-1">
            {top3[0]?.name || 'N/A'}
          </div>
          <span className="text-xs text-zinc-400 mt-1 block">
            {top3[0] ? `${profile.currencySymbol}${top3[0].value.toFixed(2)} (${top3[0].percent}%)` : 'No data'}
          </span>
        </div>

        <div className="bg-zinc-900 border border-zinc-800 p-5 rounded-2xl shadow-xl">
          <span className="text-xs text-zinc-400 uppercase font-semibold">Single Largest Expense</span>
          <div className="text-xl font-bold text-white mt-1">
            {biggestExpense ? `${profile.currencySymbol}${biggestExpense.amount.toFixed(2)}` : 'N/A'}
          </div>
          <span className="text-xs text-zinc-400 mt-1 block truncate">
            {biggestExpense ? `${biggestExpense.title} (${biggestExpense.date})` : 'No data'}
          </span>
        </div>

      </div>

      {/* Zoomable Timeline Chart */}
      <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6 shadow-xl space-y-4">
        <h3 className="text-base font-bold text-white flex items-center space-x-2">
          <TrendingUp className="w-5 h-5 text-[#FF6B1A]" />
          <span>Timeline Spend Pace ({timeScale.toUpperCase()} View)</span>
        </h3>

        <div className="h-64 w-full pt-4">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={timelineData}>
              <defs>
                <linearGradient id="spendGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#FF6B1A" stopOpacity={0.4}/>
                  <stop offset="95%" stopColor="#FF6B1A" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <XAxis dataKey="period" stroke="#71717a" fontSize={11} />
              <YAxis stroke="#71717a" fontSize={11} tickFormatter={(val) => `${profile.currencySymbol}${val}`} />
              <Tooltip 
                contentStyle={{ backgroundColor: '#18181b', borderColor: '#27272a', borderRadius: '12px', color: '#fff' }}
                formatter={(value: any) => [`${profile.currencySymbol}${value}`, 'Spent']}
              />
              <Area type="monotone" dataKey="amount" stroke="#FF6B1A" strokeWidth={3} fillOpacity={1} fill="url(#spendGrad)" />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Category Breakdown Pie & Top Categories */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        
        <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6 shadow-xl space-y-4">
          <h3 className="text-base font-bold text-white">Category % Distribution</h3>
          
          <div className="h-56 w-full flex items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={pieData}
                  cx="50%"
                  cy="50%"
                  innerRadius={50}
                  outerRadius={80}
                  paddingAngle={4}
                  dataKey="value"
                >
                  {pieData.map((_entry, index) => (
                    <Cell key={`cell-${index}`} fill={PIE_COLORS[index % PIE_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip 
                  contentStyle={{ backgroundColor: '#18181b', borderColor: '#27272a', borderRadius: '12px', color: '#fff' }}
                  formatter={(val: any) => [`${profile.currencySymbol}${val}`, 'Spent']}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6 shadow-xl space-y-4">
          <h3 className="text-base font-bold text-white">Top Category Ranking</h3>
          
          <div className="space-y-3">
            {pieData.map((item, idx) => (
              <div key={item.name} className="flex justify-between items-center p-3 bg-zinc-800/60 rounded-xl border border-zinc-700/60 text-xs">
                <div className="flex items-center space-x-2">
                  <span className="w-3 h-3 rounded-full" style={{ backgroundColor: PIE_COLORS[idx % PIE_COLORS.length] }} />
                  <span className="font-semibold text-white">{item.name}</span>
                </div>
                <div className="text-right">
                  <span className="font-mono font-bold text-white">{profile.currencySymbol}{item.value.toFixed(2)}</span>
                  <span className="text-zinc-400 ml-2">({item.percent}%)</span>
                </div>
              </div>
            ))}
          </div>
        </div>

      </div>

    </div>
  );
};
