import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  FolderKanban,
  Plus,
  Bookmark,
  Trash2,
  ExternalLink,
  ChevronRight,
  Layers,
  Sparkles,
  BookOpen,
} from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { Collection, Resource } from '@/types';

export default function CollectionsPage() {
  const { collections, resources, saveCollection, deleteCollection, toggleResourceInCollection } =
    useApp();

  const [activeCollectionId, setActiveCollectionId] = useState<string>(
    collections[0]?.id || ''
  );
  const [isCreating, setIsCreating] = useState(false);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [color, setColor] = useState('#6366F1');

  const activeCollection = collections.find((c) => c.id === activeCollectionId) || collections[0];

  const collectionResources = activeCollection
    ? resources.filter((r) => activeCollection.resource_ids?.includes(r.id))
    : [];

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    const newCol = saveCollection({
      title: title.trim(),
      description: description.trim(),
      color,
      resource_ids: [],
    });
    setTitle('');
    setDescription('');
    setIsCreating(false);
    setActiveCollectionId(newCol.id);
  };

  return (
    <div className="max-w-7xl mx-auto space-y-6 animate-fade-in pb-12">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white flex items-center gap-2">
            <FolderKanban className="w-6 h-6 text-brand-400" />
            <span>Collections</span>
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Group technical resources into structured learning paths and topics
          </p>
        </div>

        <button
          onClick={() => setIsCreating(true)}
          className="px-4 py-2 rounded-xl bg-brand-600 hover:bg-brand-500 text-white text-xs font-medium flex items-center gap-1.5 shadow"
        >
          <Plus className="w-4 h-4" />
          <span>New Collection</span>
        </button>
      </div>

      {/* New Collection Modal */}
      {isCreating && (
        <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 space-y-4">
          <h3 className="text-sm font-semibold text-slate-900 dark:text-white">Create New Collection</h3>
          <form onSubmit={handleCreate} className="space-y-3">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="sm:col-span-2">
                <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                  Collection Name
                </label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. Learn AI Agents, React 19 Mastery..."
                  className="w-full px-3 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-brand-500"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">Theme Color</label>
                <input
                  type="color"
                  value={color}
                  onChange={(e) => setColor(e.target.value)}
                  className="w-full h-9 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 cursor-pointer"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                Description & Learning Goal
              </label>
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Target outcomes, milestones, syllabus..."
                rows={2}
                className="w-full px-3 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-brand-500"
              />
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setIsCreating(false)}
                className="px-3 py-1.5 rounded-xl text-xs text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:text-white"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-1.5 rounded-xl bg-brand-600 hover:bg-brand-500 text-white text-xs font-medium"
              >
                Create Collection
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Main Grid: Collections Sidebar & Resources in active collection */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Left: Collections List */}
        <div className="space-y-2.5">
          <h3 className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider px-1">
            Your Learning Paths ({collections.length})
          </h3>
          {collections.map((col) => {
            const isSelected = activeCollection?.id === col.id;
            return (
              <div
                key={col.id}
                onClick={() => setActiveCollectionId(col.id)}
                className={`p-4 rounded-xl border cursor-pointer transition-all flex items-center justify-between ${
                  isSelected
                    ? 'bg-slate-100 dark:bg-slate-800/80 border-brand-500/60 shadow'
                    : 'bg-slate-50 dark:bg-slate-900/60 border-slate-200 dark:border-slate-800/80 hover:bg-slate-100/70 dark:bg-slate-800/40'
                }`}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div
                    className="w-3 h-3 rounded-full flex-shrink-0"
                    style={{ backgroundColor: col.color || '#6366F1' }}
                  />
                  <div className="min-w-0">
                    <h4 className="text-xs font-semibold text-slate-900 dark:text-white truncate">{col.title}</h4>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 line-clamp-1">{col.description}</p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <span className="text-xs px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                    {col.resources_count || 0}
                  </span>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      deleteCollection(col.id);
                    }}
                    className="p-1 text-slate-500 hover:text-rose-400"
                    title="Delete collection"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        {/* Right: Active Collection Details & Manage Resources */}
        <div className="md:col-span-2 space-y-4">
          {activeCollection ? (
            <div className="p-6 rounded-2xl bg-white dark:bg-charcoal-900/80 shadow-sm dark:shadow-none border border-slate-200 dark:border-slate-800 space-y-4">
              <div className="flex items-start justify-between">
                <div>
                  <div className="flex items-center gap-2">
                    <span
                      className="w-3.5 h-3.5 rounded-full"
                      style={{ backgroundColor: activeCollection.color }}
                    />
                    <h2 className="text-lg font-bold text-slate-900 dark:text-white">{activeCollection.title}</h2>
                  </div>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                    {activeCollection.description || 'Custom learning collection'}
                  </p>
                </div>

                <span className="text-xs px-3 py-1 rounded-full bg-brand-500/20 text-brand-300 border border-brand-500/30">
                  {collectionResources.length} items curated
                </span>
              </div>

              {/* Items in this collection */}
              <div className="pt-2">
                <h4 className="text-xs font-semibold text-slate-600 dark:text-slate-300 mb-2">
                  Resources in this collection
                </h4>
                {collectionResources.length === 0 ? (
                  <div className="p-8 text-center border border-dashed border-slate-200 dark:border-slate-800 rounded-xl">
                    <Bookmark className="w-8 h-8 text-slate-600 mx-auto mb-2" />
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      No resources in this collection yet. Check below to add from your library.
                    </p>
                  </div>
                ) : (
                  <div className="divide-y divide-slate-800">
                    {collectionResources.map((res) => (
                      <div
                        key={res.id}
                        className="py-3 flex items-center justify-between gap-3"
                      >
                        <div className="min-w-0">
                          <a
                            href={res.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-xs font-medium text-slate-900 dark:text-white hover:text-brand-300 truncate flex items-center gap-1.5"
                          >
                            <span>{res.title}</span>
                            <ExternalLink className="w-3 h-3 text-slate-500 dark:text-slate-400" />
                          </a>
                          <p className="text-[11px] text-slate-500">
                            {res.platform} • {res.status}
                          </p>
                        </div>

                        <button
                          onClick={() => toggleResourceInCollection(activeCollection.id, res.id)}
                          className="text-xs text-rose-400 hover:underline"
                        >
                          Remove
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Add more from vault */}
              <div className="pt-4 border-t border-slate-200 dark:border-slate-800">
                <h4 className="text-xs font-semibold text-slate-600 dark:text-slate-300 mb-2">
                  Add more resources to this collection:
                </h4>
                <div className="max-h-48 overflow-y-auto divide-y divide-slate-800/60 rounded-xl bg-slate-50 dark:bg-slate-950/40 p-2 border border-slate-200 dark:border-slate-800">
                  {resources
                    .filter((r) => !activeCollection.resource_ids?.includes(r.id))
                    .map((r) => (
                      <div
                        key={r.id}
                        className="py-2 px-2 flex items-center justify-between hover:bg-slate-850 rounded"
                      >
                        <span className="text-xs text-slate-600 dark:text-slate-300 truncate max-w-sm">
                          {r.title}
                        </span>
                        <button
                          onClick={() => toggleResourceInCollection(activeCollection.id, r.id)}
                          className="px-2.5 py-1 rounded bg-brand-600/15 dark:bg-brand-600/30 hover:bg-brand-600 text-brand-600 dark:text-brand-300 hover:text-white text-[11px] font-medium"
                        >
                          + Add
                        </button>
                      </div>
                    ))}
                </div>
              </div>
            </div>
          ) : (
            <div className="p-8 text-center text-xs text-slate-500 dark:text-slate-400">
              Select or create a collection.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
