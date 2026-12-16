import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { extractMetadataClient } from '@/lib/metadata';
import {
  X,
  Sparkles,
  Link as LinkIcon,
  AlertTriangle,
  ExternalLink,
  Check,
  Loader2,
  Clock,
  Calendar,
  Tag,
  Zap,
} from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { store } from '@/lib/store';
import { detectPlatform, getPlatformInfo } from '@/lib/utils';
import { Platform, Priority, Resource } from '@/types';

export function QuickSaveModal() {
  const navigate = useNavigate();
  const { isQuickSaveOpen, setIsQuickSaveOpen, categories, saveResource, addToast } = useApp();

  const [mode, setMode] = useState<'detailed' | 'fast'>('detailed');
  const [url, setUrl] = useState('');
  const [title, setTitle] = useState('');
  const [platform, setPlatform] = useState<Platform>('other');
  const [description, setDescription] = useState('');
  const [thumbnailUrl, setThumbnailUrl] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [tagsInput, setTagsInput] = useState('');
  const [priority, setPriority] = useState<Priority>('medium');
  const [whySaved, setWhySaved] = useState('');
  const [scheduledDate, setScheduledDate] = useState('');
  const [estimatedDuration, setEstimatedDuration] = useState(25);

  const [isExtracting, setIsExtracting] = useState(false);
  const [extractMessage, setExtractMessage] = useState('');
  const [duplicateWarning, setDuplicateWarning] = useState<Resource | null>(null);

  useEffect(() => {
    if (categories.length > 0 && !categoryId) {
      setCategoryId(categories[0].id);
    }
  }, [categories, categoryId]);

  // Handle URL change & detection
  const handleUrlChange = async (val: string) => {
    setUrl(val);
    if (!val.trim()) {
      setDuplicateWarning(null);
      return;
    }

    // Check duplicate
    const existing = store.findDuplicateUrl(val);
    if (existing) {
      setDuplicateWarning(existing);
    } else {
      setDuplicateWarning(null);
    }

    const detected = detectPlatform(val);
    setPlatform(detected);
  };

  // Extract Metadata directly on client (No Node server needed)
  const handleExtractMetadata = async () => {
    if (!url.trim()) return;
    setIsExtracting(true);
    setExtractMessage('');

    try {
      const data = await extractMetadataClient(url);

      if (data.title && !title) {
        setTitle(data.title);
      }
      if (data.description && !description) {
        setDescription(data.description);
      }
      if (data.thumbnail_url) {
        setThumbnailUrl(data.thumbnail_url);
      }
      if (data.platform) {
        setPlatform(data.platform);
      }

      if (data.message) {
        setExtractMessage(data.message);
      } else if (data.success) {
        setExtractMessage('Metadata automatically imported.');
      }
    } catch {
      setExtractMessage('Could not extract preview; you can customize title and details.');
    } finally {
      setIsExtracting(false);
    }
  };

  const resetForm = () => {
    setUrl('');
    setTitle('');
    setDescription('');
    setThumbnailUrl('');
    setTagsInput('');
    setWhySaved('');
    setScheduledDate('');
    setEstimatedDuration(25);
    setPriority('medium');
    setDuplicateWarning(null);
    setExtractMessage('');
  };

  const handleClose = () => {
    setIsQuickSaveOpen(false);
    resetForm();
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!url.trim()) return;

    const tags = tagsInput
      .split(',')
      .map((t) => t.trim())
      .filter(Boolean);

    const resourceData = {
      url: url.trim(),
      title: title.trim() || url.trim(),
      platform,
      description: description.trim() || undefined,
      thumbnail_url: thumbnailUrl.trim() || undefined,
      category_id: categoryId || undefined,
      tags: tags.length ? tags : ['General'],
      priority,
      status: 'to_watch' as const,
      why_saved: whySaved.trim() || undefined,
      scheduled_date: scheduledDate || undefined,
      estimated_duration_minutes: Number(estimatedDuration) || 20,
    };

    saveResource(resourceData);
    handleClose();
  };

  if (!isQuickSaveOpen) return null;

  const platformInfo = getPlatformInfo(platform);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm animate-fade-in">
      <div className="bg-white dark:bg-charcoal-900 shadow-sm dark:shadow-none border border-slate-200 dark:border-slate-700/80 rounded-2xl w-full max-w-2xl shadow-2xl overflow-hidden flex flex-col max-h-[92vh]">
        {/* Modal Header */}
        <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-brand-500/20 text-brand-400">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-semibold text-slate-900 dark:text-white">Save Resource to LearnVault</h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">Capture technical links, videos, and documentation</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {/* Mode switch */}
            <div className="flex rounded-lg bg-slate-100 dark:bg-slate-800/80 p-0.5 border border-slate-200 dark:border-slate-700/60 text-xs font-medium">
              <button
                type="button"
                onClick={() => setMode('detailed')}
                className={`px-2.5 py-1 rounded-md transition-colors ${
                  mode === 'detailed' ? 'bg-brand-600 text-white shadow' : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                Detailed
              </button>
              <button
                type="button"
                onClick={() => setMode('fast')}
                className={`px-2.5 py-1 rounded-md transition-colors flex items-center gap-1 ${
                  mode === 'fast' ? 'bg-brand-600 text-white shadow' : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                <Zap className="w-3 h-3 text-amber-400" />
                <span>Fast Save</span>
              </button>
            </div>

            <button
              onClick={handleClose}
              className="p-1.5 rounded-lg text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:text-white hover:bg-slate-100 dark:bg-slate-800"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Modal Body */}
        <form onSubmit={handleSubmit} className="p-6 overflow-y-auto space-y-4 flex-1">
          {/* Duplicate Warning Alert */}
          {duplicateWarning && (
            <div className="p-3.5 rounded-xl bg-amber-500/10 border border-amber-500/30 flex items-start gap-3">
              <AlertTriangle className="w-5 h-5 text-amber-400 flex-shrink-0 mt-0.5" />
              <div className="flex-1 text-xs">
                <p className="font-semibold text-amber-300">Duplicate URL Detected</p>
                <p className="text-slate-600 dark:text-slate-300 mt-0.5">
                  This link is already in your vault as &quot;{duplicateWarning.title}&quot;.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    handleClose();
                    navigate(`/library?id=${duplicateWarning.id}`);
                  }}
                  className="mt-2 text-brand-400 hover:underline flex items-center gap-1 font-medium"
                >
                  <span>Open Existing Resource</span>
                  <ExternalLink className="w-3 h-3" />
                </button>
              </div>
            </div>
          )}

          {/* URL Input & Auto-Extract Button */}
          <div>
            <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1.5">
              Resource URL <span className="text-rose-400">*</span>
            </label>
            <div className="flex gap-2">
              <div className="relative flex-1">
                <LinkIcon className="w-4 h-4 absolute left-3 top-3 text-slate-500 dark:text-slate-400" />
                <input
                  type="url"
                  required
                  value={url}
                  onChange={(e) => handleUrlChange(e.target.value)}
                  placeholder="https://youtube.com/watch?v=..., https://github.com/..."
                  className="w-full pl-9 pr-3 py-2.5 rounded-xl bg-slate-100 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700/80 text-sm text-slate-900 dark:text-white placeholder-slate-500 focus:outline-none focus:border-brand-500 focus:ring-1 focus:ring-brand-500"
                />
              </div>
              <button
                type="button"
                onClick={handleExtractMetadata}
                disabled={isExtracting || !url}
                className="px-3 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-700 border border-slate-300 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-200 flex items-center gap-1.5 disabled:opacity-50 transition-colors"
              >
                {isExtracting ? (
                  <Loader2 className="w-4 h-4 animate-spin text-brand-400" />
                ) : (
                  <Sparkles className="w-4 h-4 text-brand-400" />
                )}
                <span>Auto-Fetch</span>
              </button>
            </div>
            {extractMessage && (
              <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">{extractMessage}</p>
            )}
          </div>

          {/* Fast Save Mode View */}
          {mode === 'fast' ? (
            <div className="space-y-4 pt-2">
              <div>
                <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1.5">
                  Quick Note / Context (Optional)
                </label>
                <textarea
                  value={whySaved}
                  onChange={(e) => setWhySaved(e.target.value)}
                  placeholder="e.g. Great explanation of WebSockets concurrency; review before Friday."
                  rows={3}
                  className="w-full px-3 py-2 rounded-xl bg-slate-100 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700/80 text-sm text-slate-900 dark:text-white placeholder-slate-500 focus:outline-none focus:border-brand-500"
                />
              </div>
              <div className="p-3 rounded-xl bg-slate-100/70 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-700/40 text-xs text-slate-500 dark:text-slate-400">
                ⚡ Fast Save will automatically detect the platform and save the link with default tags. You can organize, schedule, or categorize it later in your Library.
              </div>
            </div>
          ) : (
            /* Detailed Save Mode View */
            <div className="space-y-4">
              {/* Title & Platform */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="sm:col-span-2">
                  <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1.5">
                    Title
                  </label>
                  <input
                    type="text"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="e.g. System Design Vector Clocks"
                    className="w-full px-3 py-2 rounded-xl bg-slate-100 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700/80 text-sm text-slate-900 dark:text-white placeholder-slate-500 focus:outline-none focus:border-brand-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1.5">
                    Platform
                  </label>
                  <select
                    value={platform}
                    onChange={(e) => setPlatform(e.target.value as Platform)}
                    className="w-full px-3 py-2 rounded-xl bg-slate-100 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700/80 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-brand-500"
                  >
                    <option value="youtube">YouTube</option>
                    <option value="instagram">Instagram</option>
                    <option value="linkedin">LinkedIn</option>
                    <option value="facebook">Facebook</option>
                    <option value="twitter">X / Twitter</option>
                    <option value="github">GitHub</option>
                    <option value="blog">Blog / Article</option>
                    <option value="documentation">Documentation</option>
                    <option value="other">Other Website</option>
                  </select>
                </div>
              </div>

              {/* Description */}
              <div>
                <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1.5">
                  Summary / Key Takeaway
                </label>
                <textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Short description of the content..."
                  rows={2}
                  className="w-full px-3 py-2 rounded-xl bg-slate-100 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700/80 text-sm text-slate-900 dark:text-white placeholder-slate-500 focus:outline-none focus:border-brand-500"
                />
              </div>

              {/* Category, Priority, Duration */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1.5">
                    Category
                  </label>
                  <select
                    value={categoryId}
                    onChange={(e) => setCategoryId(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-slate-100 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700/80 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-brand-500"
                  >
                    {categories.map((cat) => (
                      <option key={cat.id} value={cat.id}>
                        {cat.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1.5">
                    Priority
                  </label>
                  <select
                    value={priority}
                    onChange={(e) => setPriority(e.target.value as Priority)}
                    className="w-full px-3 py-2 rounded-xl bg-slate-100 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700/80 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-brand-500"
                  >
                    <option value="urgent">Urgent</option>
                    <option value="high">High</option>
                    <option value="medium">Medium</option>
                    <option value="low">Low</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1.5">
                    Est. Duration (min)
                  </label>
                  <input
                    type="number"
                    min={5}
                    step={5}
                    value={estimatedDuration}
                    onChange={(e) => setEstimatedDuration(Number(e.target.value))}
                    className="w-full px-3 py-2 rounded-xl bg-slate-100 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700/80 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-brand-500"
                  />
                </div>
              </div>

              {/* Why I saved this */}
              <div>
                <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1.5">
                  Why I Saved This
                </label>
                <input
                  type="text"
                  value={whySaved}
                  onChange={(e) => setWhySaved(e.target.value)}
                  placeholder="e.g. Critical for next sprint cluster migration"
                  className="w-full px-3 py-2 rounded-xl bg-slate-100 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700/80 text-sm text-slate-900 dark:text-white placeholder-slate-500 focus:outline-none focus:border-brand-500"
                />
              </div>

              {/* Tags & Schedule Date */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1.5">
                    Tags (comma separated)
                  </label>
                  <input
                    type="text"
                    value={tagsInput}
                    onChange={(e) => setTagsInput(e.target.value)}
                    placeholder="React, Architecture, Docker..."
                    className="w-full px-3 py-2 rounded-xl bg-slate-100 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700/80 text-sm text-slate-900 dark:text-white placeholder-slate-500 focus:outline-none focus:border-brand-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1.5">
                    Schedule For Learning (Optional)
                  </label>
                  <input
                    type="date"
                    value={scheduledDate}
                    onChange={(e) => setScheduledDate(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-slate-100 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700/80 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-brand-500"
                  />
                </div>
              </div>
            </div>
          )}

          {/* Modal Footer Actions */}
          <div className="pt-4 border-t border-slate-200 dark:border-slate-800 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={handleClose}
              className="px-4 py-2 rounded-xl text-xs font-medium text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:text-white hover:bg-slate-100 dark:bg-slate-800 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={!url}
              className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-brand-600 to-brand-500 hover:from-brand-500 hover:to-brand-400 text-white font-medium text-xs shadow-md shadow-brand-500/20 disabled:opacity-50 transition-all flex items-center gap-2"
            >
              <Check className="w-4 h-4" />
              <span>Save to LearnVault</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
