'use client';

import React, { useState } from 'react';
import {
  StickyNote,
  Plus,
  Search,
  Tag,
  Trash2,
  FileEdit,
  Sparkles,
  BookOpen,
  Code,
  CheckSquare,
  Zap,
  Eye,
  RotateCcw,
} from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { Note, StructuredReflection } from '@/types';

export default function NotesPage() {
  const { notes, resources, saveNote, deleteNote, updateRevision } = useApp();
  const [editorMode, setEditorMode] = useState<'write' | 'preview'>('write');

  const [activeNoteId, setActiveNoteId] = useState<string>(notes[0]?.id || '');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedTag, setSelectedTag] = useState<string>('all');

  // Edit State
  const activeNote = notes.find((n) => n.id === activeNoteId) || notes[0];

  const [title, setTitle] = useState(activeNote?.title || '');
  const [content, setContent] = useState(activeNote?.content || '');
  const [tagsInput, setTagsInput] = useState(activeNote?.tags?.join(', ') || '');
  const [isQuickNote, setIsQuickNote] = useState(activeNote?.is_quick_note || false);
  const [selectedResourceId, setSelectedResourceId] = useState(activeNote?.resource_id || '');

  // Structured Reflection
  const [showReflection, setShowReflection] = useState(Boolean(activeNote?.reflection));
  const [reflection, setReflection] = useState<StructuredReflection>(
    activeNote?.reflection || {
      whatLearned: '',
      importantConcepts: '',
      usefulCode: '',
      whereApply: '',
      whatNext: '',
      personalUnderstanding: '',
    }
  );

  // Sync active note changes to form
  const handleSelectNote = (n: Note) => {
    setActiveNoteId(n.id);
    setTitle(n.title);
    setContent(n.content);
    setTagsInput(n.tags?.join(', ') || '');
    setIsQuickNote(n.is_quick_note);
    setSelectedResourceId(n.resource_id || '');
    setShowReflection(Boolean(n.reflection));
    setReflection(
      n.reflection || {
        whatLearned: '',
        importantConcepts: '',
        usefulCode: '',
        whereApply: '',
        whatNext: '',
        personalUnderstanding: '',
      }
    );
  };

  const handleCreateNew = () => {
    const newNote = saveNote({
      title: 'Untitled Note',
      content: 'Write your notes or markdown here...',
      is_quick_note: false,
      tags: ['Technical'],
    });
    handleSelectNote(newNote);
  };

  const handleSave = () => {
    const tags = tagsInput
      .split(',')
      .map((t) => t.trim())
      .filter(Boolean);

    let resTitle = undefined;
    if (selectedResourceId) {
      const res = resources.find((r) => r.id === selectedResourceId);
      resTitle = res?.title;
    }

    saveNote({
      id: activeNote?.id,
      title: title.trim() || 'Untitled Note',
      content,
      tags,
      is_quick_note: isQuickNote,
      resource_id: selectedResourceId || undefined,
      resource_title: resTitle,
      reflection: showReflection ? reflection : undefined,
    });
  };

  // Collect all unique tags
  const allTags = Array.from(new Set(notes.flatMap((n) => n.tags || [])));

  // Filter notes
  const filteredNotes = notes.filter((n) => {
    if (selectedTag !== 'all' && !n.tags?.includes(selectedTag)) return false;
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const matchTitle = n.title.toLowerCase().includes(q);
      const matchContent = n.content.toLowerCase().includes(q);
      const matchTag = n.tags?.some((t) => t.toLowerCase().includes(q));
      if (!matchTitle && !matchContent && !matchTag) return false;
    }
    return true;
  });

  return (
    <div className="max-w-7xl mx-auto space-y-6 animate-fade-in pb-12">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white flex items-center gap-2">
            <StickyNote className="w-6 h-6 text-brand-400" />
            <span>Personal Notes & Knowledge Base</span>
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Capture technical insights, code snippets, and structured 6-step reflections
          </p>
        </div>

        <button
          onClick={handleCreateNew}
          className="px-4 py-2 rounded-xl bg-brand-600 hover:bg-brand-500 text-white text-xs font-medium flex items-center gap-1.5 shadow"
        >
          <Plus className="w-4 h-4" />
          <span>New Note</span>
        </button>
      </div>

      {/* Main Grid: Notes List & Editor */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left: Notes Navigation */}
        <div className="space-y-3">
          <div className="relative">
            <Search className="w-4 h-4 absolute left-3 top-3 text-slate-500 dark:text-slate-400 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search notes and code..."
              className="w-full pl-9 pr-3 py-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:border-brand-500"
            />
          </div>

          {/* Tags Filter */}
          {allTags.length > 0 && (
            <div className="flex flex-wrap gap-1.5 py-1">
              <button
                onClick={() => setSelectedTag('all')}
                className={`text-[11px] px-2.5 py-1 rounded-lg border transition-colors ${
                  selectedTag === 'all'
                    ? 'bg-brand-600 text-white border-brand-500'
                    : 'bg-white dark:bg-slate-900 text-slate-500 dark:text-slate-400 border-slate-200 dark:border-slate-800'
                }`}
              >
                All
              </button>
              {allTags.map((tag) => (
                <button
                  key={tag}
                  onClick={() => setSelectedTag(tag)}
                  className={`text-[11px] px-2.5 py-1 rounded-lg border transition-colors ${
                    selectedTag === tag
                      ? 'bg-brand-600 text-white border-brand-500'
                      : 'bg-white dark:bg-slate-900 text-slate-500 dark:text-slate-400 border-slate-200 dark:border-slate-800'
                  }`}
                >
                  #{tag}
                </button>
              ))}
            </div>
          )}

          {/* Note List */}
          <div className="space-y-2 max-h-[600px] overflow-y-auto">
            {filteredNotes.map((n) => {
              const isSelected = activeNote?.id === n.id;
              return (
                <div
                  key={n.id}
                  onClick={() => handleSelectNote(n)}
                  className={`p-3.5 rounded-xl border cursor-pointer transition-all ${
                    isSelected
                      ? 'bg-slate-800/90 border-brand-500/60 shadow'
                      : 'bg-slate-50 dark:bg-slate-900/60 border-slate-200 dark:border-slate-800/80 hover:bg-slate-100/70 dark:bg-slate-800/40'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <h4 className="text-xs font-semibold text-slate-900 dark:text-white truncate">{n.title}</h4>
                    {n.is_quick_note && (
                      <span className="text-[10px] px-1.5 py-0.5 rounded bg-amber-500/20 text-amber-300">
                        Quick
                      </span>
                    )}
                  </div>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 line-clamp-2 mt-1">
                    {n.content.replace(/^[#\s*`]+/gm, '')}
                  </p>
                  <div className="flex items-center justify-between text-[10px] text-slate-500 mt-2">
                    <span>
                      {new Date(n.updated_at).toLocaleDateString([], {
                        month: 'short',
                        day: 'numeric',
                      })}
                    </span>
                    {n.resource_title && (
                      <span className="truncate max-w-[120px] text-brand-400">
                        {n.resource_title}
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right (2 cols): Note Editor */}
        <div className="lg:col-span-2 space-y-4">
          {activeNote ? (
            <div className="p-6 rounded-2xl bg-white dark:bg-charcoal-900/80 shadow-sm dark:shadow-none border border-slate-200 dark:border-slate-800 space-y-4">
              {/* Title & Controls */}
              <div className="flex items-center justify-between gap-3">
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  onBlur={handleSave}
                  placeholder="Note title..."
                  className="text-lg font-bold text-slate-900 dark:text-white bg-transparent border-b border-transparent hover:border-slate-300 dark:border-slate-700 focus:border-brand-500 focus:outline-none flex-1 py-1"
                />

                <div className="flex items-center gap-2 flex-wrap">
                  <div className="flex rounded-lg bg-slate-100 dark:bg-slate-800 p-0.5 border border-slate-200 dark:border-slate-700 text-xs font-medium">
                    <button
                      type="button"
                      onClick={() => setEditorMode('write')}
                      className={`px-2.5 py-1 rounded-md flex items-center gap-1 ${
                        editorMode === 'write'
                          ? 'bg-brand-600 text-white'
                          : 'text-slate-600 dark:text-slate-400'
                      }`}
                    >
                      <FileEdit className="w-3 h-3" />
                      <span>Write</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setEditorMode('preview')}
                      className={`px-2.5 py-1 rounded-md flex items-center gap-1 ${
                        editorMode === 'preview'
                          ? 'bg-brand-600 text-white'
                          : 'text-slate-600 dark:text-slate-400'
                      }`}
                    >
                      <Eye className="w-3 h-3" />
                      <span>Preview</span>
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={() =>
                      updateRevision({
                        note_id: activeNote.id,
                        resource_id: selectedResourceId || undefined,
                        topic_title: title.trim() || activeNote.title,
                        interval_days: 1,
                        mastery_status: 'progressing',
                      })
                    }
                    className="px-2.5 py-1.5 rounded-lg text-xs font-medium border bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/30 hover:bg-emerald-500/20 flex items-center gap-1"
                    title="Add to Active Recall Flashcard Deck"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span className="hidden sm:inline">Flashcard</span>
                  </button>

                  <button
                    onClick={() => setShowReflection(!showReflection)}
                    className={`px-2.5 py-1.5 rounded-lg text-xs font-medium border transition-colors flex items-center gap-1 ${
                      showReflection
                        ? 'bg-violet-600 text-white border-violet-500'
                        : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 border-slate-300 dark:border-slate-700'
                    }`}
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                    <span className="hidden sm:inline">Reflection</span>
                  </button>

                  <button
                    onClick={() => {
                      deleteNote(activeNote.id);
                      if (notes.length > 1) {
                        handleSelectNote(notes[0]);
                      }
                    }}
                    className="p-2 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-rose-500/15 text-slate-500 dark:text-slate-400 hover:text-rose-500 dark:hover:text-rose-400"
                    title="Delete Note"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Resource Association & Tags */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-medium text-slate-500 dark:text-slate-400 mb-1">
                    Linked Resource (Optional)
                  </label>
                  <select
                    value={selectedResourceId}
                    onChange={(e) => {
                      setSelectedResourceId(e.target.value);
                      handleSave();
                    }}
                    className="w-full px-2.5 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-xs text-slate-900 dark:text-white focus:outline-none"
                  >
                    <option value="">-- Independent Note --</option>
                    {resources.map((r) => (
                      <option key={r.id} value={r.id}>
                        {r.title}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-medium text-slate-500 dark:text-slate-400 mb-1">
                    Tags (comma separated)
                  </label>
                  <input
                    type="text"
                    value={tagsInput}
                    onChange={(e) => setTagsInput(e.target.value)}
                    onBlur={handleSave}
                    placeholder="e.g. Distributed, Caching, Docker"
                    className="w-full px-2.5 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-xs text-slate-900 dark:text-white focus:outline-none"
                  />
                </div>
              </div>

              {/* Content Textarea or Live Markdown Preview */}
              {editorMode === 'write' ? (
                <div>
                  <textarea
                    value={content}
                    onChange={(e) => setContent(e.target.value)}
                    onBlur={handleSave}
                    rows={12}
                    placeholder="Supports Markdown: # Headings, - lists, ```code blocks```..."
                    className="w-full p-4 rounded-xl bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800 font-mono text-xs text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:border-brand-500 leading-relaxed"
                  />
                </div>
              ) : (
                <div className="w-full min-h-[260px] p-5 rounded-xl bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800 space-y-2.5 text-xs text-slate-700 dark:text-slate-200 leading-relaxed overflow-y-auto">
                  {content.split('\n').map((line, i) => {
                    if (line.startsWith('### ')) {
                      return (
                        <h4 key={i} className="text-sm font-bold text-slate-900 dark:text-white pt-1">
                          {line.slice(4)}
                        </h4>
                      );
                    }
                    if (line.startsWith('## ')) {
                      return (
                        <h3 key={i} className="text-base font-bold text-slate-900 dark:text-white pt-2">
                          {line.slice(3)}
                        </h3>
                      );
                    }
                    if (line.startsWith('# ')) {
                      return (
                        <h2 key={i} className="text-lg font-bold text-slate-900 dark:text-white pt-2 border-b border-slate-200 dark:border-slate-800 pb-1">
                          {line.slice(2)}
                        </h2>
                      );
                    }
                    if (line.startsWith('- [x] ') || line.startsWith('- [ ] ')) {
                      const checked = line.startsWith('- [x] ');
                      return (
                        <div key={i} className="flex items-center gap-2 pl-1">
                          <input type="checkbox" checked={checked} readOnly className="rounded" />
                          <span className={checked ? 'line-through text-slate-400' : ''}>
                            {line.slice(6)}
                          </span>
                        </div>
                      );
                    }
                    if (line.startsWith('- ') || line.startsWith('* ')) {
                      return (
                        <div key={i} className="flex items-start gap-2 pl-2">
                          <span className="text-brand-500">•</span>
                          <span>{line.slice(2)}</span>
                        </div>
                      );
                    }
                    if (line.startsWith('> ')) {
                      return (
                        <blockquote key={i} className="pl-3 border-l-2 border-brand-500 italic text-slate-500 dark:text-slate-400">
                          {line.slice(2)}
                        </blockquote>
                      );
                    }
                    if (line.startsWith('```')) {
                      return (
                        <div key={i} className="text-[10px] font-mono uppercase tracking-wider text-brand-500 pt-1">
                          {line.replace(/```/g, '') || 'code'}
                        </div>
                      );
                    }
                    if (!line.trim()) return <div key={i} className="h-1.5" />;
                    return (
                      <p key={i} className="whitespace-pre-wrap">
                        {line}
                      </p>
                    );
                  })}
                </div>
              )}

              {/* Structured Reflection Section (Section 11) */}
              {showReflection && (
                <div className="p-4 rounded-xl bg-brand-50/70 dark:bg-brand-950/20 border border-brand-200 dark:border-brand-500/30 space-y-3">
                  <div className="flex items-center gap-2 text-brand-600 dark:text-brand-300 font-semibold text-xs">
                    <Sparkles className="w-4 h-4 text-brand-400" />
                    <span>6-Step Completed Learning Reflection</span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[11px] text-slate-500 dark:text-slate-400 mb-1">
                        1. What did I learn?
                      </label>
                      <input
                        type="text"
                        value={reflection.whatLearned}
                        onChange={(e) =>
                          setReflection({ ...reflection, whatLearned: e.target.value })
                        }
                        onBlur={handleSave}
                        className="w-full px-2.5 py-1.5 rounded bg-slate-100 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-xs text-slate-900 dark:text-white focus:outline-none"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] text-slate-500 dark:text-slate-400 mb-1">
                        2. Important concepts
                      </label>
                      <input
                        type="text"
                        value={reflection.importantConcepts}
                        onChange={(e) =>
                          setReflection({ ...reflection, importantConcepts: e.target.value })
                        }
                        onBlur={handleSave}
                        className="w-full px-2.5 py-1.5 rounded bg-slate-100 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-xs text-slate-900 dark:text-white focus:outline-none"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] text-slate-500 dark:text-slate-400 mb-1">
                        3. Useful code or examples
                      </label>
                      <input
                        type="text"
                        value={reflection.usefulCode || ''}
                        onChange={(e) =>
                          setReflection({ ...reflection, usefulCode: e.target.value })
                        }
                        onBlur={handleSave}
                        className="w-full px-2.5 py-1.5 rounded bg-slate-100 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-xs text-slate-900 dark:text-white focus:outline-none"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] text-slate-500 dark:text-slate-400 mb-1">
                        4. Where can I apply this?
                      </label>
                      <input
                        type="text"
                        value={reflection.whereApply}
                        onChange={(e) =>
                          setReflection({ ...reflection, whereApply: e.target.value })
                        }
                        onBlur={handleSave}
                        className="w-full px-2.5 py-1.5 rounded bg-slate-100 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-xs text-slate-900 dark:text-white focus:outline-none"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] text-slate-500 dark:text-slate-400 mb-1">
                        5. What should I learn next?
                      </label>
                      <input
                        type="text"
                        value={reflection.whatNext}
                        onChange={(e) =>
                          setReflection({ ...reflection, whatNext: e.target.value })
                        }
                        onBlur={handleSave}
                        className="w-full px-2.5 py-1.5 rounded bg-slate-100 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-xs text-slate-900 dark:text-white focus:outline-none"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] text-slate-500 dark:text-slate-400 mb-1">
                        6. My personal understanding
                      </label>
                      <input
                        type="text"
                        value={reflection.personalUnderstanding}
                        onChange={(e) =>
                          setReflection({
                            ...reflection,
                            personalUnderstanding: e.target.value,
                          })
                        }
                        onBlur={handleSave}
                        className="w-full px-2.5 py-1.5 rounded bg-slate-100 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-xs text-slate-900 dark:text-white focus:outline-none"
                      />
                    </div>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="p-12 text-center text-xs text-slate-500 dark:text-slate-400">
              Select or create a note to edit.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
