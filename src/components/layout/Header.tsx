import React, { useState, useRef, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Search,
  Bell,
  Sun,
  Moon,
  BookmarkPlus,
  Timer,
  Play,
  Pause,
  CheckCircle,
  Menu,
  X,
  Clock,
  Sparkles,
  Cloud,
  CloudOff,
  RefreshCw,
} from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { useTheme } from '@/context/ThemeContext';
import { formatSeconds, getPlatformInfo } from '@/lib/utils';

export function Header({ onMenuClick }: { onMenuClick?: () => void }) {
  const navigate = useNavigate();
  const { actualTheme, toggleTheme } = useTheme();
  const {
    setIsQuickSaveOpen,
    activeTimer,
    pauseTimer,
    resumeTimer,
    stopTimer,
    reminders,
    resources,
    globalSearch,
    setGlobalSearch,
    syncStatus,
    authUser,
    syncNow,
  } = useApp();

  const [isSearchFocused, setIsSearchFocused] = useState(false);
  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);
  const searchRef = useRef<HTMLDivElement>(null);
  const notifRef = useRef<HTMLDivElement>(null);

  // Filter resources matching global search
  const searchResults = globalSearch.trim()
    ? resources
        .filter((r) => {
          const q = globalSearch.toLowerCase();
          return (
            r.title.toLowerCase().includes(q) ||
            r.description?.toLowerCase().includes(q) ||
            r.why_saved?.toLowerCase().includes(q) ||
            r.url.toLowerCase().includes(q) ||
            r.category?.name.toLowerCase().includes(q) ||
            r.tags?.some((t) => t.toLowerCase().includes(q))
          );
        })
        .slice(0, 6)
    : [];

  const unreadReminders = reminders.filter((r) => !r.is_sent);

  // Click outside listener for search & notifications dropdowns
  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (searchRef.current && !searchRef.current.contains(e.target as Node)) {
        setIsSearchFocused(false);
      }
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) {
        setIsNotificationsOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <header className="h-16 px-4 md:px-6 border-b border-slate-200 dark:border-slate-800/80 bg-white/80 dark:bg-charcoal-950/60 backdrop-blur-md flex items-center justify-between gap-4 sticky top-0 z-30">
      {/* Left: Mobile Menu & Global Search */}
      <div className="flex items-center gap-3 flex-1 max-w-xl">
        <button
          onClick={onMenuClick}
          className="p-2 rounded-lg text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800/60 md:hidden"
        >
          <Menu className="w-5 h-5" />
        </button>

        {/* Global Search Bar */}
        <div ref={searchRef} className="relative flex-1">
          <div className="relative flex items-center">
            <Search className="w-4 h-4 absolute left-3 text-slate-400 pointer-events-none" />
            <input
              type="text"
              value={globalSearch}
              onChange={(e) => setGlobalSearch(e.target.value)}
              onFocus={() => setIsSearchFocused(true)}
              placeholder="Search resources, notes, tags... (⌘K for commands)"
              className="w-full pl-9 pr-8 py-2 rounded-xl bg-slate-100/90 dark:bg-charcoal-900/80 border border-slate-200 dark:border-slate-700/60 text-sm text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:border-brand-500 focus:ring-1 focus:ring-brand-500 transition-all"
            />
            {globalSearch && (
              <button
                onClick={() => setGlobalSearch('')}
                className="absolute right-2.5 text-slate-400 hover:text-slate-900 dark:hover:text-white"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {/* Instant Search Results Dropdown */}
          {isSearchFocused && globalSearch.trim().length > 0 && (
            <div className="absolute left-0 right-0 mt-2 bg-white dark:bg-charcoal-900 border border-slate-200 dark:border-slate-700/80 rounded-xl shadow-2xl p-2 z-50 max-h-80 overflow-y-auto">
              <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 px-3 py-1 uppercase tracking-wider">
                Matching Resources ({searchResults.length})
              </div>
              {searchResults.length === 0 ? (
                <div className="px-3 py-4 text-center text-xs text-slate-500 dark:text-slate-400">
                  No resources found matching &quot;{globalSearch}&quot;
                </div>
              ) : (
                searchResults.map((res) => {
                  const plat = getPlatformInfo(res.platform);
                  return (
                    <div
                      key={res.id}
                      onClick={() => {
                        setIsSearchFocused(false);
                        setGlobalSearch('');
                        navigate(`/library?id=${res.id}`);
                      }}
                      className="flex items-center gap-3 p-2.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800/80 cursor-pointer transition-colors"
                    >
                      <span className={`text-[10px] px-1.5 py-0.5 rounded border ${plat.badge}`}>
                        {plat.label}
                      </span>
                      <div className="flex-1 min-w-0">
                        <p className="text-xs font-medium text-slate-900 dark:text-white truncate">
                          {res.title}
                        </p>
                        <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                          {res.category?.name || 'Uncategorized'} • {res.url}
                        </p>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          )}
        </div>
      </div>

      {/* Right Controls */}
      <div className="flex items-center gap-2 md:gap-3">
        {/* Cloud Sync Pill */}
        <button
          onClick={() => (authUser ? void syncNow() : navigate('/settings'))}
          title={
            syncStatus === 'synced'
              ? 'Synced with Firebase Firestore (Click to refresh)'
              : syncStatus === 'syncing'
              ? 'Syncing with Firestore...'
              : 'Local offline mode (Click to configure Cloud Sync)'
          }
          className="hidden lg:flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-100/80 dark:bg-slate-900/70 text-[11px] font-medium text-slate-600 dark:text-slate-300 hover:border-brand-500/40 transition-colors"
        >
          {syncStatus === 'synced' ? (
            <>
              <Cloud className="w-3.5 h-3.5 text-emerald-500" />
              <span>Firestore</span>
            </>
          ) : syncStatus === 'syncing' ? (
            <>
              <RefreshCw className="w-3.5 h-3.5 text-brand-500 animate-spin" />
              <span>Syncing</span>
            </>
          ) : (
            <>
              <CloudOff className="w-3.5 h-3.5 text-slate-400" />
              <span>Local</span>
            </>
          )}
        </button>

        {/* Active Timer Quick Bar */}
        {activeTimer.secondsElapsed > 0 && (
          <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-xl bg-brand-50 dark:bg-brand-950/60 border border-brand-200 dark:border-brand-500/40 text-brand-700 dark:text-brand-300">
            <Clock className="w-4 h-4 text-brand-600 dark:text-brand-400" />
            <span className="text-xs font-mono font-semibold">
              {formatSeconds(activeTimer.secondsElapsed)}
            </span>
            {activeTimer.isRunning ? (
              <button
                onClick={pauseTimer}
                title="Pause Session"
                className="p-1 hover:text-brand-900 dark:hover:text-white rounded"
              >
                <Pause className="w-3.5 h-3.5" />
              </button>
            ) : (
              <button
                onClick={resumeTimer}
                title="Resume Session"
                className="p-1 hover:text-brand-900 dark:hover:text-white rounded"
              >
                <Play className="w-3.5 h-3.5" />
              </button>
            )}
            <button
              onClick={() => stopTimer()}
              title="Finish & Log Session"
              className="p-1 hover:text-emerald-600 dark:hover:text-emerald-400 rounded"
            >
              <CheckCircle className="w-3.5 h-3.5" />
            </button>
          </div>
        )}

        {/* Quick Save Modal Trigger */}
        <button
          onClick={() => setIsQuickSaveOpen(true)}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-brand-600 hover:bg-brand-500 text-white text-xs font-medium shadow-sm transition-all"
        >
          <BookmarkPlus className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">Quick Save</span>
        </button>

        {/* Reminders Bell with Dropdown */}
        <div ref={notifRef} className="relative">
          <button
            onClick={() => setIsNotificationsOpen(!isNotificationsOpen)}
            className="p-2 rounded-lg text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800/60 relative"
          >
            <Bell className="w-4 h-4" />
            {unreadReminders.length > 0 && (
              <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-rose-500 ring-2 ring-white dark:ring-slate-900" />
            )}
          </button>

          {isNotificationsOpen && (
            <div className="absolute right-0 mt-2 w-72 bg-white dark:bg-charcoal-900 border border-slate-200 dark:border-slate-700/80 rounded-xl shadow-2xl p-3 z-50">
              <div className="flex items-center justify-between pb-2 border-b border-slate-200 dark:border-slate-800 text-xs font-semibold text-slate-700 dark:text-slate-300">
                <span>Learning Reminders</span>
                <span className="text-[10px] px-1.5 py-0.5 rounded bg-brand-500/15 text-brand-600 dark:text-brand-300">
                  {unreadReminders.length} pending
                </span>
              </div>
              <div className="py-2 space-y-2 max-h-60 overflow-y-auto">
                {reminders.length === 0 ? (
                  <p className="text-xs text-slate-500 dark:text-slate-400 text-center py-4">No upcoming reminders</p>
                ) : (
                  reminders.slice(0, 5).map((rem) => (
                    <div
                      key={rem.id}
                      className="p-2 rounded-lg bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-700/40 text-xs"
                    >
                      <p className="font-medium text-slate-900 dark:text-white">{rem.title}</p>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                        {new Date(rem.scheduled_time).toLocaleTimeString([], {
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </p>
                    </div>
                  ))
                )}
              </div>
              <Link
                to="/planner"
                onClick={() => setIsNotificationsOpen(false)}
                className="block text-center pt-2 text-[11px] text-brand-600 dark:text-brand-400 hover:underline"
              >
                Open Learning Planner →
              </Link>
            </div>
          )}
        </div>

        {/* Theme Switcher */}
        <button
          onClick={toggleTheme}
          className="p-2 rounded-lg text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800/60 transition-colors"
          title={`Switch to ${actualTheme === 'dark' ? 'Light' : 'Dark'} mode`}
        >
          {actualTheme === 'dark' ? (
            <Sun className="w-4 h-4 text-amber-400" />
          ) : (
            <Moon className="w-4 h-4 text-slate-700" />
          )}
        </button>
      </div>
    </header>
  );
}
