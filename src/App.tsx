import React, { useState, useEffect } from 'react';
import { 
  loadProfile, 
  saveProfile, 
  loadExpenses, 
  saveExpenses, 
  loadCategories, 
  saveCategories, 
  loadDebts, 
  saveDebts, 
  loadGoals, 
  saveGoals, 
  loadEmergencyFund, 
  saveEmergencyFund,
  loadDemoData
} from './lib/storage';
import { 
  UserProfile, 
  ExpenseItem, 
  BudgetCategory, 
  DebtItem, 
  GoalItem, 
  EmergencyFund, 
  ZoneStatus 
} from './types';
import { calculateZoneAnalysis, calculateMonthlyIncome } from './lib/calcEngine';
import { generateSmartNudges } from './lib/nudgeEngine';

import { Navbar } from './components/Navbar';
import { OnboardingWizard } from './components/OnboardingWizard';
import { Dashboard } from './components/Dashboard';
import { ExpenseLog } from './components/ExpenseLog';
import { BudgetBuilder } from './components/BudgetBuilder';
import { AnalyticsHub } from './components/AnalyticsHub';
import { ForecastEngine } from './components/ForecastEngine';
import { DebtFreedomCenter } from './components/DebtFreedomCenter';
import { GoalsModule } from './components/GoalsModule';
import { EtsyExportSEO } from './components/EtsyExportSEO';
import { SettingsModal } from './components/SettingsModal';

export default function App() {
  const [profile, setProfile] = useState<UserProfile>(loadProfile);
  const [expenses, setExpenses] = useState<ExpenseItem[]>(loadExpenses);
  const [categories, setCategories] = useState<BudgetCategory[]>(loadCategories);
  const [debts, setDebts] = useState<DebtItem[]>(loadDebts);
  const [goals, setGoals] = useState<GoalItem[]>(loadGoals);
  const [emergencyFund, setEmergencyFund] = useState<EmergencyFund>(loadEmergencyFund);

  const [activeTab, setActiveTab] = useState<string>('dashboard');
  const [showSettings, setShowSettings] = useState<boolean>(false);

  // Sync to localStorage
  useEffect(() => { saveProfile(profile); }, [profile]);
  useEffect(() => { saveExpenses(expenses); }, [expenses]);
  useEffect(() => { saveCategories(categories); }, [categories]);
  useEffect(() => { saveDebts(debts); }, [debts]);
  useEffect(() => { saveGoals(goals); }, [goals]);
  useEffect(() => { saveEmergencyFund(emergencyFund); }, [emergencyFund]);

  // Derived deterministic math calculations
  const totalMonthlyIncome = calculateMonthlyIncome(profile.incomeSources);
  const zoneAnalysis = calculateZoneAnalysis(expenses, categories, totalMonthlyIncome);
  const smartNudges = generateSmartNudges(zoneAnalysis, profile, debts, goals);

  const handleToggleTheme = () => {
    const nextTheme = profile.theme === 'dark' ? 'light' : 'dark';
    setProfile({ ...profile, theme: nextTheme });
  };

  const handleLoadDemoData = () => {
    loadDemoData();
    setProfile(loadProfile());
    setExpenses(loadExpenses());
    setCategories(loadCategories());
    setDebts(loadDebts());
    setGoals(loadGoals());
    setEmergencyFund(loadEmergencyFund());
  };

  const handleOnboardingComplete = (newProfile: UserProfile, initialDebts: DebtItem[]) => {
    setProfile(newProfile);
    if (initialDebts.length > 0) setDebts(initialDebts);
    saveProfile(newProfile);
  };

  const handleAddExpense = (expData: Omit<ExpenseItem, 'id'>) => {
    const newExp: ExpenseItem = {
      ...expData,
      id: `exp_${Date.now()}`,
    };
    setExpenses([newExp, ...expenses]);
  };

  const handleDeleteExpense = (id: string) => {
    setExpenses(expenses.filter(e => e.id !== id));
  };

  const handleUpdateCategories = (newCats: BudgetCategory[]) => {
    setCategories(newCats);
  };

  const handleUpdateDebts = (newDebts: DebtItem[]) => {
    setDebts(newDebts);
  };

  const handleUpdateGoals = (newGoals: GoalItem[]) => {
    setGoals(newGoals);
  };

  const handleUpdateEmergencyFund = (newFund: EmergencyFund) => {
    setEmergencyFund(newFund);
  };

  // If user hasn't completed onboarding, render wizard first
  if (!profile.isOnboarded) {
    return (
      <OnboardingWizard
        initialProfile={profile}
        onComplete={handleOnboardingComplete}
      />
    );
  }

  const isDark = profile.theme === 'dark';

  return (
    <div className={`min-h-screen font-sans transition-colors ${
      isDark ? 'bg-[#121212] text-white' : 'bg-[#FAF7F2] text-zinc-900'
    }`}>
      <Navbar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        profile={profile}
        zone={zoneAnalysis.zone}
        onOpenSettings={() => setShowSettings(true)}
        onToggleTheme={handleToggleTheme}
        onLoadDemoData={handleLoadDemoData}
      />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6">
        {activeTab === 'dashboard' && (
          <Dashboard
            profile={profile}
            expenses={expenses}
            categories={categories}
            debts={debts}
            emergencyFund={emergencyFund}
            analysis={zoneAnalysis}
            nudges={smartNudges}
            onAddExpense={handleAddExpense}
            onNavigateTab={setActiveTab}
          />
        )}

        {activeTab === 'expenses' && (
          <ExpenseLog
            expenses={expenses}
            categories={categories}
            profile={profile}
            onAddExpense={handleAddExpense}
            onDeleteExpense={handleDeleteExpense}
          />
        )}

        {activeTab === 'budget' && (
          <BudgetBuilder
            categories={categories}
            expenses={expenses}
            profile={profile}
            onUpdateCategories={handleUpdateCategories}
          />
        )}

        {activeTab === 'analytics' && (
          <AnalyticsHub
            expenses={expenses}
            categories={categories}
            profile={profile}
          />
        )}

        {activeTab === 'forecast' && (
          <ForecastEngine
            expenses={expenses}
            categories={categories}
            profile={profile}
            debts={debts}
            goals={goals}
          />
        )}

        {activeTab === 'debt' && (
          <DebtFreedomCenter
            debts={debts}
            profile={profile}
            onUpdateDebts={handleUpdateDebts}
            surplusAmount={zoneAnalysis.surplusAmount}
          />
        )}

        {activeTab === 'goals' && (
          <GoalsModule
            emergencyFund={emergencyFund}
            goals={goals}
            profile={profile}
            categories={categories}
            surplusAmount={zoneAnalysis.surplusAmount}
            onUpdateEmergencyFund={handleUpdateEmergencyFund}
            onUpdateGoals={handleUpdateGoals}
          />
        )}

        {activeTab === 'etsy' && (
          <EtsyExportSEO
            profile={profile}
            categories={categories}
            expenses={expenses}
            debts={debts}
          />
        )}
      </main>

      <SettingsModal
        profile={profile}
        isOpen={showSettings}
        onClose={() => setShowSettings(false)}
        onUpdateProfile={setProfile}
        onReloadData={() => {
          setProfile(loadProfile());
          setExpenses(loadExpenses());
          setCategories(loadCategories());
          setDebts(loadDebts());
          setGoals(loadGoals());
          setEmergencyFund(loadEmergencyFund());
        }}
        onReonboard={() => {
          setProfile({ ...profile, isOnboarded: false });
          setShowSettings(false);
        }}
      />
    </div>
  );
}
