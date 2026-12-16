'use client';

import React from 'react';
import {
  BarChart3,
  TrendingUp,
  Clock,
  CheckCircle2,
  Bookmark,
  Flame,
  PieChart,
  Calendar,
  Layers,
  Sparkles,
} from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { formatMinutes, getPlatformInfo } from '@/lib/utils';

export default function AnalyticsPage() {
  const { stats, resources, sessions, categories } = useApp();

  // Platform Distribution
  const platformCounts: Record<string, number> = {};
  resources.forEach((r) => {
    platformCounts[r.platform] = (platformCounts[r.platform] || 0) + 1;
  });

  const platformData = Object.entries(platformCounts).map(([platform, count]) => {
    const info = getPlatformInfo(platform as any);
    const percentage = stats.totalSaved > 0 ? Math.round((count / stats.totalSaved) * 100) : 0;
    return {
      platform,
      label: info.label,
      count,
      percentage,
      color: info.color,
    };
  });

  // Category Distribution
  const categoryCounts: Record<string, number> = {};
  resources.forEach((r) => {
    const catName = r.category?.name || 'Uncategorized';
    categoryCounts[catName] = (categoryCounts[catName] || 0) + 1;
  });

  const categoryData = Object.entries(categoryCounts).map(([category, count]) => {
    const percentage = stats.totalSaved > 0 ? Math.round((count / stats.totalSaved) * 100) : 0;
    return {
      category,
      count,
      percentage,
    };
  });

  // Recent 7 Days Study Time Activity
  const last7Days = Array.from({ length: 7 }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - (6 - i));
    const dateStr = d.toISOString().split('T')[0];
    const dayName = d.toLocaleDateString([], { weekday: 'short' });

    // Sum actual duration seconds for this date
    const daySessions = sessions.filter((s) => s.start_time.split('T')[0] === dateStr);
    const minutes = Math.round(
      daySessions.reduce((acc, s) => acc + s.duration_seconds, 0) / 60
    );

    return {
      date: dateStr,
      day: dayName,
      minutes,
    };
  });

  const maxMinutesInDay = Math.max(60, ...last7Days.map((d) => d.minutes));

  return (
    <div className="max-w-7xl mx-auto space-y-6 animate-fade-in pb-12">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white flex items-center gap-2">
          <BarChart3 className="w-6 h-6 text-brand-400" />
          <span>Progress & Learning Analytics</span>
        </h1>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
          Detailed metrics derived from your actual database records and focus sessions
        </p>
      </div>

      {/* Metrics Row */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="p-5 rounded-2xl bg-white dark:bg-charcoal-900/80 shadow-sm dark:shadow-none border border-slate-200 dark:border-slate-800">
          <div className="flex items-center justify-between text-slate-500 dark:text-slate-400 mb-2">
            <span className="text-xs font-medium">Recorded Study Time</span>
            <Clock className="w-4 h-4 text-brand-400" />
          </div>
          <div className="text-2xl font-bold text-slate-900 dark:text-white">
            {formatMinutes(stats.totalLearningTimeMinutes)}
          </div>
          <p className="text-[11px] text-slate-500 mt-1">From active learning sessions</p>
        </div>

        <div className="p-5 rounded-2xl bg-white dark:bg-charcoal-900/80 shadow-sm dark:shadow-none border border-slate-200 dark:border-slate-800">
          <div className="flex items-center justify-between text-slate-500 dark:text-slate-400 mb-2">
            <span className="text-xs font-medium">Completion Ratio</span>
            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="text-2xl font-bold text-emerald-400">
            {stats.totalSaved > 0
              ? Math.round((stats.completed / stats.totalSaved) * 100)
              : 0}
            %
          </div>
          <p className="text-[11px] text-slate-500 mt-1">
            {stats.completed} completed of {stats.totalSaved} saved
          </p>
        </div>

        <div className="p-5 rounded-2xl bg-white dark:bg-charcoal-900/80 shadow-sm dark:shadow-none border border-slate-200 dark:border-slate-800">
          <div className="flex items-center justify-between text-slate-500 dark:text-slate-400 mb-2">
            <span className="text-xs font-medium">Current Streak</span>
            <Flame className="w-4 h-4 text-amber-500 fill-amber-500" />
          </div>
          <div className="text-2xl font-bold text-amber-400">{stats.currentStreakDays} days</div>
          <p className="text-[11px] text-slate-500 mt-1">Consistent deliberate study</p>
        </div>

        <div className="p-5 rounded-2xl bg-white dark:bg-charcoal-900/80 shadow-sm dark:shadow-none border border-slate-200 dark:border-slate-800">
          <div className="flex items-center justify-between text-slate-500 dark:text-slate-400 mb-2">
            <span className="text-xs font-medium">Active Resources</span>
            <Bookmark className="w-4 h-4 text-violet-400" />
          </div>
          <div className="text-2xl font-bold text-violet-300">
            {stats.inProgress + stats.pending}
          </div>
          <p className="text-[11px] text-slate-500 mt-1">
            {stats.inProgress} in progress • {stats.pending} pending
          </p>
        </div>
      </div>

      {/* 7-Day Activity Chart */}
      <div className="p-6 rounded-2xl bg-white dark:bg-charcoal-900/80 shadow-sm dark:shadow-none border border-slate-200 dark:border-slate-800 space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-sm font-semibold text-slate-900 dark:text-white">Weekly Focus Time (Minutes)</h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">Recorded actual learning duration per day</p>
          </div>
          <span className="text-xs text-brand-300 font-medium">
            Goal: {stats.dailyGoalMinutes}m / day
          </span>
        </div>

        {/* Visual Bar Chart */}
        <div className="pt-6 pb-2">
          <div className="h-44 flex items-end justify-between gap-2 md:gap-6 px-2">
            {last7Days.map((d) => {
              const heightPercent = Math.min(100, Math.round((d.minutes / maxMinutesInDay) * 100));
              const isGoalMet = d.minutes >= stats.dailyGoalMinutes;

              return (
                <div key={d.date} className="flex-1 flex flex-col items-center gap-2 h-full justify-end">
                  <span className="text-[10px] text-slate-500 dark:text-slate-400 font-mono">
                    {d.minutes > 0 ? `${d.minutes}m` : '-'}
                  </span>
                  <div className="w-full max-w-[48px] h-32 bg-slate-100 dark:bg-slate-800/60 rounded-xl relative overflow-hidden flex items-end">
                    <div
                      className={`w-full rounded-xl transition-all duration-500 ${
                        isGoalMet
                          ? 'bg-gradient-to-t from-emerald-600 to-teal-400'
                          : 'bg-gradient-to-t from-brand-600 to-violet-400'
                      }`}
                      style={{ height: `${Math.max(4, heightPercent)}%` }}
                    />
                  </div>
                  <span className="text-xs text-slate-500 dark:text-slate-400 font-medium">{d.day}</span>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Platform & Category Distribution Grids */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Platform Distribution */}
        <div className="p-6 rounded-2xl bg-white dark:bg-charcoal-900/80 shadow-sm dark:shadow-none border border-slate-200 dark:border-slate-800 space-y-4">
          <div className="flex items-center gap-2">
            <PieChart className="w-4 h-4 text-brand-400" />
            <h3 className="text-sm font-semibold text-slate-900 dark:text-white">Platform Content Distribution</h3>
          </div>

          <div className="space-y-3 pt-2">
            {platformData.map((p) => (
              <div key={p.platform} className="space-y-1">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-slate-900 dark:text-white font-medium">{p.label}</span>
                  <span className="text-slate-500 dark:text-slate-400">
                    {p.count} items ({p.percentage}%)
                  </span>
                </div>
                <div className="w-full h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all duration-300"
                    style={{
                      width: `${p.percentage}%`,
                      backgroundColor: p.color || '#6366F1',
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Category Distribution */}
        <div className="p-6 rounded-2xl bg-white dark:bg-charcoal-900/80 shadow-sm dark:shadow-none border border-slate-200 dark:border-slate-800 space-y-4">
          <div className="flex items-center gap-2">
            <Layers className="w-4 h-4 text-violet-400" />
            <h3 className="text-sm font-semibold text-slate-900 dark:text-white">Top Technical Categories</h3>
          </div>

          <div className="space-y-3 pt-2">
            {categoryData.slice(0, 6).map((c) => (
              <div key={c.category} className="space-y-1">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-slate-900 dark:text-white font-medium">{c.category}</span>
                  <span className="text-slate-500 dark:text-slate-400">
                    {c.count} items ({c.percentage}%)
                  </span>
                </div>
                <div className="w-full h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-violet-500 to-brand-500 transition-all duration-300"
                    style={{ width: `${c.percentage}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
