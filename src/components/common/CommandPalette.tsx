import React, { useState, useEffect, useMemo, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Search,
  LayoutDashboard,
  BookOpen,
  FolderKanban,
  CalendarDays,
  StickyNote,
  RotateCcw,
  BarChart3,
  Settings,
  BookmarkPlus,
  Sun,
  Moon,
  Play,
  Network,
  CornerDownLeft,
  Sparkles,
} from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { useTheme } from '@/context/ThemeContext';

interface CommandItem {
  id: string;
  label: string;
  subtitle?: string;
  group: 'Actions' | 'Navigation' | 'Resources' | 'Notes' | 'Collections';
  icon: React.ComponentType<{ className?: string }>;
  onSelect: () => void;
}

export function CommandPalette() {
  const navigate = useNavigate();
  const {
    isCommandPaletteOpen,
    setIsCommandPaletteOpen,
    setIsQuickSaveOpen,
    resources,
    notes,
    collections,
    startTimer,
  } = useApp();
  const { actualTheme, toggleTheme } = useTheme();

  const [query, setQuery] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isCommandPaletteOpen) {
      setQuery('');
      setSelectedIndex(0);
      setTimeout(() => inputRef.current?.focus(), 20);
    }
  }, [isCommandPaletteOpen]);

  const allItems = useMemo<CommandItem[]>(() => {
    const closeAnd = (fn: () => void) => () => {
      setIsCommandPaletteOpen(false);
      fn();
    };

    const actions: CommandItem[] = [
      {
        id: 'act_quicksave',
        label: 'Quick Save New Resource',
        subtitle: 'Capture a YouTube, GitHub, or blog URL',
        group: 'Actions',
        icon: BookmarkPlus,
        onSelect: closeAnd(() => setIsQuickSaveOpen(true)),
      },
      {
        id: 'act_theme',
        label: `Switch to ${actualTheme === 'dark' ? 'Light' : 'Dark'} Mode`,
        subtitle: 'Toggle interface color theme',
        group: 'Actions',
        icon: actualTheme === 'dark' ? Sun : Moon,
        onSelect: closeAnd(() => toggleTheme()),
      },
      {
        id: 'act_focus',
        label: 'Start Focus Study Session',
        subtitle: 'Launch live learning timer',
        group: 'Actions',
        icon: Play,
        onSelect: closeAnd(() => startTimer(undefined, 'Deep Focus Session')),
      },
      {
        id: 'act_graph',
        label: 'Open Knowledge Graph',
        subtitle: 'Explore visual connections across your vault',
        group: 'Actions',
        icon: Network,
        onSelect: closeAnd(() => navigate('/graph')),
      },
    ];

    const nav: CommandItem[] = [
      { id: 'nav_dash', label: 'Dashboard', group: 'Navigation', icon: LayoutDashboard, onSelect: closeAnd(() => navigate('/')) },
      { id: 'nav_lib', label: 'Learning Library', group: 'Navigation', icon: BookOpen, onSelect: closeAnd(() => navigate('/library')) },
      { id: 'nav_col', label: 'Collections & Paths', group: 'Navigation', icon: FolderKanban, onSelect: closeAnd(() => navigate('/collections')) },
      { id: 'nav_plan', label: 'Learning Planner', group: 'Navigation', icon: CalendarDays, onSelect: closeAnd(() => navigate('/planner')) },
      { id: 'nav_notes', label: 'My Notes & Reflections', group: 'Navigation', icon: StickyNote, onSelect: closeAnd(() => navigate('/notes')) },
      { id: 'nav_rev', label: 'Review & Active Recall', group: 'Navigation', icon: RotateCcw, onSelect: closeAnd(() => navigate('/review')) },
      { id: 'nav_graph', label: 'Knowledge Graph', group: 'Navigation', icon: Network, onSelect: closeAnd(() => navigate('/graph')) },
      { id: 'nav_ana', label: 'Progress & Analytics', group: 'Navigation', icon: BarChart3, onSelect: closeAnd(() => navigate('/analytics')) },
      { id: 'nav_set', label: 'Settings & Firestore Sync', group: 'Navigation', icon: Settings, onSelect: closeAnd(() => navigate('/settings')) },
    ];

    const resItems: CommandItem[] = resources.map((r) => ({
      id: `res_${r.id}`,
      label: r.title,
      subtitle: `${r.platform.toUpperCase()} • ${r.category?.name || 'Uncategorized'}`,
      group: 'Resources',
      icon: BookOpen,
      onSelect: closeAnd(() => navigate(`/library?id=${r.id}`)),
    }));

    const noteItems: CommandItem[] = notes.map((n) => ({
      id: `note_${n.id}`,
      label: n.title,
      subtitle: n.tags.join(', ') || 'Personal Note',
      group: 'Notes',
      icon: StickyNote,
      onSelect: closeAnd(() => navigate('/notes')),
    }));

    const colItems: CommandItem[] = collections.map((c) => ({
      id: `col_${c.id}`,
      label: c.title,
      subtitle: `${c.resources_count || 0} resources`,
      group: 'Collections',
      icon: FolderKanban,
      onSelect: closeAnd(() => navigate('/collections')),
    }));

    return [...actions, ...nav, ...resItems, ...noteItems, ...colItems];
  }, [
    actualTheme,
    collections,
    navigate,
    notes,
    resources,
    setIsCommandPaletteOpen,
    setIsQuickSaveOpen,
    startTimer,
    toggleTheme,
  ]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return allItems.slice(0, 14);
    return allItems
      .filter(
        (item) =>
          item.label.toLowerCase().includes(q) ||
          item.subtitle?.toLowerCase().includes(q) ||
          item.group.toLowerCase().includes(q)
      )
      .slice(0, 16);
  }, [allItems, query]);

  useEffect(() => {
    setSelectedIndex(0);
  }, [query]);

  if (!isCommandPaletteOpen) return null;

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape') {
      setIsCommandPaletteOpen(false);
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      setSelectedIndex((prev) => (filtered.length ? (prev + 1) % filtered.length : 0));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSelectedIndex((prev) =>
        filtered.length ? (prev - 1 + filtered.length) % filtered.length : 0
      );
    } else if (e.key === 'Enter' && filtered[selectedIndex]) {
      e.preventDefault();
      filtered[selectedIndex].onSelect();
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center pt-[12vh] px-4 bg-black/50 backdrop-blur-sm animate-fade-in"
      onClick={() => setIsCommandPaletteOpen(false)}
    >
      <div
        className="w-full max-w-xl rounded-2xl bg-white dark:bg-charcoal-900 border border-slate-200 dark:border-slate-700/80 shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
        onKeyDown={handleKeyDown}
      >
        {/* Search Input */}
        <div className="flex items-center gap-3 px-4 py-3.5 border-b border-slate-200 dark:border-slate-800">
          <Search className="w-4 h-4 text-brand-500 flex-shrink-0" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Type a command, page, resource, or note..."
            className="flex-1 bg-transparent text-sm text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none"
          />
          <kbd className="text-[10px] px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 border border-slate-200 dark:border-slate-700">
            ESC
          </kbd>
        </div>

        {/* Results */}
        <div className="max-h-80 overflow-y-auto p-2 space-y-1">
          {filtered.length === 0 ? (
            <div className="py-8 text-center text-xs text-slate-500 dark:text-slate-400">
              No matching commands or resources found.
            </div>
          ) : (
            filtered.map((item, idx) => {
              const Icon = item.icon;
              const isSelected = idx === selectedIndex;
              return (
                <button
                  key={item.id}
                  onClick={item.onSelect}
                  onMouseEnter={() => setSelectedIndex(idx)}
                  className={`w-full flex items-center justify-between gap-3 px-3 py-2.5 rounded-xl text-left transition-colors ${
                    isSelected
                      ? 'bg-brand-600 text-white'
                      : 'text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800/70'
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <Icon
                      className={`w-4 h-4 flex-shrink-0 ${
                        isSelected ? 'text-white' : 'text-brand-500 dark:text-brand-400'
                      }`}
                    />
                    <div className="min-w-0">
                      <p className="text-xs font-medium truncate">{item.label}</p>
                      {item.subtitle && (
                        <p
                          className={`text-[11px] truncate ${
                            isSelected ? 'text-brand-100' : 'text-slate-500 dark:text-slate-400'
                          }`}
                        >
                          {item.subtitle}
                        </p>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center gap-2 flex-shrink-0">
                    <span
                      className={`text-[10px] px-1.5 py-0.5 rounded ${
                        isSelected
                          ? 'bg-white/20 text-white'
                          : 'bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400'
                      }`}
                    >
                      {item.group}
                    </span>
                    {isSelected && <CornerDownLeft className="w-3.5 h-3.5 text-white/80" />}
                  </div>
                </button>
              );
            })
          )}
        </div>

        {/* Footer */}
        <div className="px-4 py-2 border-t border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/40 flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400">
          <span className="flex items-center gap-1">
            <Sparkles className="w-3 h-3 text-brand-500" />
            <span>LearnVault Command Palette</span>
          </span>
          <span>↑↓ Navigate • ↵ Select</span>
        </div>
      </div>
    </div>
  );
}
