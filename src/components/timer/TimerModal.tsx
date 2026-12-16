'use client';

import React, { useState } from 'react';
import {
  Timer as TimerIcon,
  Play,
  Pause,
  Square,
  Clock,
  Sparkles,
  BookOpen,
  X,
  PlusCircle,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { formatSeconds } from '@/lib/utils';
import { ambientAudio, AmbientSoundType } from '@/lib/ambientAudio';

export function TimerModal({
  isOpen,
  onClose,
}: {
  isOpen: boolean;
  onClose: () => void;
}) {
  const {
    activeTimer,
    startTimer,
    pauseTimer,
    resumeTimer,
    stopTimer,
    addManualSession,
    resources,
  } = useApp();

  const [selectedResourceId, setSelectedResourceId] = useState('');
  const [sessionNotes, setSessionNotes] = useState('');
  const [reflection, setReflection] = useState('');
  const [manualMinutes, setManualMinutes] = useState(30);
  const [activeTab, setActiveTab] = useState<'live' | 'manual'>('live');
  const [targetMinutes, setTargetMinutes] = useState<number>(25); // 0 = Stopwatch, 25 = Pomodoro, 50 = Deep Work
  const [ambientType, setAmbientType] = useState<AmbientSoundType>(() => ambientAudio.getCurrentType());

  const handleToggleAmbient = (type: AmbientSoundType) => {
    if (ambientType === type || type === 'none') {
      ambientAudio.stop();
      setAmbientType('none');
    } else {
      ambientAudio.start(type);
      setAmbientType(type);
    }
  };

  if (!isOpen) return null;

  const handleStartLive = () => {
    const res = resources.find((r) => r.id === selectedResourceId);
    startTimer(selectedResourceId || undefined, res?.title);
  };

  const handleFinishLive = () => {
    ambientAudio.stop();
    setAmbientType('none');
    stopTimer(sessionNotes, reflection);
    setSessionNotes('');
    setReflection('');
    onClose();
  };

  const handleLogManual = (e: React.FormEvent) => {
    e.preventDefault();
    addManualSession(
      selectedResourceId || undefined,
      Number(manualMinutes),
      sessionNotes,
      reflection
    );
    setSessionNotes('');
    setReflection('');
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm animate-fade-in">
      <div className="bg-white dark:bg-charcoal-900 shadow-sm dark:shadow-none border border-slate-200 dark:border-slate-700/80 rounded-2xl w-full max-w-lg max-h-[92dvh] shadow-2xl overflow-y-auto flex flex-col">
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-brand-500/20 text-brand-400">
              <TimerIcon className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-semibold text-slate-900 dark:text-white">Learning Session Tracker</h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">Measure actual focused study hours</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <div className="flex rounded-lg bg-slate-100 dark:bg-slate-800/80 p-0.5 border border-slate-200 dark:border-slate-700/60 text-xs font-medium">
              <button
                type="button"
                onClick={() => setActiveTab('live')}
                className={`px-2.5 py-1 rounded-md transition-colors ${
                  activeTab === 'live' ? 'bg-brand-600 text-white' : 'text-slate-400'
                }`}
              >
                Live Timer
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('manual')}
                className={`px-2.5 py-1 rounded-md transition-colors ${
                  activeTab === 'manual' ? 'bg-brand-600 text-white' : 'text-slate-400'
                }`}
              >
                Manual Entry
              </button>
            </div>

            <button
              onClick={onClose}
              className="p-1.5 rounded-lg text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="p-6 space-y-4">
          {/* Resource selector */}
          <div>
            <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1.5">
              Associate with Saved Resource (Optional)
            </label>
            <select
              value={selectedResourceId}
              onChange={(e) => setSelectedResourceId(e.target.value)}
              className="w-full px-3 py-2 rounded-xl bg-slate-100 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700/80 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-brand-500"
            >
              <option value="">-- Standalone Practice / Reading --</option>
              {resources.map((r) => (
                <option key={r.id} value={r.id}>
                  {r.title} ({r.platform})
                </option>
              ))}
            </select>
          </div>

          {activeTab === 'live' ? (
            /* Live Timer View */
            <div className="space-y-4 text-center py-2">
              {/* Pomodoro / Focus Mode Presets */}
              <div className="flex items-center justify-center gap-1.5">
                {[
                  { label: '25m Pomodoro', mins: 25 },
                  { label: '50m Deep Work', mins: 50 },
                  { label: 'Stopwatch', mins: 0 },
                ].map((preset) => (
                  <button
                    key={preset.label}
                    type="button"
                    onClick={() => setTargetMinutes(preset.mins)}
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-medium border transition-colors ${
                      targetMinutes === preset.mins
                        ? 'bg-brand-600/15 text-brand-600 dark:text-brand-300 border-brand-500/40'
                        : 'bg-slate-100 dark:bg-slate-800/60 text-slate-500 dark:text-slate-400 border-slate-200 dark:border-slate-700/60'
                    }`}
                  >
                    {preset.label}
                  </button>
                ))}
              </div>

              <div className="p-6 rounded-2xl bg-slate-100/80 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800 flex flex-col items-center justify-center">
                <span className="text-4xl md:text-5xl font-mono font-bold tracking-wider text-slate-900 dark:text-white">
                  {formatSeconds(activeTimer.secondsElapsed)}
                </span>
                {targetMinutes > 0 && (
                  <div className="w-full max-w-xs mt-3 space-y-1">
                    <div className="h-1.5 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
                      <div
                        className="h-full bg-gradient-to-r from-brand-500 to-emerald-500 transition-all duration-500"
                        style={{
                          width: `${Math.min(100, Math.round((activeTimer.secondsElapsed / (targetMinutes * 60)) * 100))}%`,
                        }}
                      />
                    </div>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400">
                      Target: {targetMinutes}m (
                      {Math.max(0, targetMinutes - Math.floor(activeTimer.secondsElapsed / 60))}m remaining)
                    </p>
                  </div>
                )}
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-2">
                  {activeTimer.isRunning
                    ? 'Session in progress... stay focused!'
                    : activeTimer.secondsElapsed > 0
                    ? 'Session paused'
                    : 'Ready to start'}
                </p>

                {/* Live Controls */}
                <div className="flex items-center gap-3 mt-5">
                  {!activeTimer.isRunning && activeTimer.secondsElapsed === 0 ? (
                    <button
                      onClick={handleStartLive}
                      className="px-6 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-medium text-sm flex items-center gap-2 shadow-lg shadow-emerald-500/20 transition-all"
                    >
                      <Play className="w-4 h-4 fill-white" />
                      <span>Start Focus</span>
                    </button>
                  ) : activeTimer.isRunning ? (
                    <button
                      onClick={pauseTimer}
                      className="px-5 py-2.5 rounded-xl bg-amber-600 hover:bg-amber-500 text-white font-medium text-sm flex items-center gap-2 transition-all"
                    >
                      <Pause className="w-4 h-4" />
                      <span>Pause</span>
                    </button>
                  ) : (
                    <button
                      onClick={resumeTimer}
                      className="px-5 py-2.5 rounded-xl bg-brand-600 hover:bg-brand-500 text-white font-medium text-sm flex items-center gap-2 transition-all"
                    >
                      <Play className="w-4 h-4" />
                      <span>Resume</span>
                    </button>
                  )}

                  {activeTimer.secondsElapsed > 0 && (
                    <button
                      onClick={handleFinishLive}
                      className="px-5 py-2.5 rounded-xl bg-slate-200 dark:bg-slate-800 hover:bg-slate-300 dark:hover:bg-slate-700 text-rose-600 dark:text-rose-400 border border-slate-300 dark:border-slate-700 font-medium text-sm flex items-center gap-2 transition-all"
                    >
                      <Square className="w-4 h-4" />
                      <span>Finish & Save</span>
                    </button>
                  )}
                </div>
              </div>

              {/* Built-in Ambient Focus Soundscape */}
              <div className="flex items-center justify-between px-3 py-2.5 rounded-xl bg-slate-100/80 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-700/60">
                <div className="flex items-center gap-2 text-xs font-medium text-slate-700 dark:text-slate-300">
                  {ambientType === 'none' ? (
                    <VolumeX className="w-4 h-4 text-slate-400" />
                  ) : (
                    <Volume2 className="w-4 h-4 text-brand-500 animate-pulse" />
                  )}
                  <span>Ambient Focus Sound</span>
                </div>
                <div className="flex items-center gap-1.5">
                  {(
                    [
                      { id: 'none', label: 'Off' },
                      { id: 'brown', label: 'Brown Noise' },
                      { id: 'rain', label: 'Soft Rain' },
                      { id: 'drone', label: 'Deep Drone' },
                    ] as const
                  ).map((snd) => (
                    <button
                      key={snd.id}
                      type="button"
                      onClick={() => handleToggleAmbient(snd.id)}
                      className={`px-2 py-1 rounded-md text-[11px] font-medium transition-colors ${
                        ambientType === snd.id
                          ? 'bg-brand-600 text-white'
                          : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-400 border border-slate-200 dark:border-slate-700'
                      }`}
                    >
                      {snd.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Reflection & Notes */}
              {activeTimer.secondsElapsed > 0 && (
                <div className="text-left space-y-3 pt-2">
                  <div>
                    <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                      Session Reflection (What did you learn?)
                    </label>
                    <textarea
                      value={reflection}
                      onChange={(e) => setReflection(e.target.value)}
                      placeholder="Key breakthrough or concept understood..."
                      rows={2}
                      className="w-full px-3 py-2 rounded-xl bg-slate-100 dark:bg-slate-800/80 border border-slate-300 dark:border-slate-700 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-brand-500"
                    />
                  </div>
                </div>
              )}
            </div>
          ) : (
            /* Manual Entry View */
            <form onSubmit={handleLogManual} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1.5">
                  Actual Duration (Minutes)
                </label>
                <input
                  type="number"
                  min={5}
                  max={600}
                  step={5}
                  required
                  value={manualMinutes}
                  onChange={(e) => setManualMinutes(Number(e.target.value))}
                  className="w-full px-3 py-2.5 rounded-xl bg-slate-100 dark:bg-slate-800/80 border border-slate-300 dark:border-slate-700 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-brand-500"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1.5">
                  Session Notes & What You Built
                </label>
                <textarea
                  value={sessionNotes}
                  onChange={(e) => setSessionNotes(e.target.value)}
                  placeholder="Implemented the database schema, tested local endpoints..."
                  rows={2}
                  className="w-full px-3 py-2 rounded-xl bg-slate-100 dark:bg-slate-800/80 border border-slate-300 dark:border-slate-700 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-brand-500"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1.5">
                  Personal Understanding / Reflection
                </label>
                <textarea
                  value={reflection}
                  onChange={(e) => setReflection(e.target.value)}
                  placeholder="Understood the difference between write-through and write-back caches..."
                  rows={2}
                  className="w-full px-3 py-2 rounded-xl bg-slate-100 dark:bg-slate-800/80 border border-slate-300 dark:border-slate-700 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-brand-500"
                />
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2 rounded-xl text-xs text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:text-white"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl bg-brand-600 hover:bg-brand-500 text-white font-medium text-xs flex items-center gap-1.5 shadow"
                >
                  <PlusCircle className="w-4 h-4" />
                  <span>Log Learning Time</span>
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
