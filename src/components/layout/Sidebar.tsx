import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  LayoutDashboard,
  BookmarkPlus,
  BookOpen,
  FolderKanban,
  CalendarDays,
  StickyNote,
  RotateCcw,
  BarChart3,
  Network,
  Settings,
  Flame,
  Clock,
  Sparkles,
  ExternalLink,
  ChevronRight,
} from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { cn, formatSeconds } from '@/lib/utils';

export function Sidebar({ onClose }: { onClose?: () => void }) {
  const location = useLocation();
  const pathname = location.pathname;
  const { stats, profile, setIsQuickSaveOpen, activeTimer, authUser } = useApp();

  const navItems = [
    { label: 'Dashboard', href: '/', icon: LayoutDashboard },
    {
      label: 'Quick Save',
      href: '/quick-save',
      icon: BookmarkPlus,
      action: () => setIsQuickSaveOpen(true),
      badge: 'Capture',
    },
    {
      label: 'Learning Library',
      href: '/library',
      icon: BookOpen,
      count: stats.totalSaved,
    },
    { label: 'Collections', href: '/collections', icon: FolderKanban },
    {
      label: 'Learning Planner',
      href: '/planner',
      icon: CalendarDays,
      count: stats.todayScheduledCount > 0 ? stats.todayScheduledCount : undefined,
    },
    { label: 'My Notes', href: '/notes', icon: StickyNote },
    { label: 'Review & Revision', href: '/review', icon: RotateCcw },
    { label: 'Knowledge Graph', href: '/graph', icon: Network },
    { label: 'Progress & Analytics', href: '/analytics', icon: BarChart3 },
    { label: 'Settings', href: '/settings', icon: Settings },
  ];

  return (
    <aside className="w-64 h-full flex flex-col bg-white dark:bg-charcoal-950/95 border-r border-slate-200 dark:border-slate-800/80 backdrop-blur-md select-none">
      {/* Brand Header */}
      <div className="h-16 flex items-center justify-between px-5 border-b border-slate-200 dark:border-slate-800/80">
        <Link
          to="/"
          onClick={onClose}
          className="flex items-center gap-2.5 group"
        >
          <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-brand-600 to-violet-500 flex items-center justify-center text-white shadow-lg shadow-brand-500/20 group-hover:scale-105 transition-transform duration-200">
            <Sparkles className="w-5 h-5" />
          </div>
          <div>
            <div className="font-bold text-base tracking-tight text-slate-900 dark:text-white flex items-center gap-1.5">
              LearnVault
              <span className="text-[10px] uppercase font-semibold px-1.5 py-0.5 rounded-full bg-brand-500/15 text-brand-600 dark:text-brand-300 border border-brand-500/30">
                Hub
              </span>
            </div>
            <p className="text-[11px] text-slate-500 dark:text-slate-400">Personal Knowledge Engine</p>
          </div>
        </Link>
      </div>

      {/* Prominent Quick Save Action */}
      <div className="p-4 pb-2">
        <button
          onClick={() => {
            setIsQuickSaveOpen(true);
            onClose?.();
          }}
          className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-brand-600 to-brand-500 hover:from-brand-500 hover:to-brand-400 text-white font-medium text-sm shadow-md shadow-brand-500/25 active:scale-[0.98] transition-all"
        >
          <BookmarkPlus className="w-4 h-4" />
          <span>Quick Save Link</span>
        </button>
      </div>

      {/* Navigation List */}
      <div className="flex-1 overflow-y-auto px-3 py-2 space-y-1">
        <div className="text-[11px] font-semibold tracking-wider uppercase text-slate-400 dark:text-slate-500 px-3 py-1.5">
          Navigation
        </div>
        {navItems.map((item) => {
          const isActive = pathname === item.href;
          const Icon = item.icon;

          if (item.action) {
            return (
              <button
                key={item.label}
                onClick={() => {
                  item.action?.();
                  onClose?.();
                }}
                className={cn(
                  'w-full flex items-center justify-between px-3 py-2 rounded-lg text-sm font-medium transition-colors text-left',
                  isActive
                    ? 'bg-brand-600/10 dark:bg-brand-600/15 text-brand-600 dark:text-brand-300 font-semibold'
                    : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/60 hover:text-slate-900 dark:hover:text-white'
                )}
              >
                <div className="flex items-center gap-3">
                  <Icon className="w-4 h-4 text-brand-500 dark:text-brand-400" />
                  <span>{item.label}</span>
                </div>
                {item.badge && (
                  <span className="text-[10px] font-medium px-2 py-0.5 rounded-full bg-brand-500/15 text-brand-600 dark:text-brand-300">
                    {item.badge}
                  </span>
                )}
              </button>
            );
          }

          return (
            <Link
              key={item.href}
              to={item.href}
              onClick={onClose}
              className={cn(
                'flex items-center justify-between px-3 py-2 rounded-lg text-sm font-medium transition-colors',
                isActive
                  ? 'bg-brand-600/10 dark:bg-brand-600/15 text-brand-600 dark:text-brand-300 font-semibold border-l-2 border-brand-500'
                  : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/60 hover:text-slate-900 dark:hover:text-white'
              )}
            >
              <div className="flex items-center gap-3">
                <Icon
                  className={cn(
                    'w-4 h-4',
                    isActive ? 'text-brand-600 dark:text-brand-400' : 'text-slate-400'
                  )}
                />
                <span>{item.label}</span>
              </div>
              {item.count !== undefined && item.count > 0 && (
                <span className="text-xs px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 border border-slate-200 dark:border-slate-700/60">
                  {item.count}
                </span>
              )}
            </Link>
          );
        })}
      </div>

      {/* Active Timer Pill if running */}
      {activeTimer.secondsElapsed > 0 && (
        <div className="mx-3 mb-3 p-3 rounded-xl bg-brand-50 dark:bg-brand-950/40 border border-brand-200 dark:border-brand-500/30 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-emerald-500 dark:bg-emerald-400 animate-pulse" />
            <div className="text-xs">
              <p className="font-medium text-slate-900 dark:text-white truncate max-w-[110px]">
                {activeTimer.resourceTitle || 'Focus Session'}
              </p>
              <p className="text-[11px] text-brand-600 dark:text-brand-300 font-mono">
                {formatSeconds(activeTimer.secondsElapsed)}
              </p>
            </div>
          </div>
          <Link
            to="/planner"
            className="text-xs text-brand-600 dark:text-brand-400 hover:underline flex items-center gap-0.5"
          >
            <span>Timer</span>
            <ChevronRight className="w-3 h-3" />
          </Link>
        </div>
      )}

      {/* User & Streak Footer */}
      <div className="p-3 border-t border-slate-200 dark:border-slate-800/80 bg-slate-50/80 dark:bg-slate-950/40">
        <div className="flex items-center justify-between px-2 py-1.5 rounded-lg bg-white dark:bg-slate-800/40 border border-slate-200 dark:border-slate-700/40 shadow-sm dark:shadow-none">
          <div className="flex items-center gap-2">
            {authUser?.photoURL ? (
              <img
                src={authUser.photoURL}
                alt={profile.full_name || 'User'}
                className="w-8 h-8 rounded-full object-cover shadow"
              />
            ) : (
              <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-brand-500 to-violet-500 flex items-center justify-center text-xs font-bold text-white shadow">
                {profile.full_name?.charAt(0) || 'U'}
              </div>
            )}
            <div className="text-left">
              <p className="text-xs font-medium text-slate-900 dark:text-white truncate max-w-[90px]">
                {authUser?.displayName || profile.full_name || 'My Vault'}
              </p>
              <p className="text-[10px] text-slate-500 dark:text-slate-400">
                {authUser && !authUser.isAnonymous ? 'Google Synced' : `Target: ${profile.daily_target_minutes}m`}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1 px-2 py-1 rounded-md bg-amber-500/10 border border-amber-500/20 text-amber-600 dark:text-amber-400 text-xs font-semibold">
            <Flame className="w-3.5 h-3.5 fill-amber-500" />
            <span>{stats.currentStreakDays}d</span>
          </div>
        </div>
      </div>
    </aside>
  );
}
