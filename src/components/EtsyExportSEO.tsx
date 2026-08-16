import React, { useState } from 'react';
import { UserProfile, BudgetCategory, ExpenseItem, DebtItem } from '../types';
import { generateEtsySpreadsheetCSV } from '../lib/storage';
import { Download, Copy, Check, FileSpreadsheet, Sparkles, Globe, Code } from 'lucide-react';

interface EtsyExportSEOProps {
  profile: UserProfile;
  categories: BudgetCategory[];
  expenses: ExpenseItem[];
  debts: DebtItem[];
}

export const EtsyExportSEO: React.FC<EtsyExportSEOProps> = ({
  profile,
  categories,
  expenses,
  debts,
}) => {
  const [copiedTitle, setCopiedTitle] = useState(false);
  const [copiedTags, setCopiedTags] = useState(false);
  const [copiedSchema, setCopiedSchema] = useState(false);
  const [copiedArabic, setCopiedArabic] = useState(false);

  // Section 0 SEO Title & 13 Etsy Tags
  const etsyListingTitle = `Simple Budget Spreadsheet – Excel & Google Sheets | AI Debt Payoff Tracker, Weekly/Monthly/Yearly Planner, Any Currency`;
  
  const etsyTags = [
    'simple budget planner',
    'budget spreadsheet',
    'debt payoff tracker',
    'debt snowball',
    'google sheets budget',
    'excel budget template',
    'personal finance planner',
    'monthly budget planner',
    'weekly budget tracker',
    'debt free planner',
    'financial planner digital',
    'savings tracker',
    'budget planner 2026'
  ];

  // Arabic SEO Listing version per Section 11
  const arabicTitle = `مخطط الميزانية الذكي وإدارة الديون - اكسل وجوجل شيتس | حاسبة كرة الثلج للديون 2026`;
  const arabicTags = [
    'مخطط ميزانية',
    'جدول اكسل ميزانية',
    'تتبع الديون',
    'كرة الثلج للديون',
    'جوجل شيتس مالي',
    'ادارة المصاريف',
    'مخطط مالي شخصي'
  ];

  // Section 9 JSON-LD Schema
  const jsonLdSchema = {
    "@context": "https://schema.org/",
    "@type": "Product",
    "name": "SmartBudget AI — Simple Budget & Debt Payoff Planner",
    "image": "https://smartbudget.ai/assets/preview.jpg",
    "description": "Unified personal finance companion for budget tracking, deterministic debt snowball amortization, and savings goals across any currency.",
    "brand": {
      "@type": "Brand",
      "name": "SmartBudget AI"
    },
    "offers": {
      "@type": "Offer",
      "priceCurrency": "USD",
      "price": "9.99",
      "availability": "https://schema.org/InStock"
    }
  };

  const handleDownloadCSV = () => {
    const csvContent = generateEtsySpreadsheetCSV(profile, categories, expenses, debts);
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `SmartBudget_AI_Etsy_Spreadsheet_Template.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const copyToClipboard = (text: string, setCopiedState: (v: boolean) => void) => {
    navigator.clipboard.writeText(text);
    setCopiedState(true);
    setTimeout(() => setCopiedState(false), 2000);
  };

  return (
    <div className="space-y-6 pb-12">
      
      {/* Top Header */}
      <div className="bg-zinc-900 border border-zinc-800 p-6 rounded-2xl shadow-xl flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h2 className="text-xl font-bold text-white flex items-center space-x-2">
            <FileSpreadsheet className="w-6 h-6 text-[#FF6B1A]" />
            <span>Track A: Etsy Digital Product & SEO Exporter</span>
          </h2>
          <p className="text-xs text-zinc-400 mt-1">
            Export ready-to-sell Google Sheets/Excel templates + copy SEO titles, 13 tags, and AI-search Schema.
          </p>
        </div>

        <button
          onClick={handleDownloadCSV}
          className="px-5 py-3 bg-gradient-to-r from-[#FF6B1A] to-[#FFB347] text-black font-extrabold text-xs rounded-xl hover:opacity-90 shadow-lg shadow-[#FF6B1A]/20 flex items-center space-x-2 cursor-pointer"
        >
          <Download className="w-4 h-4" />
          <span>Download .CSV Spreadsheet Template</span>
        </button>
      </div>

      {/* Etsy Listing Copy Suite */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        
        {/* English Etsy Title & Tags */}
        <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6 shadow-xl space-y-4">
          <div className="flex justify-between items-center border-b border-zinc-800 pb-3">
            <h3 className="text-base font-bold text-white flex items-center space-x-2">
              <Sparkles className="w-4 h-4 text-[#FF6B1A]" />
              <span>English Etsy SEO Listing (Tested Bestseller Pattern)</span>
            </h3>
            <button
              onClick={() => copyToClipboard(etsyListingTitle, setCopiedTitle)}
              className="text-xs text-[#FF6B1A] hover:underline flex items-center space-x-1 cursor-pointer"
            >
              {copiedTitle ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copiedTitle ? 'Copied!' : 'Copy Title'}</span>
            </button>
          </div>

          <div>
            <label className="block text-xs font-semibold text-zinc-400 mb-1">Etsy Optimized Title</label>
            <textarea
              readOnly
              value={etsyListingTitle}
              className="w-full bg-zinc-950 border border-zinc-800 rounded-xl p-3 text-xs text-zinc-200 font-mono focus:outline-none"
              rows={3}
            />
          </div>

          <div>
            <div className="flex justify-between items-center mb-1">
              <label className="block text-xs font-semibold text-zinc-400">13 Front-Loaded Etsy Search Tags</label>
              <button
                onClick={() => copyToClipboard(etsyTags.join(', '), setCopiedTags)}
                className="text-xs text-[#FF6B1A] hover:underline flex items-center space-x-1 cursor-pointer"
              >
                {copiedTags ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copiedTags ? 'Copied!' : 'Copy Tags'}</span>
              </button>
            </div>
            <div className="flex flex-wrap gap-1.5 p-3 bg-zinc-950 border border-zinc-800 rounded-xl">
              {etsyTags.map(tag => (
                <span key={tag} className="px-2 py-1 bg-zinc-800 text-zinc-300 text-[11px] font-mono rounded border border-zinc-700">
                  {tag}
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* Arabic Dual-Market SEO Listing */}
        <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6 shadow-xl space-y-4">
          <div className="flex justify-between items-center border-b border-zinc-800 pb-3">
            <h3 className="text-base font-bold text-white flex items-center space-x-2">
              <Globe className="w-4 h-4 text-[#FF6B1A]" />
              <span>Arabic Dual-Market Listing (Section 11)</span>
            </h3>
            <button
              onClick={() => copyToClipboard(`${arabicTitle}\n\nTags: ${arabicTags.join(', ')}`, setCopiedArabic)}
              className="text-xs text-[#FF6B1A] hover:underline flex items-center space-x-1 cursor-pointer"
            >
              {copiedArabic ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copiedArabic ? 'Copied!' : 'Copy Arabic'}</span>
            </button>
          </div>

          <div>
            <label className="block text-xs font-semibold text-zinc-400 mb-1">العنوان المحسّن للبحث</label>
            <textarea
              readOnly
              value={arabicTitle}
              dir="rtl"
              className="w-full bg-zinc-950 border border-zinc-800 rounded-xl p-3 text-xs text-zinc-200 font-sans focus:outline-none"
              rows={3}
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-zinc-400 mb-1">الوسوم الكلمات المفتاحية</label>
            <div className="flex flex-wrap gap-1.5 p-3 bg-zinc-950 border border-zinc-800 rounded-xl" dir="rtl">
              {arabicTags.map(tag => (
                <span key={tag} className="px-2 py-1 bg-zinc-800 text-zinc-300 text-[11px] rounded border border-zinc-700">
                  {tag}
                </span>
              ))}
            </div>
          </div>
        </div>

      </div>

      {/* JSON-LD Schema & AI Search Optimization */}
      <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6 shadow-xl space-y-4">
        <div className="flex justify-between items-center border-b border-zinc-800 pb-3">
          <div>
            <h3 className="text-base font-bold text-white flex items-center space-x-2">
              <Code className="w-4 h-4 text-[#FF6B1A]" />
              <span>Section 9: AI-Search & Google Structured Schema Markup (JSON-LD)</span>
            </h3>
            <p className="text-xs text-zinc-400">Embed on your web app landing page so ChatGPT, Perplexity & Gemini AI index features cleanly.</p>
          </div>
          <button
            onClick={() => copyToClipboard(JSON.stringify(jsonLdSchema, null, 2), setCopiedSchema)}
            className="text-xs text-[#FF6B1A] hover:underline flex items-center space-x-1 cursor-pointer"
          >
            {copiedSchema ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
            <span>{copiedSchema ? 'Copied!' : 'Copy Schema Code'}</span>
          </button>
        </div>

        <pre className="p-4 bg-zinc-950 border border-zinc-800 rounded-xl text-xs text-amber-400 font-mono overflow-x-auto">
          {JSON.stringify(jsonLdSchema, null, 2)}
        </pre>
      </div>

    </div>
  );
};
