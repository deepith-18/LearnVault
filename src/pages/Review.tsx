import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  RotateCcw,
  Sparkles,
  CheckCircle,
  Clock,
  ExternalLink,
  Plus,
  BookOpen,
  Calendar,
  AlertCircle,
} from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { MasteryStatus } from '@/types';

export default function ReviewPage() {
  const { revisions, resources, notes, updateRevision, addToast } = useApp();

  const [activeTab, setActiveTab] = useState<'due' | 'all' | 'schedule'>('due');
  const [selectedResourceId, setSelectedResourceId] = useState('');
  const [customTopic, setCustomTopic] = useState('');
  const [intervalDays, setIntervalDays] = useState(3);

  const todayStr = new Date().toISOString().split('T')[0];

  const dueRevisions = revisions.filter((r) => r.next_revision_date <= todayStr);
  const upcomingRevisions = revisions.filter((r) => r.next_revision_date > todayStr);

  const handleSetMastery = (
    rev: any,
    status: MasteryStatus,
    nextIntervalDays: number
  ) => {
    updateRevision({
      resource_id: rev.resource_id,
      note_id: rev.note_id,
      topic_title: rev.topic_title,
      interval_days: nextIntervalDays,
      mastery_status: status,
    });
  };

  const handleScheduleNew = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customTopic.trim() && !selectedResourceId) return;

    let title = customTopic.trim();
    let resTitle = undefined;
    if (selectedResourceId) {
      const res = resources.find((r) => r.id === selectedResourceId);
      resTitle = res?.title;
      if (!title) title = res?.title || 'Resource Revision';
    }

    updateRevision({
      resource_id: selectedResourceId || undefined,
      resource_title: resTitle,
      topic_title: title,
      interval_days: Number(intervalDays),
      mastery_status: 'progressing',
    });

    setCustomTopic('');
    setSelectedResourceId('');
    setActiveTab('due');
  };

  return (
    <div className="max-w-7xl mx-auto space-y-6 animate-fade-in pb-12">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-white flex items-center gap-2">
            <RotateCcw className="w-6 h-6 text-brand-400" />
            <span>Review & Spaced Revision</span>
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Strengthen technical memory through structured intervals (1, 3, 7, 30 days)
          </p>
        </div>

        <div className="flex rounded-xl bg-slate-900 border border-slate-800 p-0.5 text-xs font-medium">
          <button
            onClick={() => setActiveTab('due')}
            className={`px-3 py-1.5 rounded-lg ${
              activeTab === 'due' ? 'bg-brand-600 text-white' : 'text-slate-400'
            }`}
          >
            Due Today ({dueRevisions.length})
          </button>
          <button
            onClick={() => setActiveTab('all')}
            className={`px-3 py-1.5 rounded-lg ${
              activeTab === 'all' ? 'bg-brand-600 text-white' : 'text-slate-400'
            }`}
          >
            All Revisions ({revisions.length})
          </button>
          <button
            onClick={() => setActiveTab('schedule')}
            className={`px-3 py-1.5 rounded-lg flex items-center gap-1 ${
              activeTab === 'schedule' ? 'bg-brand-600 text-white' : 'text-slate-400'
            }`}
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Schedule New</span>
          </button>
        </div>
      </div>

      {/* Schedule Form */}
      {activeTab === 'schedule' && (
        <div className="p-6 rounded-2xl bg-slate-900 border border-slate-700 space-y-4">
          <h3 className="text-sm font-semibold text-white">Schedule Spaced Revision</h3>
          <form onSubmit={handleScheduleNew} className="space-y-3">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">
                  Topic Title
                </label>
                <input
                  type="text"
                  value={customTopic}
                  onChange={(e) => setCustomTopic(e.target.value)}
                  placeholder="e.g. Vector clocks causality algorithm"
                  className="w-full px-3 py-2 rounded-xl bg-slate-800 border border-slate-700 text-xs text-white focus:outline-none focus:border-brand-500"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">
                  Associate with Completed Resource (Optional)
                </label>
                <select
                  value={selectedResourceId}
                  onChange={(e) => setSelectedResourceId(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-slate-800 border border-slate-700 text-xs text-white focus:outline-none focus:border-brand-500"
                >
                  <option value="">-- Standalone Concept --</option>
                  {resources.map((r) => (
                    <option key={r.id} value={r.id}>
                      {r.title}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">
                Initial Revision Interval
              </label>
              <div className="flex gap-2">
                {[1, 3, 7, 30].map((days) => (
                  <button
                    key={days}
                    type="button"
                    onClick={() => setIntervalDays(days)}
                    className={`px-4 py-1.5 rounded-lg text-xs font-medium border ${
                      intervalDays === days
                        ? 'bg-brand-600 text-white border-brand-500'
                        : 'bg-slate-800 text-slate-400 border-slate-700'
                    }`}
                  >
                    {days} {days === 1 ? 'day' : 'days'}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setActiveTab('due')}
                className="px-3 py-1.5 rounded-xl text-xs text-slate-400 hover:text-white"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-1.5 rounded-xl bg-brand-600 hover:bg-brand-500 text-white text-xs font-medium"
              >
                Add Revision Topic
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Due Today Section */}
      {activeTab === 'due' && (
        <div className="space-y-4">
          {dueRevisions.length === 0 ? (
            <div className="p-12 text-center rounded-2xl bg-slate-900/60 border border-dashed border-slate-800">
              <CheckCircle className="w-10 h-10 text-emerald-500 mx-auto mb-3" />
              <h3 className="text-sm font-semibold text-white">All caught up for today!</h3>
              <p className="text-xs text-slate-400 mt-1 max-w-sm mx-auto">
                No concepts are due for review right now. Switch to &quot;All Revisions&quot; to inspect
                upcoming topics.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {dueRevisions.map((rev) => (
                <div
                  key={rev.id}
                  className="p-5 rounded-2xl bg-slate-900/80 dark:bg-charcoal-900/80 border border-slate-800 space-y-3"
                >
                  <div className="flex items-start justify-between">
                    <div>
                      <span className="text-[10px] px-2 py-0.5 rounded-full bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
                        Repetition #{rev.repetition_count}
                      </span>
                      <h3 className="text-sm font-bold text-white mt-1.5">{rev.topic_title}</h3>
                      {rev.resource_title && (
                        <p className="text-[11px] text-slate-400 mt-0.5">
                          Source: {rev.resource_title}
                        </p>
                      )}
                    </div>
                  </div>

                  <p className="text-xs text-slate-400">
                    How well do you remember and understand this topic?
                  </p>

                  {/* Mastery Rating Actions */}
                  <div className="grid grid-cols-3 gap-2 pt-1">
                    <button
                      onClick={() => handleSetMastery(rev, 'needs_practice', 1)}
                      className="px-2.5 py-1.5 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/30 text-rose-300 text-xs font-medium"
                    >
                      Needs Practice (1d)
                    </button>
                    <button
                      onClick={() => handleSetMastery(rev, 'understood', 7)}
                      className="px-2.5 py-1.5 rounded-xl bg-amber-500/10 hover:bg-amber-500/20 border border-amber-500/30 text-amber-300 text-xs font-medium"
                    >
                      Understood (7d)
                    </button>
                    <button
                      onClick={() => handleSetMastery(rev, 'mastered', 30)}
                      className="px-2.5 py-1.5 rounded-xl bg-emerald-500/10 hover:bg-emerald-500/20 border border-emerald-500/30 text-emerald-300 text-xs font-medium"
                    >
                      Mastered (30d)
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* All Revisions List */}
      {activeTab === 'all' && (
        <div className="rounded-2xl bg-slate-900/80 dark:bg-charcoal-900/80 border border-slate-800 divide-y divide-slate-800">
          {revisions.map((rev) => (
            <div
              key={rev.id}
              className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-slate-800/30"
            >
              <div>
                <h4 className="text-xs font-semibold text-white">{rev.topic_title}</h4>
                <p className="text-[11px] text-slate-400">
                  Status: <span className="capitalize text-slate-300">{rev.mastery_status.replace('_', ' ')}</span> • Interval: {rev.interval_days}d • Reps: {rev.repetition_count}
                </p>
              </div>

              <div className="flex items-center gap-2">
                <span className="text-[11px] text-slate-400">
                  Next:{' '}
                  {new Date(rev.next_revision_date).toLocaleDateString([], {
                    month: 'short',
                    day: 'numeric',
                  })}
                </span>
                <button
                  onClick={() => handleSetMastery(rev, 'understood', rev.interval_days * 2)}
                  className="px-2.5 py-1 rounded bg-slate-800 hover:bg-brand-600 text-slate-300 hover:text-white text-xs"
                >
                  Advance Interval
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
