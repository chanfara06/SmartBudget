import React from 'react';
import { 
  LayoutDashboard, 
  Receipt, 
  Calculator, 
  TrendingUp, 
  Sliders, 
  ShieldAlert, 
  Target, 
  Download, 
  Settings as SettingsIcon,
  Sun,
  Moon,
  Sparkles,
  Zap
} from 'lucide-react';
import { UserProfile, ZoneStatus } from '../types';

interface NavbarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  profile: UserProfile;
  zone: ZoneStatus;
  onOpenSettings: () => void;
  onToggleTheme: () => void;
  onLoadDemoData: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  activeTab,
  setActiveTab,
  profile,
  zone,
  onOpenSettings,
  onToggleTheme,
  onLoadDemoData,
}) => {
  const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'expenses', label: 'Expenses', icon: Receipt },
    { id: 'budget', label: 'Budget Builder', icon: Calculator },
    { id: 'analytics', label: 'Analytics', icon: TrendingUp },
    { id: 'forecast', label: 'Forecast', icon: Sliders },
    { id: 'debt', label: 'Debt Freedom', icon: ShieldAlert },
    { id: 'goals', label: 'Goals & Buffer', icon: Target },
    { id: 'etsy', label: 'Etsy & SEO', icon: Download },
  ];

  const zoneColors = {
    RED: 'bg-red-500/15 text-red-500 border-red-500/30',
    BALANCED: 'bg-amber-500/15 text-amber-500 border-amber-500/30',
    GREEN: 'bg-emerald-500/15 text-emerald-500 border-emerald-500/30',
  };

  return (
    <header className="sticky top-0 z-40 bg-[#121212]/95 dark:bg-[#121212]/95 light:bg-white/95 backdrop-blur-md border-b border-zinc-800 dark:border-zinc-800 light:border-zinc-200 transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          
          {/* Logo & Brand */}
          <div className="flex items-center space-x-3 cursor-pointer" onClick={() => setActiveTab('dashboard')}>
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#FF6B1A] to-[#FFB347] flex items-center justify-center shadow-lg shadow-[#FF6B1A]/20">
              <Zap className="w-6 h-6 text-black stroke-[2.5]" />
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <span className="font-bold text-lg text-white tracking-tight">SmartBudget</span>
                <span className="px-1.5 py-0.5 text-[10px] font-bold tracking-wide uppercase rounded bg-[#FF6B1A]/20 text-[#FF6B1A] border border-[#FF6B1A]/30">
                  AI
                </span>
              </div>
              <p className="text-[11px] text-zinc-400 font-medium hidden sm:block">
                Simple Budget & Debt Payoff Companion
              </p>
            </div>
          </div>

          {/* Center Zone Status & Currency indicator */}
          <div className="hidden md:flex items-center space-x-3">
            <div className={`px-3 py-1 rounded-full text-xs font-semibold border flex items-center space-x-1.5 ${zoneColors[zone]}`}>
              <span className="w-2 h-2 rounded-full bg-current animate-pulse" />
              <span>{zone} ZONE</span>
            </div>

            <div className="px-2.5 py-1 rounded-lg bg-zinc-800/80 text-zinc-300 text-xs font-medium border border-zinc-700/60">
              Currency: <span className="font-bold text-white">{profile.currencyCode} ({profile.currencySymbol})</span>
            </div>
          </div>

          {/* Right Action buttons */}
          <div className="flex items-center space-x-2">
            <button
              onClick={onLoadDemoData}
              title="Load full demo sample dataset"
              className="hidden lg:flex items-center space-x-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-zinc-800 hover:bg-zinc-700 text-zinc-200 border border-zinc-700 transition-all cursor-pointer"
            >
              <Sparkles className="w-3.5 h-3.5 text-[#FF6B1A]" />
              <span>Demo Data</span>
            </button>

            <button
              onClick={onToggleTheme}
              title="Toggle Dark / Light visual theme"
              className="p-2 rounded-lg text-zinc-400 hover:text-white hover:bg-zinc-800 transition-colors cursor-pointer"
            >
              {profile.theme === 'dark' ? (
                <Sun className="w-4 h-4 text-amber-400" />
              ) : (
                <Moon className="w-4 h-4 text-indigo-400" />
              )}
            </button>

            <button
              onClick={onOpenSettings}
              title="Settings & Profile"
              className="p-2 rounded-lg text-zinc-400 hover:text-white hover:bg-zinc-800 transition-colors cursor-pointer"
            >
              <SettingsIcon className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Scrollable Navigation Bar */}
        <nav className="flex space-x-1 overflow-x-auto no-scrollbar py-2 border-t border-zinc-800/60">
          {navItems.map(item => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`flex items-center space-x-2 px-3.5 py-2 rounded-lg text-xs font-medium whitespace-nowrap transition-all cursor-pointer ${
                  isActive
                    ? 'bg-[#FF6B1A] text-black font-semibold shadow-md shadow-[#FF6B1A]/20'
                    : 'text-zinc-400 hover:text-white hover:bg-zinc-800/60'
                }`}
              >
                <Icon className={`w-4 h-4 ${isActive ? 'text-black' : 'text-zinc-400'}`} />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>
      </div>
    </header>
  );
};
