import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";
import { Platform } from "@/types";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function detectPlatform(url: string): Platform {
  if (!url) return 'other';
  try {
    const parsed = new URL(url.startsWith('http') ? url : `https://${url}`);
    const host = parsed.hostname.toLowerCase();

    if (host.includes('youtube.com') || host.includes('youtu.be')) {
      return 'youtube';
    }
    if (host.includes('instagram.com')) {
      return 'instagram';
    }
    if (host.includes('linkedin.com')) {
      return 'linkedin';
    }
    if (host.includes('facebook.com') || host.includes('fb.watch')) {
      return 'facebook';
    }
    if (host.includes('twitter.com') || host.includes('x.com')) {
      return 'twitter';
    }
    if (host.includes('github.com') || host.includes('gist.github.com')) {
      return 'github';
    }
    if (
      host.includes('medium.com') ||
      host.includes('dev.to') ||
      host.includes('hashnode.dev') ||
      host.includes('substack.com') ||
      host.includes('blog')
    ) {
      return 'blog';
    }
    if (
      host.includes('docs.') ||
      host.includes('.org') ||
      host.includes('developer.') ||
      host.includes('learn.') ||
      parsed.pathname.includes('/docs') ||
      parsed.pathname.includes('/documentation')
    ) {
      return 'documentation';
    }
    return 'other';
  } catch {
    return 'other';
  }
}

export function formatMinutes(minutes: number): string {
  if (!minutes || minutes <= 0) return '0m';
  const hours = Math.floor(minutes / 60);
  const mins = minutes % 60;
  if (hours > 0 && mins > 0) return `${hours}h ${mins}m`;
  if (hours > 0) return `${hours}h`;
  return `${mins}m`;
}

export function formatSeconds(seconds: number): string {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function getPlatformInfo(platform: Platform) {
  switch (platform) {
    case 'youtube':
      return { label: 'YouTube', color: '#EF4444', icon: 'youtube', badge: 'bg-red-500/10 text-red-400 border-red-500/20' };
    case 'instagram':
      return { label: 'Instagram', color: '#E1306C', icon: 'instagram', badge: 'bg-pink-500/10 text-pink-400 border-pink-500/20' };
    case 'linkedin':
      return { label: 'LinkedIn', color: '#0A66C2', icon: 'linkedin', badge: 'bg-blue-600/10 text-blue-400 border-blue-600/20' };
    case 'facebook':
      return { label: 'Facebook', color: '#1877F2', icon: 'facebook', badge: 'bg-indigo-600/10 text-indigo-400 border-indigo-600/20' };
    case 'twitter':
      return { label: 'X / Twitter', color: '#1DA1F2', icon: 'twitter', badge: 'bg-sky-500/10 text-sky-400 border-sky-500/20' };
    case 'github':
      return { label: 'GitHub', color: '#8B5CF6', icon: 'github', badge: 'bg-purple-500/10 text-purple-400 border-purple-500/20' };
    case 'blog':
      return { label: 'Blog / Article', color: '#10B981', icon: 'book-open', badge: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' };
    case 'documentation':
      return { label: 'Documentation', color: '#3B82F6', icon: 'file-text', badge: 'bg-cyan-500/10 text-cyan-400 border-cyan-500/20' };
    default:
      return { label: 'Web Resource', color: '#6B7280', icon: 'globe', badge: 'bg-slate-500/10 text-slate-400 border-slate-500/20' };
  }
}

export function getPriorityBadge(priority: string) {
  switch (priority) {
    case 'urgent':
      return { label: 'Urgent', class: 'bg-rose-500/15 text-rose-400 border-rose-500/30' };
    case 'high':
      return { label: 'High', class: 'bg-amber-500/15 text-amber-400 border-amber-500/30' };
    case 'medium':
      return { label: 'Medium', class: 'bg-indigo-500/15 text-indigo-400 border-indigo-500/30' };
    case 'low':
    default:
      return { label: 'Low', class: 'bg-slate-500/15 text-slate-400 border-slate-500/30' };
  }
}

export function getStatusBadge(status: string) {
  switch (status) {
    case 'completed':
      return { label: 'Completed', class: 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30' };
    case 'in_progress':
      return { label: 'In Progress', class: 'bg-brand-500/15 text-brand-400 border-brand-500/30' };
    case 'on_hold':
      return { label: 'On Hold', class: 'bg-amber-500/15 text-amber-400 border-amber-500/30' };
    case 'archived':
      return { label: 'Archived', class: 'bg-zinc-500/15 text-zinc-400 border-zinc-500/30' };
    case 'to_watch':
    default:
      return { label: 'To Watch', class: 'bg-blue-500/15 text-blue-400 border-blue-500/30' };
  }
}
