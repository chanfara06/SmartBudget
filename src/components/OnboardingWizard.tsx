import React, { useState } from 'react';
import { 
  CurrencyCode, 
  UserProfile, 
  IncomeSource, 
  DebtItem, 
  HouseholdType, 
  GeographyType, 
  BankingAccess, 
  IncomeFrequency,
  IncomeType
} from '../types';
import { DEFAULT_DEBTS } from '../lib/storage';
import { DollarSign, CheckCircle2, ArrowRight, ArrowLeft, ShieldCheck, Zap } from 'lucide-react';

interface OnboardingWizardProps {
  initialProfile: UserProfile;
  onComplete: (profile: UserProfile, initialDebts: DebtItem[]) => void;
}

export const OnboardingWizard: React.FC<OnboardingWizardProps> = ({
  initialProfile,
  onComplete,
}) => {
  const [step, setStep] = useState(1);

  // Form State
  const [name, setName] = useState(initialProfile.name || 'Friend');
  const [currencyCode, setCurrencyCode] = useState<CurrencyCode>(initialProfile.currencyCode || 'USD');
  const [currencySymbol, setCurrencySymbol] = useState(initialProfile.currencySymbol || '$');
  
  const [householdType, setHouseholdType] = useState<HouseholdType>('couple_with_kids');
  const [kidsCount, setKidsCount] = useState(1);
  const [geography, setGeography] = useState<GeographyType>('urban');
  const [hasCar, setHasCar] = useState(true);
  const [rentOrOwn, setRentOrOwn] = useState<'rent' | 'own' | 'family_owned'>('rent');

  // Income sources
  const [incomeSources, setIncomeSources] = useState<IncomeSource[]>([
    { id: 'inc_1', name: 'Primary Income', amount: 3200, frequency: 'monthly', isStable: true },
  ]);

  // Debts
  const [hasDebtsChoice, setHasDebtsChoice] = useState<'yes' | 'no'>('yes');
  const [debts, setDebts] = useState<DebtItem[]>(DEFAULT_DEBTS);

  // Personality quiz
  const [q1, setQ1] = useState<'motivation' | 'analytical' | 'peace'>('motivation');
  const [coachingTone, setCoachingTone] = useState<'gentle' | 'balanced' | 'strict'>('balanced');

  const currencies: { code: CurrencyCode; symbol: string; label: string }[] = [
    { code: 'USD', symbol: '$', label: 'USD ($) - US Dollar' },
    { code: 'EUR', symbol: '€', label: 'EUR (€) - Euro' },
    { code: 'GBP', symbol: '£', label: 'GBP (£) - British Pound' },
    { code: 'AED', symbol: 'د.إ', label: 'AED (د.إ) - UAE Dirham' },
    { code: 'SAR', symbol: '﷼', label: 'SAR (﷼) - Saudi Riyal' },
    { code: 'EGP', symbol: 'E£', label: 'EGP (E£) - Egyptian Pound' },
    { code: 'INR', symbol: '₹', label: 'INR (₹) - Indian Rupee' },
    { code: 'BRL', symbol: 'R$', label: 'BRL (R$) - Brazilian Real' },
    { code: 'CAD', symbol: 'C$', label: 'CAD (C$) - Canadian Dollar' },
    { code: 'AUD', symbol: 'A$', label: 'AUD (A$) - Australian Dollar' },
    { code: 'KES', symbol: 'KSh', label: 'KES (KSh) - Kenyan Shilling' },
    { code: 'JPY', symbol: '¥', label: 'JPY (¥) - Japanese Yen' },
  ];

  const handleCurrencyChange = (code: CurrencyCode) => {
    setCurrencyCode(code);
    const item = currencies.find(c => c.code === code);
    if (item) setCurrencySymbol(item.symbol);
  };

  const handleAddIncome = () => {
    setIncomeSources([
      ...incomeSources,
      { id: `inc_${Date.now()}`, name: 'Side Gig / Extra', amount: 500, frequency: 'weekly', isStable: false },
    ]);
  };

  const handleRemoveIncome = (id: string) => {
    setIncomeSources(incomeSources.filter(s => s.id !== id));
  };

  const handleUpdateIncome = (id: string, field: keyof IncomeSource, val: any) => {
    setIncomeSources(incomeSources.map(s => s.id === id ? { ...s, [field]: val } : s));
  };

  const handleAddDebt = () => {
    setDebts([
      ...debts,
      { id: `debt_${Date.now()}`, name: 'New Card / Loan', balance: 1500, apr: 18.0, minPayment: 50, type: 'credit_card' },
    ]);
  };

  const handleRemoveDebt = (id: string) => {
    setDebts(debts.filter(d => d.id !== id));
  };

  const handleUpdateDebt = (id: string, field: keyof DebtItem, val: any) => {
    setDebts(debts.map(d => d.id === id ? { ...d, [field]: val } : d));
  };

  const handleFinish = () => {
    const finalProfile: UserProfile = {
      ...initialProfile,
      name,
      currencyCode,
      currencySymbol,
      incomeSources,
      householdType,
      kidsCount,
      geography,
      bankingAccess: 'full_bank_cards',
      personality: q1 === 'motivation' ? 'gentle' : q1 === 'analytical' ? 'strict' : 'balanced',
      coachingTone,
      theme: 'dark',
      isOnboarded: true,
      hasCar,
      rentOrOwn,
    };

    onComplete(finalProfile, hasDebtsChoice === 'yes' ? debts : []);
  };

  const totalSteps = 6;

  return (
    <div className="min-h-screen bg-[#121212] text-white flex flex-col justify-center items-center p-4">
      <div className="w-full max-w-2xl bg-zinc-900 border border-zinc-800 rounded-2xl p-6 sm:p-8 shadow-2xl relative overflow-hidden">
        
        {/* Step Progress Bar */}
        <div className="mb-8">
          <div className="flex justify-between items-center text-xs text-zinc-400 mb-2">
            <span className="font-semibold text-[#FF6B1A]">STEP {step} OF {totalSteps}</span>
            <span>{Math.round((step / totalSteps) * 100)}% Completed</span>
          </div>
          <div className="w-full h-1.5 bg-zinc-800 rounded-full overflow-hidden">
            <div 
              className="h-full bg-gradient-to-r from-[#FF6B1A] to-[#FFB347] transition-all duration-300"
              style={{ width: `${(step / totalSteps) * 100}%` }}
            />
          </div>
        </div>

        {/* STEP 1: Name & Currency */}
        {step === 1 && (
          <div className="space-y-6 animate-fadeIn">
            <div>
              <span className="text-xs font-bold uppercase tracking-widest text-[#FF6B1A]">Welcome to SmartBudget AI</span>
              <h2 className="text-2xl font-bold text-white mt-1">Let's set your currency and basic info</h2>
              <p className="text-sm text-zinc-400 mt-1">
                Works with any currency across the globe. No banking credentials required.
              </p>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-zinc-300 mb-1">What should we call you?</label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full bg-zinc-800 border border-zinc-700 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-[#FF6B1A]"
                  placeholder="e.g. Alex"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-zinc-300 mb-1">Select your primary currency</label>
                <select
                  value={currencyCode}
                  onChange={(e) => handleCurrencyChange(e.target.value as CurrencyCode)}
                  className="w-full bg-zinc-800 border border-zinc-700 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-[#FF6B1A]"
                >
                  {currencies.map(c => (
                    <option key={c.code} value={c.code}>{c.label}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-zinc-300 mb-1">Custom symbol (Optional)</label>
                <input
                  type="text"
                  value={currencySymbol}
                  onChange={(e) => setCurrencySymbol(e.target.value)}
                  className="w-full bg-zinc-800 border border-zinc-700 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-[#FF6B1A]"
                />
              </div>
            </div>
          </div>
        )}

        {/* STEP 2: Household & Geography */}
        {step === 2 && (
          <div className="space-y-6 animate-fadeIn">
            <div>
              <span className="text-xs font-bold uppercase tracking-widest text-[#FF6B1A]">User Diversity Matrix</span>
              <h2 className="text-2xl font-bold text-white mt-1">Household & Location Context</h2>
              <p className="text-sm text-zinc-400 mt-1">
                This configures category defaults (e.g., Souk vs Supermarket, Transit vs Fuel).
              </p>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-zinc-300 mb-1">Household Setup</label>
                <select
                  value={householdType}
                  onChange={(e) => setHouseholdType(e.target.value as HouseholdType)}
                  className="w-full bg-zinc-800 border border-zinc-700 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-[#FF6B1A]"
                >
                  <option value="single">Single Living</option>
                  <option value="couple_no_kids">Couple (No Kids)</option>
                  <option value="couple_with_kids">Couple with Children</option>
                  <option value="single_parent">Single Parent</option>
                  <option value="multi_generational">Multi-generational Household</option>
                  <option value="shared_housemates">Shared Housing / Roommates</option>
                </select>
              </div>

              {(householdType === 'couple_with_kids' || householdType === 'single_parent') && (
                <div>
                  <label className="block text-xs font-semibold text-zinc-300 mb-1">Number of Children</label>
                  <input
                    type="number"
                    min="1"
                    max="10"
                    value={kidsCount}
                    onChange={(e) => setKidsCount(parseInt(e.target.value) || 1)}
                    className="w-full bg-zinc-800 border border-zinc-700 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-[#FF6B1A]"
                  />
                </div>
              )}

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-zinc-300 mb-1">Geography</label>
                  <select
                    value={geography}
                    onChange={(e) => setGeography(e.target.value as GeographyType)}
                    className="w-full bg-zinc-800 border border-zinc-700 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-[#FF6B1A]"
                  >
                    <option value="urban">Urban City</option>
                    <option value="semi_urban">Suburban / Town</option>
                    <option value="rural">Rural / Agriculture</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-zinc-300 mb-1">Primary Transport</label>
                  <select
                    value={hasCar ? 'car' : 'transit'}
                    onChange={(e) => setHasCar(e.target.value === 'car')}
                    className="w-full bg-zinc-800 border border-zinc-700 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-[#FF6B1A]"
                  >
                    <option value="car">Personal Vehicle / Motorbike</option>
                    <option value="transit">Public Transit / Walking / Bike</option>
                  </select>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* STEP 3: Income Streams */}
        {step === 3 && (
          <div className="space-y-6 animate-fadeIn">
            <div>
              <span className="text-xs font-bold uppercase tracking-widest text-[#FF6B1A]">Income Structure</span>
              <h2 className="text-2xl font-bold text-white mt-1">How do you earn your income?</h2>
              <p className="text-sm text-zinc-400 mt-1">
                Supports multiple incomes, daily wages, weekly pay, gig work, or seasonal streams.
              </p>
            </div>

            <div className="space-y-3">
              {incomeSources.map(source => (
                <div key={source.id} className="p-3 bg-zinc-800/80 border border-zinc-700 rounded-xl grid grid-cols-1 sm:grid-cols-4 gap-2 items-center">
                  <input
                    type="text"
                    value={source.name}
                    onChange={(e) => handleUpdateIncome(source.id, 'name', e.target.value)}
                    placeholder="Source Name"
                    className="bg-zinc-900 border border-zinc-700 rounded-lg px-3 py-2 text-xs text-white"
                  />
                  <div className="relative">
                    <span className="absolute left-2.5 top-2 text-xs text-zinc-400">{currencySymbol}</span>
                    <input
                      type="number"
                      value={source.amount}
                      onChange={(e) => handleUpdateIncome(source.id, 'amount', parseFloat(e.target.value) || 0)}
                      className="w-full bg-zinc-900 border border-zinc-700 rounded-lg pl-6 pr-2 py-2 text-xs text-white"
                    />
                  </div>
                  <select
                    value={source.frequency}
                    onChange={(e) => handleUpdateIncome(source.id, 'frequency', e.target.value as IncomeFrequency)}
                    className="bg-zinc-900 border border-zinc-700 rounded-lg px-2 py-2 text-xs text-white"
                  >
                    <option value="monthly">Monthly</option>
                    <option value="weekly">Weekly</option>
                    <option value="biweekly">Bi-weekly</option>
                    <option value="daily">Daily Wage</option>
                    <option value="irregular">Irregular / Gig</option>
                  </select>
                  {incomeSources.length > 1 && (
                    <button
                      onClick={() => handleRemoveIncome(source.id)}
                      className="text-xs text-red-400 hover:text-red-300 py-1"
                    >
                      Remove
                    </button>
                  )}
                </div>
              ))}

              <button
                onClick={handleAddIncome}
                className="w-full py-2 bg-zinc-800 hover:bg-zinc-700 text-xs font-semibold text-[#FF6B1A] border border-dashed border-[#FF6B1A]/40 rounded-xl transition-all"
              >
                + Add Another Income Stream
              </button>
            </div>
          </div>
        )}

        {/* STEP 4: Debts Setup */}
        {step === 4 && (
          <div className="space-y-6 animate-fadeIn">
            <div>
              <span className="text-xs font-bold uppercase tracking-widest text-[#FF6B1A]">Debt Freedom Engine</span>
              <h2 className="text-2xl font-bold text-white mt-1">Do you have active debts to pay off?</h2>
              <p className="text-sm text-zinc-400 mt-1">
                Credit cards, personal loans, family debt, BNPL, auto or student loans.
              </p>
            </div>

            <div className="flex space-x-4">
              <button
                onClick={() => setHasDebtsChoice('yes')}
                className={`flex-1 py-3 px-4 rounded-xl border text-sm font-semibold transition-all ${
                  hasDebtsChoice === 'yes'
                    ? 'bg-[#FF6B1A]/20 border-[#FF6B1A] text-[#FF6B1A]'
                    : 'bg-zinc-800 border-zinc-700 text-zinc-400'
                }`}
              >
                Yes, I have debts to pay off
              </button>
              <button
                onClick={() => setHasDebtsChoice('no')}
                className={`flex-1 py-3 px-4 rounded-xl border text-sm font-semibold transition-all ${
                  hasDebtsChoice === 'no'
                    ? 'bg-emerald-500/20 border-emerald-500 text-emerald-400'
                    : 'bg-zinc-800 border-zinc-700 text-zinc-400'
                }`}
              >
                No debt! (Pure savings mode)
              </button>
            </div>

            {hasDebtsChoice === 'yes' && (
              <div className="space-y-3 max-h-60 overflow-y-auto pr-1">
                {debts.map(d => (
                  <div key={d.id} className="p-3 bg-zinc-800/80 border border-zinc-700 rounded-xl grid grid-cols-1 sm:grid-cols-4 gap-2 text-xs">
                    <input
                      type="text"
                      value={d.name}
                      onChange={(e) => handleUpdateDebt(d.id, 'name', e.target.value)}
                      placeholder="Debt Name"
                      className="bg-zinc-900 border border-zinc-700 rounded-lg px-3 py-2 text-white"
                    />
                    <div>
                      <span className="text-[10px] text-zinc-400">Balance ({currencySymbol})</span>
                      <input
                        type="number"
                        value={d.balance}
                        onChange={(e) => handleUpdateDebt(d.id, 'balance', parseFloat(e.target.value) || 0)}
                        className="w-full bg-zinc-900 border border-zinc-700 rounded-lg px-2 py-1 text-white"
                      />
                    </div>
                    <div>
                      <span className="text-[10px] text-zinc-400">APR %</span>
                      <input
                        type="number"
                        step="0.1"
                        value={d.apr}
                        onChange={(e) => handleUpdateDebt(d.id, 'apr', parseFloat(e.target.value) || 0)}
                        className="w-full bg-zinc-900 border border-zinc-700 rounded-lg px-2 py-1 text-white"
                      />
                    </div>
                    <div>
                      <span className="text-[10px] text-zinc-400">Min Payment</span>
                      <input
                        type="number"
                        value={d.minPayment}
                        onChange={(e) => handleUpdateDebt(d.id, 'minPayment', parseFloat(e.target.value) || 0)}
                        className="w-full bg-zinc-900 border border-zinc-700 rounded-lg px-2 py-1 text-white"
                      />
                    </div>
                  </div>
                ))}
                <button
                  onClick={handleAddDebt}
                  className="w-full py-2 bg-zinc-800 text-xs font-semibold text-[#FF6B1A] border border-dashed border-[#FF6B1A]/40 rounded-xl"
                >
                  + Add Debt Account
                </button>
              </div>
            )}
          </div>
        )}

        {/* STEP 5: Personality Quiz */}
        {step === 5 && (
          <div className="space-y-6 animate-fadeIn">
            <div>
              <span className="text-xs font-bold uppercase tracking-widest text-[#FF6B1A]">Behavioral Economics</span>
              <h2 className="text-2xl font-bold text-white mt-1">What drives your financial motivation?</h2>
              <p className="text-sm text-zinc-400 mt-1">
                We use this to set your default strategy (Snowball vs Avalanche) and coaching style.
              </p>
            </div>

            <div className="space-y-3">
              <div 
                onClick={() => { setQ1('motivation'); setCoachingTone('gentle'); }}
                className={`p-4 rounded-xl border cursor-pointer transition-all ${
                  q1 === 'motivation' ? 'bg-[#FF6B1A]/20 border-[#FF6B1A]' : 'bg-zinc-800/80 border-zinc-700'
                }`}
              >
                <h4 className="font-semibold text-sm text-white">I need quick psychological wins</h4>
                <p className="text-xs text-zinc-400 mt-1">
                  Seeing small debts cleared fast gives me momentum. (Snowball strategy recommended + Encouraging coaching).
                </p>
              </div>

              <div 
                onClick={() => { setQ1('analytical'); setCoachingTone('strict'); }}
                className={`p-4 rounded-xl border cursor-pointer transition-all ${
                  q1 === 'analytical' ? 'bg-[#FF6B1A]/20 border-[#FF6B1A]' : 'bg-zinc-800/80 border-zinc-700'
                }`}
              >
                <h4 className="font-semibold text-sm text-white">I want pure mathematical optimization</h4>
                <p className="text-xs text-zinc-400 mt-1">
                  Target high interest APR debts first to save maximum money. (Avalanche strategy recommended + Direct coaching).
                </p>
              </div>

              <div 
                onClick={() => { setQ1('peace'); setCoachingTone('balanced'); }}
                className={`p-4 rounded-xl border cursor-pointer transition-all ${
                  q1 === 'peace' ? 'bg-[#FF6B1A]/20 border-[#FF6B1A]' : 'bg-zinc-800/80 border-zinc-700'
                }`}
              >
                <h4 className="font-semibold text-sm text-white">I want a balanced & stress-free path</h4>
                <p className="text-xs text-zinc-400 mt-1">
                  Blend balance size with APR interest rates. (Hybrid strategy recommended + Balanced coaching).
                </p>
              </div>
            </div>
          </div>
        )}

        {/* STEP 6: Confirmation & Finish */}
        {step === 6 && (
          <div className="space-y-6 text-center animate-fadeIn py-4">
            <div className="w-16 h-16 bg-[#FF6B1A]/20 text-[#FF6B1A] border border-[#FF6B1A]/40 rounded-full flex items-center justify-center mx-auto">
              <Zap className="w-8 h-8" />
            </div>
            <div>
              <h2 className="text-2xl font-bold text-white">Your SmartBudget AI Engine is Ready!</h2>
              <p className="text-sm text-zinc-400 mt-2 max-w-md mx-auto">
                We've built your custom budget baselines, emergency buffer calculator, and non-hallucinated math engine.
              </p>
            </div>

            <div className="bg-zinc-800/80 p-4 rounded-xl text-left border border-zinc-700 text-xs space-y-2">
              <div className="flex justify-between">
                <span className="text-zinc-400">User:</span>
                <span className="text-white font-semibold">{name}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-zinc-400">Currency:</span>
                <span className="text-[#FF6B1A] font-semibold">{currencyCode} ({currencySymbol})</span>
              </div>
              <div className="flex justify-between">
                <span className="text-zinc-400">Active Debts:</span>
                <span className="text-white font-semibold">{hasDebtsChoice === 'yes' ? `${debts.length} account(s)` : 'None'}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-zinc-400">Coaching Tone:</span>
                <span className="text-amber-400 font-semibold uppercase">{coachingTone}</span>
              </div>
            </div>
          </div>
        )}

        {/* Navigation buttons */}
        <div className="mt-8 flex justify-between items-center border-t border-zinc-800 pt-4">
          {step > 1 ? (
            <button
              onClick={() => setStep(step - 1)}
              className="flex items-center space-x-1.5 text-xs text-zinc-400 hover:text-white px-3 py-2 rounded-lg"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Back</span>
            </button>
          ) : <div />}

          {step < totalSteps ? (
            <button
              onClick={() => setStep(step + 1)}
              className="flex items-center space-x-1.5 text-xs font-semibold bg-[#FF6B1A] text-black px-5 py-2.5 rounded-xl hover:bg-[#FF6B1A]/90 shadow-lg shadow-[#FF6B1A]/20 transition-all cursor-pointer"
            >
              <span>Continue</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          ) : (
            <button
              onClick={handleFinish}
              className="flex items-center space-x-1.5 text-xs font-semibold bg-gradient-to-r from-[#FF6B1A] to-[#FFB347] text-black px-6 py-3 rounded-xl hover:opacity-90 shadow-lg shadow-[#FF6B1A]/30 transition-all cursor-pointer"
            >
              <span>Launch SmartBudget AI</span>
              <CheckCircle2 className="w-4 h-4" />
            </button>
          )}
        </div>

      </div>
    </div>
  );
};
