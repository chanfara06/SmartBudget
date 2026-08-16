import React, { useState } from 'react';
import { UserProfile, CurrencyCode } from '../types';
import { loadDemoData, resetAllData } from '../lib/storage';
import { Settings as SettingsIcon, Sparkles, RefreshCw, Download, Upload, Trash2, Sun, Moon } from 'lucide-react';

interface SettingsModalProps {
  profile: UserProfile;
  isOpen: boolean;
  onClose: () => void;
  onUpdateProfile: (profile: UserProfile) => void;
  onReloadData: () => void;
  onReonboard: () => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({
  profile,
  isOpen,
  onClose,
  onUpdateProfile,
  onReloadData,
  onReonboard,
}) => {
  const [name, setName] = useState(profile.name);
  const [currencyCode, setCurrencyCode] = useState<CurrencyCode>(profile.currencyCode);
  const [currencySymbol, setCurrencySymbol] = useState(profile.currencySymbol);
  const [coachingTone, setCoachingTone] = useState(profile.coachingTone);

  if (!isOpen) return null;

  const handleSave = () => {
    const updated: UserProfile = {
      ...profile,
      name,
      currencyCode,
      currencySymbol,
      coachingTone,
    };
    onUpdateProfile(updated);
    onClose();
  };

  const handleReset = () => {
    if (confirm('Are you sure you want to reset all app data? This cannot be undone.')) {
      resetAllData();
      onReloadData();
      onClose();
    }
  };

  const handleDemo = () => {
    loadDemoData();
    onReloadData();
    onClose();
  };

  const handleExportJSON = () => {
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(localStorage));
    const dlAnchor = document.createElement('a');
    dlAnchor.setAttribute("href", dataStr);
    dlAnchor.setAttribute("download", `smartbudget_backup_${new Date().toISOString().split('T')[0]}.json`);
    dlAnchor.click();
  };

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-zinc-900 border border-zinc-800 rounded-2xl max-w-md w-full p-6 space-y-6 shadow-2xl">
        <div className="flex justify-between items-center border-b border-zinc-800 pb-3">
          <h3 className="text-lg font-bold text-white flex items-center space-x-2">
            <SettingsIcon className="w-5 h-5 text-[#FF6B1A]" />
            <span>Settings & Preferences</span>
          </h3>
          <button onClick={onClose} className="text-zinc-400 hover:text-white">✕</button>
        </div>

        <div className="space-y-4 text-xs">
          <div>
            <label className="block font-semibold text-zinc-300 mb-1">User Name</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full bg-zinc-800 border border-zinc-700 rounded-xl px-4 py-2.5 text-white focus:outline-none focus:border-[#FF6B1A]"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-semibold text-zinc-300 mb-1">Currency Code</label>
              <input
                type="text"
                value={currencyCode}
                onChange={(e) => setCurrencyCode(e.target.value as CurrencyCode)}
                className="w-full bg-zinc-800 border border-zinc-700 rounded-xl px-4 py-2.5 text-white focus:outline-none focus:border-[#FF6B1A]"
              />
            </div>
            <div>
              <label className="block font-semibold text-zinc-300 mb-1">Currency Symbol</label>
              <input
                type="text"
                value={currencySymbol}
                onChange={(e) => setCurrencySymbol(e.target.value)}
                className="w-full bg-zinc-800 border border-zinc-700 rounded-xl px-4 py-2.5 text-white focus:outline-none focus:border-[#FF6B1A]"
              />
            </div>
          </div>

          <div>
            <label className="block font-semibold text-zinc-300 mb-1">AI Coaching Tone</label>
            <select
              value={coachingTone}
              onChange={(e) => setCoachingTone(e.target.value as any)}
              className="w-full bg-zinc-800 border border-zinc-700 rounded-xl px-4 py-2.5 text-white focus:outline-none focus:border-[#FF6B1A]"
            >
              <option value="gentle">Gentle (Encouraging & Soft)</option>
              <option value="balanced">Balanced (Direct & Supportive)</option>
              <option value="strict">Strict (Accountability & High Savings Focus)</option>
            </select>
          </div>

          <div className="pt-2 border-t border-zinc-800 space-y-2">
            <label className="block font-semibold text-zinc-300">Data & Setup Options</label>

            <button
              type="button"
              onClick={handleDemo}
              className="w-full py-2 bg-zinc-800 hover:bg-zinc-700 text-amber-400 font-semibold rounded-xl border border-zinc-700 flex items-center justify-center space-x-1.5 cursor-pointer"
            >
              <Sparkles className="w-4 h-4" />
              <span>Load Full Sample Demo Dataset</span>
            </button>

            <button
              type="button"
              onClick={onReonboard}
              className="w-full py-2 bg-zinc-800 hover:bg-zinc-700 text-white font-semibold rounded-xl border border-zinc-700 flex items-center justify-center space-x-1.5 cursor-pointer"
            >
              <RefreshCw className="w-4 h-4" />
              <span>Re-run Onboarding Setup Wizard</span>
            </button>

            <button
              type="button"
              onClick={handleExportJSON}
              className="w-full py-2 bg-zinc-800 hover:bg-zinc-700 text-zinc-300 font-semibold rounded-xl border border-zinc-700 flex items-center justify-center space-x-1.5 cursor-pointer"
            >
              <Download className="w-4 h-4" />
              <span>Export Full JSON Data Backup</span>
            </button>

            <button
              type="button"
              onClick={handleReset}
              className="w-full py-2 bg-red-950/40 hover:bg-red-900/60 text-red-400 font-semibold rounded-xl border border-red-800/60 flex items-center justify-center space-x-1.5 cursor-pointer"
            >
              <Trash2 className="w-4 h-4" />
              <span>Reset All Application Data</span>
            </button>
          </div>
        </div>

        <div className="pt-2 flex justify-end space-x-2 border-t border-zinc-800">
          <button
            onClick={onClose}
            className="px-4 py-2 text-xs font-semibold text-zinc-400 hover:text-white"
          >
            Cancel
          </button>
          <button
            onClick={handleSave}
            className="px-5 py-2 text-xs font-semibold bg-[#FF6B1A] text-black rounded-xl hover:bg-[#FF6B1A]/90 cursor-pointer"
          >
            Save Changes
          </button>
        </div>
      </div>
    </div>
  );
};
