import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  LayoutDashboard,
  BookOpen,
  Plus,
  CalendarDays,
  StickyNote,
} from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { cn } from '@/lib/utils';

export function MobileBottomNav() {
  const location = useLocation();
  const pathname = location.pathname;
  const { setIsQuickSaveOpen } = useApp();

  const items = [
    { label: 'Home', href: '/', icon: LayoutDashboard },
    { label: 'Library', href: '/library', icon: BookOpen },
    { label: 'Save', href: '#quick-save', icon: Plus, isAction: true },
    { label: 'Planner', href: '/planner', icon: CalendarDays },
    { label: 'Notes', href: '/notes', icon: StickyNote },
  ];

  return (
    <nav
      aria-label="Mobile Navigation"
      className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 dark:bg-charcoal-950/95 border-t border-slate-200 dark:border-slate-800 backdrop-blur-lg mobile-safe-bottom"
    >
      <div className="grid grid-cols-5 items-center h-16 px-1">
        {items.map((item) => {
          const Icon = item.icon;
          const isActive = pathname === item.href;

          if (item.isAction) {
            return (
              <button
                key={item.label}
                type="button"
                onClick={() => setIsQuickSaveOpen(true)}
                className="flex flex-col items-center justify-center gap-0.5 min-h-[44px]"
                aria-label="Quick Save Link"
              >
                <span className="w-10 h-10 rounded-full bg-gradient-to-tr from-brand-600 to-violet-500 text-white flex items-center justify-center shadow-lg shadow-brand-500/30 active:scale-95 transition-transform">
                  <Icon className="w-5 h-5" />
                </span>
              </button>
            );
          }

          return (
            <Link
              key={item.href}
              to={item.href}
              className={cn(
                'flex flex-col items-center justify-center gap-1 min-h-[44px] rounded-xl transition-colors',
                isActive
                  ? 'text-brand-600 dark:text-brand-400 font-semibold'
                  : 'text-slate-500 dark:text-slate-400'
              )}
            >
              <Icon className="w-5 h-5" />
              <span className="text-[10px] leading-none">{item.label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
