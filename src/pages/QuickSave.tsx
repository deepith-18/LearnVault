import React from 'react';
import { QuickSaveModal } from '@/components/capture/QuickSaveModal';
import { useApp } from '@/context/AppContext';
import { BookmarkPlus, Sparkles, Smartphone, Globe } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function QuickSavePage() {
  const { setIsQuickSaveOpen } = useApp();

  return (
    <div className="max-w-3xl mx-auto space-y-6 animate-fade-in py-8">
      <div className="p-8 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-center space-y-4">
        <div className="w-12 h-12 rounded-2xl bg-brand-500/20 text-brand-400 flex items-center justify-center mx-auto">
          <BookmarkPlus className="w-6 h-6" />
        </div>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Capture Knowledge into LearnVault</h1>
        <p className="text-xs text-slate-500 dark:text-slate-400 max-w-md mx-auto">
          Save technical tutorials, videos, reels, and articles from YouTube, Instagram, LinkedIn,
          GitHub, or any website.
        </p>

        <button
          onClick={() => setIsQuickSaveOpen(true)}
          className="px-6 py-3 rounded-xl bg-gradient-to-r from-brand-600 to-brand-500 hover:from-brand-500 hover:to-brand-400 text-white font-medium text-sm shadow-lg shadow-brand-500/20 inline-flex items-center gap-2"
        >
          <Sparkles className="w-4 h-4" />
          <span>Open Quick Save Dialog</span>
        </button>
      </div>

      {/* Cross-device capture guides */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="p-5 rounded-xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 space-y-2">
          <div className="flex items-center gap-2 text-xs font-semibold text-slate-900 dark:text-white">
            <Smartphone className="w-4 h-4 text-brand-400" />
            <span>Mobile Capture & iOS Shortcuts</span>
          </div>
          <p className="text-[11px] text-slate-500 dark:text-slate-400">
            LearnVault supports Web Share Target on modern browsers. You can also configure an iOS
            Shortcut to post directly to your vault.
          </p>
          <Link
            to="/settings"
            className="text-[11px] text-brand-400 hover:underline inline-block font-medium"
          >
            View mobile capture setup →
          </Link>
        </div>

        <div className="p-5 rounded-xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 space-y-2">
          <div className="flex items-center gap-2 text-xs font-semibold text-slate-900 dark:text-white">
            <Globe className="w-4 h-4 text-violet-400" />
            <span>Browser Bookmarklet</span>
          </div>
          <p className="text-[11px] text-slate-500 dark:text-slate-400">
            Drag the 1-click bookmarklet to your browser bookmarks bar to save any page in 1 click
            without switching tabs.
          </p>
          <Link
            to="/settings"
            className="text-[11px] text-violet-400 hover:underline inline-block font-medium"
          >
            Get 1-click bookmarklet →
          </Link>
        </div>
      </div>
    </div>
  );
}
