import React, { useState, useMemo, Suspense } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import {
  Search,
  Filter,
  LayoutGrid,
  List as ListIcon,
  Plus,
  ExternalLink,
  Play,
  Calendar,
  Clock,
  Trash2,
  Edit2,
  Archive,
  BookOpen,
  Sparkles,
  Tag,
  CheckCircle,
  FileText,
  RotateCcw,
} from 'lucide-react';
import { useApp } from '@/context/AppContext';
import {
  getPlatformInfo,
  getPriorityBadge,
  getStatusBadge,
  formatMinutes,
} from '@/lib/utils';
import { Platform, Priority, Resource, ResourceStatus } from '@/types';
import { TimerModal } from '@/components/timer/TimerModal';

function LibraryContent() {
  const [searchParams] = useSearchParams();
  const initialStatus = searchParams.get('status') || 'all';

  const {
    resources,
    categories,
    deleteResource,
    saveResource,
    setIsQuickSaveOpen,
    startTimer,
    saveNote,
  } = useApp();

  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedPlatform, setSelectedPlatform] = useState<string>('all');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [selectedStatus, setSelectedStatus] = useState<string>(initialStatus);
  const [selectedPriority, setSelectedPriority] = useState<string>('all');
  const [sortBy, setSortBy] = useState<string>('recently_saved');
  const [showArchived, setShowArchived] = useState(false);

  // Edit Resource Modal State
  const [editingResource, setEditingResource] = useState<Resource | null>(null);
  const [timerResource, setTimerResource] = useState<Resource | null>(null);

  // Filter & Sort Logic
  const filteredResources = useMemo(() => {
    return resources
      .filter((r) => {
        if (!showArchived && r.is_archived) return false;
        if (showArchived && !r.is_archived) return false;

        // Status filter
        if (selectedStatus !== 'all' && r.status !== selectedStatus) return false;

        // Platform filter
        if (selectedPlatform !== 'all' && r.platform !== selectedPlatform) return false;

        // Category filter
        if (selectedCategory !== 'all' && r.category_id !== selectedCategory) return false;

        // Priority filter
        if (selectedPriority !== 'all' && r.priority !== selectedPriority) return false;

        // Search filter
        if (searchQuery.trim()) {
          const q = searchQuery.toLowerCase();
          const matchTitle = r.title.toLowerCase().includes(q);
          const matchDesc = r.description?.toLowerCase().includes(q);
          const matchWhy = r.why_saved?.toLowerCase().includes(q);
          const matchUrl = r.url.toLowerCase().includes(q);
          const matchCat = r.category?.name.toLowerCase().includes(q);
          const matchTag = r.tags?.some((t) => t.toLowerCase().includes(q));
          if (!matchTitle && !matchDesc && !matchWhy && !matchUrl && !matchCat && !matchTag) {
            return false;
          }
        }

        return true;
      })
      .sort((a, b) => {
        if (sortBy === 'recently_saved') {
          return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
        }
        if (sortBy === 'oldest_saved') {
          return new Date(a.created_at).getTime() - new Date(b.created_at).getTime();
        }
        if (sortBy === 'highest_priority') {
          const priorityScore: Record<string, number> = {
            urgent: 4,
            high: 3,
            medium: 2,
            low: 1,
          };
          return (priorityScore[b.priority] || 0) - (priorityScore[a.priority] || 0);
        }
        if (sortBy === 'scheduled_date') {
          if (!a.scheduled_date) return 1;
          if (!b.scheduled_date) return -1;
          return a.scheduled_date.localeCompare(b.scheduled_date);
        }
        if (sortBy === 'alphabetical') {
          return a.title.localeCompare(b.title);
        }
        return 0;
      });
  }, [
    resources,
    showArchived,
    selectedStatus,
    selectedPlatform,
    selectedCategory,
    selectedPriority,
    searchQuery,
    sortBy,
  ]);

  const handleStatusChange = (resource: Resource, newStatus: ResourceStatus) => {
    saveResource({
      ...resource,
      status: newStatus,
      completed_at: newStatus === 'completed' ? new Date().toISOString() : resource.completed_at,
    });
  };

  const handleToggleArchive = (resource: Resource) => {
    saveResource({
      ...resource,
      is_archived: !resource.is_archived,
    });
  };

  const handleCreateReflectionNote = (resource: Resource) => {
    saveNote({
      title: `Learning Reflection: ${resource.title}`,
      resource_id: resource.id,
      resource_title: resource.title,
      is_quick_note: false,
      tags: resource.tags || ['Reflection'],
      content: `## Reflection on ${resource.title}\n\nPlatform: ${resource.platform}\nURL: ${resource.url}\n\n### Key Learnings\n- `,
    });
  };

  return (
    <div className="max-w-7xl mx-auto space-y-6 animate-fade-in pb-12">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white flex items-center gap-2">
            <BookOpen className="w-6 h-6 text-brand-400" />
            <span>Learning Library</span>
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Browse, filter, and master your technical resources ({filteredResources.length} total)
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          {/* View toggle */}
          <div className="flex rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-0.5">
            <button
              onClick={() => setViewMode('grid')}
              className={`p-1.5 rounded-lg ${
                viewMode === 'grid' ? 'bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-white' : 'text-slate-500 dark:text-slate-400'
              }`}
              title="Grid View"
            >
              <LayoutGrid className="w-4 h-4" />
            </button>
            <button
              onClick={() => setViewMode('list')}
              className={`p-1.5 rounded-lg ${
                viewMode === 'list' ? 'bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-white' : 'text-slate-500 dark:text-slate-400'
              }`}
              title="List View"
            >
              <ListIcon className="w-4 h-4" />
            </button>
          </div>

          <button
            onClick={() => setShowArchived(!showArchived)}
            className={`px-3 py-2 rounded-xl text-xs font-medium border transition-colors ${
              showArchived
                ? 'bg-amber-500/20 text-amber-300 border-amber-500/40'
                : 'bg-white dark:bg-slate-900 text-slate-500 dark:text-slate-400 border-slate-200 dark:border-slate-800 hover:text-slate-900 dark:text-white'
            }`}
          >
            <Archive className="w-3.5 h-3.5 inline mr-1" />
            <span>{showArchived ? 'Viewing Archive' : 'Archive'}</span>
          </button>

          <button
            onClick={() => setIsQuickSaveOpen(true)}
            className="px-4 py-2 rounded-xl bg-brand-600 hover:bg-brand-500 text-white text-xs font-medium flex items-center gap-1.5 shadow"
          >
            <Plus className="w-4 h-4" />
            <span>Add Resource</span>
          </button>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="p-4 rounded-2xl bg-white dark:bg-charcoal-900/80 shadow-sm dark:shadow-none border border-slate-200 dark:border-slate-800 space-y-3">
        {/* Search input */}
        <div className="relative">
          <Search className="w-4 h-4 absolute left-3 top-3 text-slate-500 dark:text-slate-400 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by title, description, URL, tag, or concept..."
            className="w-full pl-9 pr-3 py-2 rounded-xl bg-slate-100 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700/80 text-xs text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:border-brand-500"
          />
        </div>

        {/* Filter dropdowns */}
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
          {/* Status */}
          <select
            value={selectedStatus}
            onChange={(e) => setSelectedStatus(e.target.value)}
            className="px-2.5 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700/80 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-brand-500"
          >
            <option value="all">All Statuses</option>
            <option value="to_watch">To Watch</option>
            <option value="in_progress">In Progress</option>
            <option value="completed">Completed</option>
            <option value="on_hold">On Hold</option>
          </select>

          {/* Platform */}
          <select
            value={selectedPlatform}
            onChange={(e) => setSelectedPlatform(e.target.value)}
            className="px-2.5 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700/80 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-brand-500"
          >
            <option value="all">All Platforms</option>
            <option value="youtube">YouTube</option>
            <option value="instagram">Instagram</option>
            <option value="linkedin">LinkedIn</option>
            <option value="facebook">Facebook</option>
            <option value="twitter">X / Twitter</option>
            <option value="github">GitHub</option>
            <option value="blog">Blog / Article</option>
            <option value="documentation">Documentation</option>
            <option value="other">Other</option>
          </select>

          {/* Category */}
          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="px-2.5 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700/80 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-brand-500"
          >
            <option value="all">All Categories</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>

          {/* Priority */}
          <select
            value={selectedPriority}
            onChange={(e) => setSelectedPriority(e.target.value)}
            className="px-2.5 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700/80 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-brand-500"
          >
            <option value="all">All Priorities</option>
            <option value="urgent">Urgent</option>
            <option value="high">High</option>
            <option value="medium">Medium</option>
            <option value="low">Low</option>
          </select>

          {/* Sort */}
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="px-2.5 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700/80 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-brand-500 col-span-2 sm:col-span-1"
          >
            <option value="recently_saved">Recently Saved</option>
            <option value="oldest_saved">Oldest Saved</option>
            <option value="highest_priority">Highest Priority</option>
            <option value="scheduled_date">Scheduled Date</option>
            <option value="alphabetical">Alphabetical</option>
          </select>
        </div>
      </div>

      {/* Empty State */}
      {filteredResources.length === 0 && (
        <div className="p-12 text-center rounded-2xl bg-slate-50 dark:bg-slate-900/60 border border-dashed border-slate-200 dark:border-slate-800">
          <BookOpen className="w-10 h-10 text-slate-600 mx-auto mb-3" />
          <h3 className="text-sm font-semibold text-slate-900 dark:text-white">No resources found</h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 max-w-sm mx-auto">
            Try adjusting your search query, status filters, or capture a new technical link.
          </p>
          <button
            onClick={() => setIsQuickSaveOpen(true)}
            className="mt-4 px-4 py-2 rounded-xl bg-brand-600 hover:bg-brand-500 text-white text-xs font-medium inline-flex items-center gap-1.5"
          >
            <Plus className="w-4 h-4" />
            <span>Quick Save Now</span>
          </button>
        </div>
      )}

      {/* Grid View */}
      {viewMode === 'grid' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredResources.map((res) => {
            const plat = getPlatformInfo(res.platform);
            const priorityBadge = getPriorityBadge(res.priority);
            const statusBadge = getStatusBadge(res.status);

            return (
              <div
                key={res.id}
                className="rounded-2xl bg-white dark:bg-charcoal-900/80 shadow-sm dark:shadow-none border border-slate-200 dark:border-slate-800/80 hover:border-slate-300 dark:border-slate-700 transition-all flex flex-col justify-between overflow-hidden group shadow-lg"
              >
                <div>
                  {/* Thumbnail Banner */}
                  {res.thumbnail_url && (
                    <div className="h-36 w-full relative overflow-hidden bg-slate-50 dark:bg-slate-950">
                      <img
                        src={res.thumbnail_url}
                        alt={res.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                        onError={(e) => {
                          (e.target as HTMLElement).style.display = 'none';
                        }}
                      />
                      <div className="absolute top-2 left-2 flex gap-1.5">
                        <span className={`text-[10px] px-2 py-0.5 rounded-full font-medium backdrop-blur-md border ${plat.badge}`}>
                          {plat.label}
                        </span>
                      </div>
                    </div>
                  )}

                  {/* Body */}
                  <div className="p-4 space-y-2.5">
                    {!res.thumbnail_url && (
                      <div className="flex items-center justify-between">
                        <span className={`text-[10px] px-2 py-0.5 rounded border ${plat.badge}`}>
                          {plat.label}
                        </span>
                        <span className={`text-[10px] px-2 py-0.5 rounded border ${priorityBadge.class}`}>
                          {priorityBadge.label}
                        </span>
                      </div>
                    )}

                    <div className="flex items-start justify-between gap-2">
                      <h3 className="text-sm font-semibold text-slate-900 dark:text-white group-hover:text-brand-300 transition-colors line-clamp-2">
                        {res.title}
                      </h3>
                      <a
                        href={res.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:text-white p-1"
                        title="Open external URL"
                      >
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                    </div>

                    {res.description && (
                      <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-2">
                        {res.description}
                      </p>
                    )}

                    {res.why_saved && (
                      <p className="text-[11px] text-brand-300/90 italic bg-brand-950/30 p-2 rounded-lg border border-brand-500/20 line-clamp-2">
                        💡 &quot;{res.why_saved}&quot;
                      </p>
                    )}

                    {/* Metadata chips */}
                    <div className="flex flex-wrap items-center gap-1.5 pt-1">
                      {res.category && (
                        <span className="text-[10px] px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700/60 font-medium">
                          {res.category.name}
                        </span>
                      )}
                      {res.tags?.map((tag) => (
                        <span
                          key={tag}
                          className="text-[10px] px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800/60 text-slate-500 dark:text-slate-400 border border-slate-200 dark:border-slate-700/40"
                        >
                          #{tag}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Footer Controls */}
                <div className="p-4 pt-3 border-t border-slate-200 dark:border-slate-800/80 bg-slate-950/30 flex items-center justify-between gap-2">
                  {/* Status Dropdown */}
                  <select
                    value={res.status}
                    onChange={(e) => handleStatusChange(res, e.target.value as ResourceStatus)}
                    className="text-[11px] px-2 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-slate-600 dark:text-slate-300 focus:outline-none"
                  >
                    <option value="to_watch">To Watch</option>
                    <option value="in_progress">In Progress</option>
                    <option value="completed">Completed</option>
                    <option value="on_hold">On Hold</option>
                  </select>

                  <div className="flex items-center gap-1.5">
                    {/* Start timer */}
                    <button
                      onClick={() => {
                        setTimerResource(res);
                        startTimer(res.id, res.title);
                      }}
                      className="p-1.5 rounded-lg bg-brand-600/20 hover:bg-brand-600/30 text-brand-300"
                      title="Start Timer for this item"
                    >
                      <Play className="w-3.5 h-3.5 fill-brand-300" />
                    </button>

                    {/* Reflection note */}
                    <button
                      onClick={() => handleCreateReflectionNote(res)}
                      className="p-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-700 text-slate-600 dark:text-slate-300"
                      title="Write Learning Note"
                    >
                      <FileText className="w-3.5 h-3.5" />
                    </button>

                    {/* Archive */}
                    <button
                      onClick={() => handleToggleArchive(res)}
                      className="p-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-700 text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:text-white"
                      title={res.is_archived ? 'Unarchive' : 'Archive'}
                    >
                      <Archive className="w-3.5 h-3.5" />
                    </button>

                    {/* Delete */}
                    <button
                      onClick={() => deleteResource(res.id)}
                      className="p-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-rose-900/40 text-slate-400 hover:text-rose-400"
                      title="Delete"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        /* List View */
        <div className="rounded-2xl bg-white dark:bg-charcoal-900/80 shadow-sm dark:shadow-none border border-slate-200 dark:border-slate-800 divide-y divide-slate-800/80 overflow-hidden">
          {filteredResources.map((res) => {
            const plat = getPlatformInfo(res.platform);
            const priorityBadge = getPriorityBadge(res.priority);
            const statusBadge = getStatusBadge(res.status);

            return (
              <div
                key={res.id}
                className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-slate-800/30 transition-colors"
              >
                <div className="flex items-start gap-3 min-w-0">
                  <span className={`text-[10px] px-2 py-0.5 rounded border mt-0.5 ${plat.badge}`}>
                    {plat.label}
                  </span>
                  <div className="min-w-0 space-y-1">
                    <a
                      href={res.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-xs font-semibold text-slate-900 dark:text-white hover:text-brand-300 flex items-center gap-1.5"
                    >
                      <span className="truncate">{res.title}</span>
                      <ExternalLink className="w-3.5 h-3.5 text-slate-500 dark:text-slate-400 flex-shrink-0" />
                    </a>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 line-clamp-1">
                      {res.category?.name || 'Uncategorized'} • {res.description || res.why_saved}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2 self-end sm:self-center">
                  <span className={`text-[10px] px-2 py-0.5 rounded border ${priorityBadge.class}`}>
                    {priorityBadge.label}
                  </span>
                  <select
                    value={res.status}
                    onChange={(e) => handleStatusChange(res, e.target.value as ResourceStatus)}
                    className="text-[11px] px-2 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-slate-600 dark:text-slate-300 focus:outline-none"
                  >
                    <option value="to_watch">To Watch</option>
                    <option value="in_progress">In Progress</option>
                    <option value="completed">Completed</option>
                    <option value="on_hold">On Hold</option>
                  </select>

                  <button
                    onClick={() => startTimer(res.id, res.title)}
                    className="p-1.5 rounded-lg bg-brand-600/20 hover:bg-brand-600/30 text-brand-300"
                    title="Start Timer"
                  >
                    <Play className="w-3.5 h-3.5 fill-brand-300" />
                  </button>

                  <button
                    onClick={() => deleteResource(res.id)}
                    className="p-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-rose-900/40 text-slate-400 hover:text-rose-400"
                    title="Delete"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default function LibraryPage() {
  return (
    <Suspense fallback={<div className="p-8 text-center text-xs text-slate-500 dark:text-slate-400">Loading library...</div>}>
      <LibraryContent />
    </Suspense>
  );
}
