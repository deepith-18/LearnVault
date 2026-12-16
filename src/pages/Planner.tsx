'use client';

import React, { useState } from 'react';
import {
  CalendarDays,
  Clock,
  Plus,
  Play,
  CheckCircle,
  AlertCircle,
  Bell,
  ChevronLeft,
  ChevronRight,
  Sparkles,
  Calendar as CalendarIcon,
  Check,
} from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { formatMinutes } from '@/lib/utils';
import { TimerModal } from '@/components/timer/TimerModal';

export default function PlannerPage() {
  const {
    tasks,
    resources,
    profile,
    reminders,
    toggleTask,
    addTask,
    startTimer,
    addToast,
  } = useApp();

  const [view, setView] = useState<'day' | 'week' | 'month'>('day');
  const [selectedDate, setSelectedDate] = useState<string>(
    new Date().toISOString().split('T')[0]
  );
  const [isTimerOpen, setIsTimerOpen] = useState(false);
  const [isAddingTask, setIsAddingTask] = useState(false);

  // New task form state
  const [taskTitle, setTaskTitle] = useState('');
  const [taskDuration, setTaskDuration] = useState(30);
  const [selectedResourceId, setSelectedResourceId] = useState('');

  // Daily Tasks for selected date
  const dayTasks = tasks.filter((t) => t.scheduled_date === selectedDate);
  const completedDayTasks = dayTasks.filter((t) => t.is_completed);
  const totalPlannedMinutes = dayTasks.reduce((acc, t) => acc + t.duration_minutes, 0);
  const completedMinutes = completedDayTasks.reduce(
    (acc, t) => acc + t.duration_minutes,
    0
  );

  const goalMinutes = profile.daily_target_minutes || 45;
  const progressPercent = Math.min(
    100,
    Math.round((completedMinutes / goalMinutes) * 100)
  );

  const handleCreateTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!taskTitle.trim()) return;

    addTask({
      title: taskTitle.trim(),
      scheduled_date: selectedDate,
      duration_minutes: Number(taskDuration),
      resource_id: selectedResourceId || undefined,
      is_completed: false,
    });

    setTaskTitle('');
    setSelectedResourceId('');
    setIsAddingTask(false);
  };

  const handleScheduleResource = (resourceId: string) => {
    const res = resources.find((r) => r.id === resourceId);
    if (!res) return;
    addTask({
      title: `Study: ${res.title}`,
      scheduled_date: selectedDate,
      duration_minutes: res.estimated_duration_minutes || 25,
      resource_id: res.id,
      is_completed: false,
    });
    addToast({ title: 'Resource scheduled into planner', type: 'success' });
  };

  // Change date offset
  const changeDate = (days: number) => {
    const current = new Date(selectedDate);
    current.setDate(current.getDate() + days);
    setSelectedDate(current.toISOString().split('T')[0]);
  };

  return (
    <div className="max-w-7xl mx-auto space-y-6 animate-fade-in pb-12">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white flex items-center gap-2">
            <CalendarDays className="w-6 h-6 text-brand-400" />
            <span>Learning Planner & Reminders</span>
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Schedule deliberate technical sessions and track daily goal achievement
          </p>
        </div>

        <div className="flex items-center gap-3">
          {/* View toggle */}
          <div className="flex rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-0.5 text-xs font-medium">
            <button
              onClick={() => setView('day')}
              className={`px-3 py-1.5 rounded-lg ${
                view === 'day' ? 'bg-brand-600 text-white' : 'text-slate-400'
              }`}
            >
              Day
            </button>
            <button
              onClick={() => setView('week')}
              className={`px-3 py-1.5 rounded-lg ${
                view === 'week' ? 'bg-brand-600 text-white' : 'text-slate-400'
              }`}
            >
              Week
            </button>
            <button
              onClick={() => setView('month')}
              className={`px-3 py-1.5 rounded-lg ${
                view === 'month' ? 'bg-brand-600 text-white' : 'text-slate-400'
              }`}
            >
              Month
            </button>
          </div>

          <button
            onClick={() => setIsTimerOpen(true)}
            className="px-3.5 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-700 text-slate-900 dark:text-white text-xs font-medium flex items-center gap-1.5 border border-slate-300 dark:border-slate-700"
          >
            <Play className="w-3.5 h-3.5 fill-white" />
            <span>Session Timer</span>
          </button>

          <button
            onClick={() => setIsAddingTask(true)}
            className="px-4 py-2 rounded-xl bg-brand-600 hover:bg-brand-500 text-white text-xs font-medium flex items-center gap-1.5 shadow"
          >
            <Plus className="w-4 h-4" />
            <span>Schedule Task</span>
          </button>
        </div>
      </div>

      {/* Daily Goal Banner */}
      <div className="p-5 rounded-2xl bg-white dark:bg-charcoal-900/80 shadow-sm dark:shadow-none border border-slate-200 dark:border-slate-800 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold uppercase tracking-wider text-brand-400">
              Daily Target
            </span>
            <span className="text-xs text-slate-500 dark:text-slate-400">({goalMinutes} min goal)</span>
          </div>
          <div className="text-sm font-medium text-slate-900 dark:text-white">
            {completedMinutes}m completed • {Math.max(0, goalMinutes - completedMinutes)}m remaining
            to hit target
          </div>
        </div>

        {/* Progress bar */}
        <div className="flex-1 max-w-md">
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 mb-1.5">
            <span>Goal Progress</span>
            <span className="font-semibold text-slate-900 dark:text-white">{progressPercent}%</span>
          </div>
          <div className="w-full h-2.5 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
            <div
              className="h-full rounded-full bg-gradient-to-r from-brand-500 to-emerald-400 transition-all duration-500"
              style={{ width: `${progressPercent}%` }}
            />
          </div>
        </div>
      </div>

      {/* Date Navigation Bar */}
      <div className="flex items-center justify-between p-3 rounded-xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800">
        <div className="flex items-center gap-2">
          <button
            onClick={() => changeDate(-1)}
            className="p-1.5 rounded-lg text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:text-white hover:bg-slate-100 dark:bg-slate-800"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <button
            onClick={() => setSelectedDate(new Date().toISOString().split('T')[0])}
            className="px-2.5 py-1 rounded-md text-xs font-medium bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:text-white"
          >
            Today
          </button>
          <button
            onClick={() => changeDate(1)}
            className="p-1.5 rounded-lg text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:text-white hover:bg-slate-100 dark:bg-slate-800"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
          <span className="text-xs font-semibold text-slate-900 dark:text-white ml-2">
            {new Date(selectedDate).toLocaleDateString([], {
              weekday: 'long',
              month: 'long',
              day: 'numeric',
              year: 'numeric',
            })}
          </span>
        </div>

        <input
          type="date"
          value={selectedDate}
          onChange={(e) => setSelectedDate(e.target.value)}
          className="text-xs px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white focus:outline-none"
        />
      </div>

      {/* Add Task Modal */}
      {isAddingTask && (
        <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 space-y-4">
          <h3 className="text-sm font-semibold text-slate-900 dark:text-white">Schedule Learning Task</h3>
          <form onSubmit={handleCreateTask} className="space-y-3">
            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                Task Description
              </label>
              <input
                type="text"
                required
                value={taskTitle}
                onChange={(e) => setTaskTitle(e.target.value)}
                placeholder="e.g. Study React 19 compiler internals"
                className="w-full px-3 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-brand-500"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                  Associate with Saved Resource (Optional)
                </label>
                <select
                  value={selectedResourceId}
                  onChange={(e) => {
                    setSelectedResourceId(e.target.value);
                    const r = resources.find((res) => res.id === e.target.value);
                    if (r && !taskTitle) setTaskTitle(`Study: ${r.title}`);
                  }}
                  className="w-full px-3 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-brand-500"
                >
                  <option value="">-- None / Custom Task --</option>
                  {resources.map((r) => (
                    <option key={r.id} value={r.id}>
                      {r.title}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                  Target Duration (Minutes)
                </label>
                <input
                  type="number"
                  min={5}
                  step={5}
                  value={taskDuration}
                  onChange={(e) => setTaskDuration(Number(e.target.value))}
                  className="w-full px-3 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-brand-500"
                />
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setIsAddingTask(false)}
                className="px-3 py-1.5 rounded-xl text-xs text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:text-white"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-1.5 rounded-xl bg-brand-600 hover:bg-brand-500 text-white text-xs font-medium"
              >
                Schedule Task
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Main Grid: Tasks & Unscheduled Resources Shelf */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left: Tasks List */}
        <div className="lg:col-span-2 space-y-4">
          <div className="p-6 rounded-2xl bg-white dark:bg-charcoal-900/80 shadow-sm dark:shadow-none border border-slate-200 dark:border-slate-800 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
                Scheduled Tasks ({dayTasks.length})
              </h3>
              <span className="text-xs text-slate-500 dark:text-slate-400">
                Total planned: {formatMinutes(totalPlannedMinutes)}
              </span>
            </div>

            {dayTasks.length === 0 ? (
              <div className="text-center py-10 border border-dashed border-slate-200 dark:border-slate-800 rounded-xl">
                <CalendarIcon className="w-8 h-8 text-slate-600 mx-auto mb-2" />
                <p className="text-xs text-slate-500 dark:text-slate-400">No tasks scheduled for this day.</p>
                <button
                  onClick={() => setIsAddingTask(true)}
                  className="mt-3 px-3 py-1.5 rounded-lg bg-brand-600/20 text-brand-300 hover:bg-brand-600/30 text-xs font-medium"
                >
                  + Add task for this day
                </button>
              </div>
            ) : (
              <div className="space-y-2.5">
                {dayTasks.map((task) => (
                  <div
                    key={task.id}
                    className={`p-4 rounded-xl border transition-all flex items-center justify-between gap-3 ${
                      task.is_completed
                        ? 'bg-slate-50 dark:bg-slate-950/40 border-slate-200 dark:border-slate-800/80 opacity-60'
                        : 'bg-slate-100/70 dark:bg-slate-800/40 border-slate-200 dark:border-slate-700/60 hover:border-slate-600'
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <button
                        onClick={() => toggleTask(task.id)}
                        className={`w-5 h-5 rounded-md flex items-center justify-center border transition-colors ${
                          task.is_completed
                            ? 'bg-emerald-500 border-emerald-500 text-white'
                            : 'border-slate-600 hover:border-brand-500'
                        }`}
                      >
                        {task.is_completed && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                      </button>

                      <div className="min-w-0">
                        <p
                          className={`text-xs font-medium text-slate-900 dark:text-white truncate ${
                            task.is_completed ? 'line-through text-slate-500 dark:text-slate-400' : ''
                          }`}
                        >
                          {task.title}
                        </p>
                        <p className="text-[11px] text-slate-500 flex items-center gap-2 mt-0.5">
                          <span>{task.duration_minutes} min duration</span>
                          {task.is_completed && task.completed_at && (
                            <span className="text-emerald-400">
                              • Completed at{' '}
                              {new Date(task.completed_at).toLocaleTimeString([], {
                                hour: '2-digit',
                                minute: '2-digit',
                              })}
                            </span>
                          )}
                        </p>
                      </div>
                    </div>

                    {!task.is_completed && (
                      <button
                        onClick={() => startTimer(task.resource_id, task.title)}
                        className="px-3 py-1.5 rounded-lg bg-brand-600 hover:bg-brand-500 text-white text-xs font-medium flex items-center gap-1 shadow"
                      >
                        <Play className="w-3 h-3 fill-white" />
                        <span>Start</span>
                      </button>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Right: Unscheduled Resources Shelf */}
        <div className="space-y-4">
          <div className="p-6 rounded-2xl bg-white dark:bg-charcoal-900/80 shadow-sm dark:shadow-none border border-slate-200 dark:border-slate-800 space-y-4">
            <div>
              <h3 className="text-sm font-semibold text-slate-900 dark:text-white">Unscheduled Resources</h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                1-click schedule to {selectedDate}
              </p>
            </div>

            <div className="space-y-2 max-h-96 overflow-y-auto">
              {resources
                .filter((r) => !r.scheduled_date && r.status !== 'completed' && !r.is_archived)
                .map((res) => (
                  <div
                    key={res.id}
                    className="p-3 rounded-xl bg-slate-100/70 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-700/60 flex items-center justify-between gap-2"
                  >
                    <div className="min-w-0">
                      <p className="text-xs font-medium text-slate-900 dark:text-white truncate">{res.title}</p>
                      <p className="text-[11px] text-slate-500">
                        {res.platform} • {res.estimated_duration_minutes}m
                      </p>
                    </div>

                    <button
                      onClick={() => handleScheduleResource(res.id)}
                      className="px-2.5 py-1 rounded-lg bg-brand-600/15 dark:bg-brand-600/20 hover:bg-brand-600 text-brand-600 dark:text-brand-300 hover:text-white text-xs font-medium flex-shrink-0"
                    >
                      + Schedule
                    </button>
                  </div>
                ))}
            </div>
          </div>
        </div>
      </div>

      <TimerModal isOpen={isTimerOpen} onClose={() => setIsTimerOpen(false)} />
    </div>
  );
}
