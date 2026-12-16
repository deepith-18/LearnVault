import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Bookmark,
  CheckCircle2,
  Clock,
  Flame,
  TrendingUp,
  Play,
  Calendar,
  AlertCircle,
  ExternalLink,
  ChevronRight,
  BookOpen,
  Sparkles,
  RotateCcw,
  Plus,
  ArrowUpRight,
  Lightbulb,
  Check,
} from 'lucide-react';
import { useApp } from '@/context/AppContext';
import {
  formatMinutes,
  getPlatformInfo,
  getPriorityBadge,
  getStatusBadge,
} from '@/lib/utils';
import { TimerModal } from '@/components/timer/TimerModal';

export default function DashboardPage() {
  const {
    stats,
    resources,
    tasks,
    reminders,
    revisions,
    notes,
    toggleTask,
    setIsQuickSaveOpen,
    startTimer,
  } = useApp();

  const [isTimerOpen, setIsTimerOpen] = useState(false);

  const todayStr = new Date().toISOString().split('T')[0];

  // Continue Learning (In Progress)
  const inProgressResources = resources
    .filter((r) => r.status === 'in_progress' && !r.is_archived)
    .slice(0, 4);

  // Recently Saved
  const recentlySaved = [...resources]
    .filter((r) => !r.is_archived)
    .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
    .slice(0, 5);

  // Today's Scheduled Tasks
  const todayTasks = tasks.filter((t) => t.scheduled_date === todayStr);

  // Upcoming Reminders
  const upcomingReminders = reminders
    .filter((r) => !r.is_sent)
    .sort((a, b) => new Date(a.scheduled_time).getTime() - new Date(b.scheduled_time).getTime())
    .slice(0, 4);

  // Smart Suggestions
  // 1. Overdue resources (scheduled before today and not completed)
  const overdueResources = resources.filter(
    (r) =>
      r.scheduled_date &&
      r.scheduled_date < todayStr &&
      r.status !== 'completed' &&
      !r.is_archived
  );

  // 2. High priority not yet started
  const highPriorityNotStarted = resources.filter(
    (r) =>
      (r.priority === 'urgent' || r.priority === 'high') &&
      r.status === 'to_watch' &&
      !r.is_archived
  );

  // 3. Saved long ago (> 7 days) and never opened
  const sevenDaysAgo = new Date(Date.now() - 7 * 86400000).toISOString();
  const backlogResources = resources.filter(
    (r) =>
      r.created_at < sevenDaysAgo &&
      r.status === 'to_watch' &&
      r.actual_duration_minutes === 0
  );

  // 4. Notes that should be reviewed (next_revision_date <= today)
  const revisionsDue = revisions.filter(
    (rev) => rev.next_revision_date <= todayStr
  );

  return (
    <div className="max-w-7xl mx-auto space-y-8 animate-fade-in pb-12">
      {/* Welcome Banner */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-slate-900 via-charcoal-900 to-slate-900 border border-slate-200 dark:border-slate-800 p-6 md:p-8">
        <div className="absolute right-0 top-0 bottom-0 w-1/3 bg-gradient-to-l from-brand-600/10 to-transparent pointer-events-none" />
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-brand-400 text-xs font-semibold uppercase tracking-wider mb-2">
              <Sparkles className="w-4 h-4" />
              <span>Personal Knowledge Command Center</span>
            </div>
            <h1 className="text-2xl md:text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
              Welcome back to LearnVault
            </h1>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-1 max-w-xl">
              Turn passive social media saves into active mastery. Today&apos;s target is{' '}
              <span className="text-brand-300 font-semibold">{stats.dailyGoalMinutes} minutes</span>{' '}
              of focused technical study.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={() => setIsTimerOpen(true)}
              className="px-4 py-2.5 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-700 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white text-xs font-medium flex items-center gap-2 shadow transition-all"
            >
              <Play className="w-3.5 h-3.5 fill-white text-slate-900 dark:text-white" />
              <span>Start Timer</span>
            </button>
            <button
              onClick={() => setIsQuickSaveOpen(true)}
              className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-brand-600 to-brand-500 hover:from-brand-500 hover:to-brand-400 text-white text-xs font-medium flex items-center gap-2 shadow-lg shadow-brand-500/25 transition-all"
            >
              <Plus className="w-4 h-4" />
              <span>Quick Save</span>
            </button>
          </div>
        </div>
      </div>

      {/* 1. Overview Statistics Cards */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3 md:gap-4">
        {/* Total Saved */}
        <div className="p-4 rounded-xl bg-white dark:bg-charcoal-900/80 shadow-sm dark:shadow-none border border-slate-200 dark:border-slate-800/80">
          <div className="flex items-center justify-between text-slate-500 dark:text-slate-400 mb-2">
            <span className="text-xs font-medium">Total Saved</span>
            <Bookmark className="w-4 h-4 text-brand-400" />
          </div>
          <div className="text-2xl font-bold text-slate-900 dark:text-white">{stats.totalSaved}</div>
          <p className="text-[11px] text-slate-500 mt-0.5">Resources in vault</p>
        </div>

        {/* Completed */}
        <div className="p-4 rounded-xl bg-white dark:bg-charcoal-900/80 shadow-sm dark:shadow-none border border-slate-200 dark:border-slate-800/80">
          <div className="flex items-center justify-between text-slate-500 dark:text-slate-400 mb-2">
            <span className="text-xs font-medium">Completed</span>
            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="text-2xl font-bold text-emerald-400">{stats.completed}</div>
          <p className="text-[11px] text-slate-500 mt-0.5">Finished learning</p>
        </div>

        {/* Pending */}
        <div className="p-4 rounded-xl bg-white dark:bg-charcoal-900/80 shadow-sm dark:shadow-none border border-slate-200 dark:border-slate-800/80">
          <div className="flex items-center justify-between text-slate-500 dark:text-slate-400 mb-2">
            <span className="text-xs font-medium">Pending</span>
            <Clock className="w-4 h-4 text-amber-400" />
          </div>
          <div className="text-2xl font-bold text-amber-400">{stats.pending}</div>
          <p className="text-[11px] text-slate-500 mt-0.5">To watch / on hold</p>
        </div>

        {/* Total Learning Time */}
        <div className="p-4 rounded-xl bg-white dark:bg-charcoal-900/80 shadow-sm dark:shadow-none border border-slate-200 dark:border-slate-800/80">
          <div className="flex items-center justify-between text-slate-500 dark:text-slate-400 mb-2">
            <span className="text-xs font-medium">Study Time</span>
            <Clock className="w-4 h-4 text-indigo-400" />
          </div>
          <div className="text-2xl font-bold text-indigo-300">
            {formatMinutes(stats.totalLearningTimeMinutes)}
          </div>
          <p className="text-[11px] text-slate-500 mt-0.5">Actual focus recorded</p>
        </div>

        {/* Current Streak */}
        <div className="p-4 rounded-xl bg-white dark:bg-charcoal-900/80 shadow-sm dark:shadow-none border border-slate-200 dark:border-slate-800/80">
          <div className="flex items-center justify-between text-slate-500 dark:text-slate-400 mb-2">
            <span className="text-xs font-medium">Learning Streak</span>
            <Flame className="w-4 h-4 text-amber-500 fill-amber-500" />
          </div>
          <div className="text-2xl font-bold text-amber-400">{stats.currentStreakDays} days</div>
          <p className="text-[11px] text-slate-500 mt-0.5">Consecutive active days</p>
        </div>

        {/* Weekly Completion */}
        <div className="p-4 rounded-xl bg-white dark:bg-charcoal-900/80 shadow-sm dark:shadow-none border border-slate-200 dark:border-slate-800/80">
          <div className="flex items-center justify-between text-slate-500 dark:text-slate-400 mb-2">
            <span className="text-xs font-medium">Weekly Rate</span>
            <TrendingUp className="w-4 h-4 text-violet-400" />
          </div>
          <div className="text-2xl font-bold text-violet-300">
            {stats.weeklyCompletionPercentage}%
          </div>
          <p className="text-[11px] text-slate-500 mt-0.5">Completion ratio</p>
        </div>
      </div>

      {/* Main Grid: Today's Learning + Continue Learning */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left (2 cols): Today's Learning & Continue Learning */}
        <div className="lg:col-span-2 space-y-6">
          {/* Today's Learning Plan */}
          <div className="p-6 rounded-2xl bg-white dark:bg-charcoal-900/80 shadow-sm dark:shadow-none border border-slate-200 dark:border-slate-800/80">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2.5">
                <div className="p-2 rounded-xl bg-brand-500/20 text-brand-400">
                  <Calendar className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-sm font-semibold text-slate-900 dark:text-white">Today&apos;s Learning Tasks</h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {stats.todayCompletedCount} of {todayTasks.length} tasks completed •{' '}
                    {stats.todayRemainingMinutes}m remaining
                  </p>
                </div>
              </div>
              <Link
                to="/planner"
                className="text-xs text-brand-400 hover:underline flex items-center gap-1 font-medium"
              >
                <span>Planner</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            {/* Task list */}
            {todayTasks.length === 0 ? (
              <div className="text-center py-8 border border-dashed border-slate-200 dark:border-slate-800 rounded-xl">
                <p className="text-xs text-slate-500 dark:text-slate-400">No scheduled tasks for today.</p>
                <Link
                  to="/planner"
                  className="inline-flex items-center gap-1.5 mt-2 text-xs text-brand-400 hover:underline font-medium"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Schedule learning in Planner</span>
                </Link>
              </div>
            ) : (
              <div className="space-y-2.5">
                {todayTasks.map((t) => (
                  <div
                    key={t.id}
                    className={`flex items-center justify-between p-3.5 rounded-xl border transition-all ${
                      t.is_completed
                        ? 'bg-slate-50 dark:bg-slate-950/40 border-slate-800/60 opacity-60'
                        : 'bg-slate-100/70 dark:bg-slate-800/40 border-slate-200 dark:border-slate-700/60 hover:border-slate-600'
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <button
                        onClick={() => toggleTask(t.id)}
                        className={`w-5 h-5 rounded-md flex items-center justify-center border transition-colors ${
                          t.is_completed
                            ? 'bg-emerald-500 border-emerald-500 text-white'
                            : 'border-slate-600 hover:border-brand-500'
                        }`}
                      >
                        {t.is_completed && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                      </button>
                      <div className="min-w-0">
                        <p
                          className={`text-xs font-medium text-slate-900 dark:text-white truncate ${
                            t.is_completed ? 'line-through text-slate-500 dark:text-slate-400' : ''
                          }`}
                        >
                          {t.title}
                        </p>
                        <p className="text-[11px] text-slate-500">
                          Est. {t.duration_minutes} min
                        </p>
                      </div>
                    </div>

                    {!t.is_completed && (
                      <button
                        onClick={() => startTimer(t.resource_id, t.title)}
                        className="px-2.5 py-1 rounded-lg bg-brand-500/20 hover:bg-brand-500/30 text-brand-300 text-xs font-medium flex items-center gap-1 transition-colors"
                      >
                        <Play className="w-3 h-3 fill-brand-300" />
                        <span>Start</span>
                      </button>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Continue Learning (In Progress) */}
          <div className="p-6 rounded-2xl bg-white dark:bg-charcoal-900/80 shadow-sm dark:shadow-none border border-slate-200 dark:border-slate-800/80">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2.5">
                <div className="p-2 rounded-xl bg-violet-500/20 text-violet-400">
                  <BookOpen className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-sm font-semibold text-slate-900 dark:text-white">Continue Learning</h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400">Pick up where you left off</p>
                </div>
              </div>
              <Link
                to="/library?status=in_progress"
                className="text-xs text-brand-400 hover:underline flex items-center gap-1 font-medium"
              >
                <span>View All ({inProgressResources.length})</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            {inProgressResources.length === 0 ? (
              <div className="text-center py-8 border border-dashed border-slate-200 dark:border-slate-800 rounded-xl">
                <p className="text-xs text-slate-500 dark:text-slate-400">No resources currently in progress.</p>
                <Link
                  to="/library"
                  className="inline-block mt-2 text-xs text-brand-400 hover:underline"
                >
                  Browse your Library to start one →
                </Link>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {inProgressResources.map((res) => {
                  const plat = getPlatformInfo(res.platform);
                  const priorityBadge = getPriorityBadge(res.priority);
                  return (
                    <div
                      key={res.id}
                      className="p-4 rounded-xl bg-slate-100/70 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-700/60 hover:border-brand-500/40 transition-all flex flex-col justify-between"
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2 mb-2">
                          <span className={`text-[10px] px-1.5 py-0.5 rounded border ${plat.badge}`}>
                            {plat.label}
                          </span>
                          <span className={`text-[10px] px-1.5 py-0.5 rounded border ${priorityBadge.class}`}>
                            {priorityBadge.label}
                          </span>
                        </div>
                        <h4 className="text-xs font-semibold text-slate-900 dark:text-white line-clamp-2 mb-1">
                          {res.title}
                        </h4>
                        <p className="text-[11px] text-slate-500 dark:text-slate-400 line-clamp-2">
                          {res.description || res.why_saved}
                        </p>
                      </div>

                      <div className="mt-4 pt-3 border-t border-slate-200 dark:border-slate-700/40 flex items-center justify-between">
                        <span className="text-[11px] text-slate-500 dark:text-slate-400">
                          {res.actual_duration_minutes}m studied
                        </span>
                        <div className="flex items-center gap-2">
                          <a
                            href={res.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="p-1 text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:text-white"
                            title="Open link"
                          >
                            <ExternalLink className="w-3.5 h-3.5" />
                          </a>
                          <button
                            onClick={() => startTimer(res.id, res.title)}
                            className="px-2.5 py-1 rounded-lg bg-brand-600 hover:bg-brand-500 text-white text-xs font-medium flex items-center gap-1 transition-all"
                          >
                            <Play className="w-3 h-3 fill-white" />
                            <span>Resume</span>
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* Right (1 col): Smart Suggestions & Upcoming Reminders */}
        <div className="space-y-6">
          {/* Smart Suggestions */}
          <div className="p-6 rounded-2xl bg-white dark:bg-charcoal-900/80 shadow-sm dark:shadow-none border border-slate-200 dark:border-slate-800/80">
            <div className="flex items-center gap-2.5 mb-4">
              <div className="p-2 rounded-xl bg-amber-500/20 text-amber-400">
                <Lightbulb className="w-4 h-4" />
              </div>
              <div>
                <h3 className="text-sm font-semibold text-slate-900 dark:text-white">Smart Suggestions</h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">Action items needing attention</p>
              </div>
            </div>

            <div className="space-y-3">
              {/* Overdue resources */}
              {overdueResources.length > 0 && (
                <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/20 text-xs">
                  <div className="flex items-center gap-1.5 font-semibold text-rose-400 mb-1">
                    <AlertCircle className="w-3.5 h-3.5" />
                    <span>{overdueResources.length} Overdue Resource(s)</span>
                  </div>
                  <p className="text-slate-600 dark:text-slate-300 text-[11px] line-clamp-1">
                    {overdueResources[0].title}
                  </p>
                  <Link
                    to={`/library?status=to_watch`}
                    className="inline-block mt-1 text-[11px] text-rose-300 hover:underline font-medium"
                  >
                    Reschedule or review now →
                  </Link>
                </div>
              )}

              {/* High Priority Not Started */}
              {highPriorityNotStarted.length > 0 && (
                <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/20 text-xs">
                  <div className="flex items-center gap-1.5 font-semibold text-amber-400 mb-1">
                    <AlertCircle className="w-3.5 h-3.5" />
                    <span>High Priority Not Started</span>
                  </div>
                  <p className="text-slate-600 dark:text-slate-300 text-[11px] line-clamp-1">
                    {highPriorityNotStarted[0].title}
                  </p>
                  <button
                    onClick={() => startTimer(highPriorityNotStarted[0].id, highPriorityNotStarted[0].title)}
                    className="mt-1 text-[11px] text-amber-300 hover:underline font-medium flex items-center gap-1"
                  >
                    <span>Start session</span>
                    <ArrowUpRight className="w-3 h-3" />
                  </button>
                </div>
              )}

              {/* Notes to Revise (Spaced Repetition) */}
              {revisionsDue.length > 0 && (
                <div className="p-3 rounded-xl bg-indigo-500/10 border border-indigo-500/20 text-xs">
                  <div className="flex items-center gap-1.5 font-semibold text-indigo-400 mb-1">
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>Spaced Revision Due Today</span>
                  </div>
                  <p className="text-slate-600 dark:text-slate-300 text-[11px] line-clamp-1">
                    {revisionsDue[0].topic_title}
                  </p>
                  <Link
                    to="/review"
                    className="inline-block mt-1 text-[11px] text-indigo-300 hover:underline font-medium"
                  >
                    Practice concept →
                  </Link>
                </div>
              )}

              {/* Backlog review */}
              {backlogResources.length > 0 && (
                <div className="p-3 rounded-xl bg-slate-800/50 border border-slate-200 dark:border-slate-700/60 text-xs">
                  <p className="font-semibold text-slate-600 dark:text-slate-300 mb-0.5">Saved &gt; 7 days ago</p>
                  <p className="text-slate-500 dark:text-slate-400 text-[11px] line-clamp-1">
                    {backlogResources[0].title}
                  </p>
                  <Link
                    to="/library"
                    className="inline-block mt-1 text-[11px] text-brand-400 hover:underline"
                  >
                    Schedule or archive backlog →
                  </Link>
                </div>
              )}

              {overdueResources.length === 0 &&
                highPriorityNotStarted.length === 0 &&
                revisionsDue.length === 0 &&
                backlogResources.length === 0 && (
                  <p className="text-xs text-slate-500 dark:text-slate-400 text-center py-4">
                    All caught up! Excellent learning rhythm.
                  </p>
                )}
            </div>
          </div>

          {/* Upcoming Reminders */}
          <div className="p-6 rounded-2xl bg-white dark:bg-charcoal-900/80 shadow-sm dark:shadow-none border border-slate-200 dark:border-slate-800/80">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm font-semibold text-slate-900 dark:text-white">Upcoming Reminders</h3>
              <Link
                to="/planner"
                className="text-xs text-brand-400 hover:underline font-medium"
              >
                View all
              </Link>
            </div>

            {upcomingReminders.length === 0 ? (
              <p className="text-xs text-slate-500 dark:text-slate-400 text-center py-4">No upcoming reminders</p>
            ) : (
              <div className="space-y-2.5">
                {upcomingReminders.map((rem) => (
                  <div
                    key={rem.id}
                    className="p-3 rounded-xl bg-slate-100/70 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-700/60 text-xs"
                  >
                    <p className="font-medium text-slate-900 dark:text-white">{rem.title}</p>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 flex items-center gap-1">
                      <Clock className="w-3 h-3 text-slate-500" />
                      <span>
                        {new Date(rem.scheduled_time).toLocaleDateString([], {
                          month: 'short',
                          day: 'numeric',
                        })}{' '}
                        at{' '}
                        {new Date(rem.scheduled_time).toLocaleTimeString([], {
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </span>
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Recently Saved Section */}
      <div className="p-6 rounded-2xl bg-white dark:bg-charcoal-900/80 shadow-sm dark:shadow-none border border-slate-200 dark:border-slate-800/80">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-sm font-semibold text-slate-900 dark:text-white">Recently Saved Resources</h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">Latest technical content captured in your vault</p>
          </div>
          <Link
            to="/library"
            className="text-xs text-brand-400 hover:underline flex items-center gap-1 font-medium"
          >
            <span>Full Library</span>
            <ChevronRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="divide-y divide-slate-800/80">
          {recentlySaved.map((res) => {
            const plat = getPlatformInfo(res.platform);
            const statusBadge = getStatusBadge(res.status);
            const priorityBadge = getPriorityBadge(res.priority);

            return (
              <div
                key={res.id}
                className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-slate-800/20 px-2 rounded-lg transition-colors"
              >
                <div className="flex items-start gap-3 min-w-0">
                  <span className={`text-[10px] px-2 py-0.5 rounded border mt-0.5 ${plat.badge}`}>
                    {plat.label}
                  </span>
                  <div className="min-w-0">
                    <a
                      href={res.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-xs font-semibold text-slate-900 dark:text-white hover:text-brand-300 transition-colors flex items-center gap-1.5"
                    >
                      <span className="truncate">{res.title}</span>
                      <ExternalLink className="w-3 h-3 text-slate-500 dark:text-slate-400 flex-shrink-0" />
                    </a>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate mt-0.5">
                      {res.category?.name || 'Uncategorized'} • Saved{' '}
                      {new Date(res.created_at).toLocaleDateString([], {
                        month: 'short',
                        day: 'numeric',
                      })}
                      {res.why_saved ? ` • "${res.why_saved}"` : ''}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2 self-end sm:self-center">
                  <span className={`text-[10px] px-2 py-0.5 rounded border ${priorityBadge.class}`}>
                    {priorityBadge.label}
                  </span>
                  <span className={`text-[10px] px-2 py-0.5 rounded border ${statusBadge.class}`}>
                    {statusBadge.label}
                  </span>
                  <button
                    onClick={() => startTimer(res.id, res.title)}
                    className="p-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-700 text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:text-white"
                    title="Start learning session"
                  >
                    <Play className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Learning Timer Modal */}
      <TimerModal isOpen={isTimerOpen} onClose={() => setIsTimerOpen(false)} />
    </div>
  );
}
