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
  Brain,
  Eye,
  ChevronRight,
} from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { MasteryStatus } from '@/types';

export default function ReviewPage() {
  const { revisions, resources, notes, updateRevision, addToast } = useApp();

  const [activeTab, setActiveTab] = useState<'due' | 'flashcards' | 'all' | 'schedule'>('due');
  const [selectedResourceId, setSelectedResourceId] = useState('');
  const [customTopic, setCustomTopic] = useState('');
  const [intervalDays, setIntervalDays] = useState(3);
  const [flashcardIndex, setFlashcardIndex] = useState(0);
  const [isCardFlipped, setIsCardFlipped] = useState(false);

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
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white flex items-center gap-2">
            <RotateCcw className="w-6 h-6 text-brand-400" />
            <span>Review & Spaced Revision</span>
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Strengthen technical memory through structured intervals (1, 3, 7, 30 days)
          </p>
        </div>

        <div className="flex rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-0.5 text-xs font-medium overflow-x-auto max-w-full">
          <button
            onClick={() => setActiveTab('due')}
            className={`px-3 py-1.5 rounded-lg whitespace-nowrap ${
              activeTab === 'due' ? 'bg-brand-600 text-white' : 'text-slate-500 dark:text-slate-400'
            }`}
          >
            Due Today ({dueRevisions.length})
          </button>
          <button
            onClick={() => {
              setActiveTab('flashcards');
              setFlashcardIndex(0);
              setIsCardFlipped(false);
            }}
            className={`px-3 py-1.5 rounded-lg flex items-center gap-1 whitespace-nowrap ${
              activeTab === 'flashcards' ? 'bg-brand-600 text-white' : 'text-slate-500 dark:text-slate-400'
            }`}
          >
            <Brain className="w-3.5 h-3.5" />
            <span>Flashcard Recall</span>
          </button>
          <button
            onClick={() => setActiveTab('all')}
            className={`px-3 py-1.5 rounded-lg whitespace-nowrap ${
              activeTab === 'all' ? 'bg-brand-600 text-white' : 'text-slate-500 dark:text-slate-400'
            }`}
          >
            All Revisions ({revisions.length})
          </button>
          <button
            onClick={() => setActiveTab('schedule')}
            className={`px-3 py-1.5 rounded-lg flex items-center gap-1 whitespace-nowrap ${
              activeTab === 'schedule' ? 'bg-brand-600 text-white' : 'text-slate-500 dark:text-slate-400'
            }`}
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Schedule New</span>
          </button>
        </div>
      </div>

      {/* Active Recall Flashcard Mode */}
      {activeTab === 'flashcards' && (() => {
        const deck = dueRevisions.length > 0 ? dueRevisions : revisions;
        const card = deck[flashcardIndex % Math.max(1, deck.length)];
        const linkedNote = card
          ? notes.find(
              (n) =>
                (card.note_id && n.id === card.note_id) ||
                (card.resource_id && n.resource_id === card.resource_id)
            )
          : undefined;
        const linkedResource = card?.resource_id
          ? resources.find((r) => r.id === card.resource_id)
          : undefined;

        if (!card) {
          return (
            <div className="p-12 rounded-2xl bg-white dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 text-center space-y-2">
              <Brain className="w-10 h-10 text-brand-500 mx-auto" />
              <h3 className="text-base font-bold text-slate-900 dark:text-white">No flashcards yet</h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Schedule a revision topic or create a note to practice Active Recall.
              </p>
            </div>
          );
        }

        const gradeCard = (status: MasteryStatus, days: number) => {
          handleSetMastery(card, status, days);
          setIsCardFlipped(false);
          setFlashcardIndex((prev) => (prev + 1) % deck.length);
        };

        return (
          <div className="max-w-2xl mx-auto space-y-4">
            <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
              <span>
                Deck: {dueRevisions.length > 0 ? 'Due Today' : 'All Topics'} • Card{' '}
                {(flashcardIndex % deck.length) + 1} of {deck.length}
              </span>
              <button
                onClick={() => {
                  setIsCardFlipped(false);
                  setFlashcardIndex((prev) => (prev + 1) % deck.length);
                }}
                className="flex items-center gap-1 text-brand-600 dark:text-brand-400 hover:underline"
              >
                <span>Skip</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="p-8 rounded-2xl bg-white dark:bg-charcoal-900/90 border border-slate-200 dark:border-slate-700/80 shadow-lg space-y-6 min-h-[280px] flex flex-col justify-between">
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] uppercase tracking-wider font-semibold px-2.5 py-0.5 rounded-full bg-brand-500/15 text-brand-600 dark:text-brand-300 border border-brand-500/30">
                    Active Recall • Rep #{card.repetition_count || 0}
                  </span>
                  <span className="text-xs text-slate-500 dark:text-slate-400">
                    Interval: {card.interval_days}d
                  </span>
                </div>

                <h2 className="text-xl font-bold text-slate-900 dark:text-white pt-2">
                  {card.topic_title}
                </h2>

                {linkedResource && (
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Source: {linkedResource.title} ({linkedResource.platform})
                  </p>
                )}
              </div>

              {!isCardFlipped ? (
                <div className="pt-6 border-t border-slate-200 dark:border-slate-800 flex flex-col items-center gap-3">
                  <p className="text-xs text-slate-500 dark:text-slate-400 text-center">
                    Try to recall the core concepts, trade-offs, and code examples before revealing.
                  </p>
                  <button
                    onClick={() => setIsCardFlipped(true)}
                    className="px-6 py-2.5 rounded-xl bg-brand-600 hover:bg-brand-500 text-white text-xs font-semibold flex items-center gap-2 shadow"
                  >
                    <Eye className="w-4 h-4" />
                    <span>Reveal Answer & Notes</span>
                  </button>
                </div>
              ) : (
                <div className="pt-4 border-t border-slate-200 dark:border-slate-800 space-y-4 animate-fade-in">
                  {linkedNote ? (
                    <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800 space-y-2 text-xs text-slate-700 dark:text-slate-300">
                      {linkedNote.reflection?.whatLearned && (
                        <div>
                          <span className="font-semibold text-slate-900 dark:text-white">What I learned: </span>
                          {linkedNote.reflection.whatLearned}
                        </div>
                      )}
                      {linkedNote.reflection?.importantConcepts && (
                        <div>
                          <span className="font-semibold text-slate-900 dark:text-white">Key Concepts: </span>
                          {linkedNote.reflection.importantConcepts}
                        </div>
                      )}
                      {linkedNote.reflection?.usefulCode && (
                        <pre className="p-2 rounded bg-slate-200/70 dark:bg-slate-900 font-mono text-[11px] overflow-x-auto">
                          {linkedNote.reflection.usefulCode}
                        </pre>
                      )}
                      {!linkedNote.reflection && (
                        <p className="whitespace-pre-line line-clamp-6">{linkedNote.content}</p>
                      )}
                    </div>
                  ) : (
                    <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800 text-xs text-slate-500 dark:text-slate-400">
                      No linked note found for this topic yet. Add a note in My Notes to enrich this flashcard!
                    </div>
                  )}

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                    <button
                      onClick={() => gradeCard('needs_practice', 1)}
                      className="py-2 px-3 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 text-rose-600 dark:text-rose-400 border border-rose-500/30 text-xs font-semibold"
                    >
                      Needs Practice (1d)
                    </button>
                    <button
                      onClick={() => gradeCard('progressing', 3)}
                      className="py-2 px-3 rounded-xl bg-amber-500/10 hover:bg-amber-500/20 text-amber-600 dark:text-amber-400 border border-amber-500/30 text-xs font-semibold"
                    >
                      Progressing (3d)
                    </button>
                    <button
                      onClick={() => gradeCard('understood', 7)}
                      className="py-2 px-3 rounded-xl bg-blue-500/10 hover:bg-blue-500/20 text-blue-600 dark:text-blue-400 border border-blue-500/30 text-xs font-semibold"
                    >
                      Understood (7d)
                    </button>
                    <button
                      onClick={() => gradeCard('mastered', 30)}
                      className="py-2 px-3 rounded-xl bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30 text-xs font-semibold"
                    >
                      Mastered (30d)
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        );
      })()}

      {/* Schedule Form */}
      {activeTab === 'schedule' && (
        <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 space-y-4">
          <h3 className="text-sm font-semibold text-slate-900 dark:text-white">Schedule Spaced Revision</h3>
          <form onSubmit={handleScheduleNew} className="space-y-3">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                  Topic Title
                </label>
                <input
                  type="text"
                  value={customTopic}
                  onChange={(e) => setCustomTopic(e.target.value)}
                  placeholder="e.g. Vector clocks causality algorithm"
                  className="w-full px-3 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-brand-500"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                  Associate with Completed Resource (Optional)
                </label>
                <select
                  value={selectedResourceId}
                  onChange={(e) => setSelectedResourceId(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-brand-500"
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
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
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
                        : 'bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 border-slate-300 dark:border-slate-700'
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
                className="px-3 py-1.5 rounded-xl text-xs text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:text-white"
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
            <div className="p-12 text-center rounded-2xl bg-slate-50 dark:bg-slate-900/60 border border-dashed border-slate-200 dark:border-slate-800">
              <CheckCircle className="w-10 h-10 text-emerald-500 mx-auto mb-3" />
              <h3 className="text-sm font-semibold text-slate-900 dark:text-white">All caught up for today!</h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 max-w-sm mx-auto">
                No concepts are due for review right now. Switch to &quot;All Revisions&quot; to inspect
                upcoming topics.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {dueRevisions.map((rev) => (
                <div
                  key={rev.id}
                  className="p-5 rounded-2xl bg-white dark:bg-charcoal-900/80 shadow-sm dark:shadow-none border border-slate-200 dark:border-slate-800 space-y-3"
                >
                  <div className="flex items-start justify-between">
                    <div>
                      <span className="text-[10px] px-2 py-0.5 rounded-full bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
                        Repetition #{rev.repetition_count}
                      </span>
                      <h3 className="text-sm font-bold text-slate-900 dark:text-white mt-1.5">{rev.topic_title}</h3>
                      {rev.resource_title && (
                        <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                          Source: {rev.resource_title}
                        </p>
                      )}
                    </div>
                  </div>

                  <p className="text-xs text-slate-500 dark:text-slate-400">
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
        <div className="rounded-2xl bg-white dark:bg-charcoal-900/80 shadow-sm dark:shadow-none border border-slate-200 dark:border-slate-800 divide-y divide-slate-800">
          {revisions.map((rev) => (
            <div
              key={rev.id}
              className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-slate-800/30"
            >
              <div>
                <h4 className="text-xs font-semibold text-slate-900 dark:text-white">{rev.topic_title}</h4>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">
                  Status: <span className="capitalize text-slate-600 dark:text-slate-300">{rev.mastery_status.replace('_', ' ')}</span> • Interval: {rev.interval_days}d • Reps: {rev.repetition_count}
                </p>
              </div>

              <div className="flex items-center gap-2">
                <span className="text-[11px] text-slate-500 dark:text-slate-400">
                  Next:{' '}
                  {new Date(rev.next_revision_date).toLocaleDateString([], {
                    month: 'short',
                    day: 'numeric',
                  })}
                </span>
                <button
                  onClick={() => handleSetMastery(rev, 'understood', rev.interval_days * 2)}
                  className="px-2.5 py-1 rounded bg-slate-100 dark:bg-slate-800 hover:bg-brand-600 text-slate-700 dark:text-slate-300 hover:text-white text-xs"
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
