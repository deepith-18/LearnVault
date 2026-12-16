'use client';

import React, { useState } from 'react';
import {
  Settings as SettingsIcon,
  User,
  Bell,
  Clock,
  Download,
  Upload,
  Trash2,
  Database,
  Moon,
  Sun,
  Laptop,
  CheckCircle,
  Copy,
  ExternalLink,
  Smartphone,
  BookmarkPlus,
  Flame,
  Cloud,
  RefreshCw,
  LogOut,
  LogIn,
} from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { useTheme } from '@/context/ThemeContext';
import { store } from '@/lib/store';
import { isFirebaseConfigured } from '@/lib/firebase';

export default function SettingsPage() {
  const {
    profile,
    updateProfile,
    addToast,
    refreshData,
    authUser,
    syncStatus,
    lastSyncedAt,
    syncNow,
    pushLocalToCloud,
    signInGoogle,
    signInEmail,
    signUpEmail,
    signInGuest,
    signOut,
  } = useApp();
  const { theme, setTheme } = useTheme();
  const [authEmail, setAuthEmail] = useState('');
  const [authPassword, setAuthPassword] = useState('');
  const [isSignUpMode, setIsSignUpMode] = useState(false);

  const [fullName, setFullName] = useState(profile.full_name || '');
  const [email, setEmail] = useState(profile.email || '');
  const [timezone, setTimezone] = useState(profile.timezone || 'UTC');
  const [dailyTarget, setDailyTarget] = useState(profile.daily_target_minutes || 45);
  const [browserNotif, setBrowserNotif] = useState(
    profile.notification_preferences?.browser ?? true
  );
  const [inAppNotif, setInAppNotif] = useState(
    profile.notification_preferences?.in_app ?? true
  );
  const [reminderTime, setReminderTime] = useState(
    profile.notification_preferences?.reminder_time || '20:00'
  );

  // Firestore environment config display
  const [copiedBookmarklet, setCopiedBookmarklet] = useState(false);

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    updateProfile({
      ...profile,
      full_name: fullName.trim(),
      email: email.trim(),
      timezone,
      daily_target_minutes: Number(dailyTarget),
      notification_preferences: {
        browser: browserNotif,
        in_app: inAppNotif,
        daily_reminder: true,
        reminder_time: reminderTime,
      },
    });
  };

  const handleRequestNotifPermission = async () => {
    if ('Notification' in window) {
      const res = await Notification.requestPermission();
      if (res === 'granted') {
        addToast({ title: 'Notifications enabled for LearnVault', type: 'success' });
      } else {
        addToast({ title: 'Notification permission denied', type: 'error' });
      }
    }
  };

  // Export JSON Backup
  const handleExportJson = () => {
    const data = store.exportFullBackup();
    const blob = new Blob([data], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `learnvault-backup-${new Date().toISOString().split('T')[0]}.json`;
    a.click();
    addToast({ title: 'Full JSON backup downloaded', type: 'success' });
  };

  // Export CSV
  const handleExportCsv = () => {
    const csv = store.exportResourcesCsv();
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `learnvault-resources-${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    addToast({ title: 'Resources CSV downloaded', type: 'success' });
  };

  // Import Backup
  const handleImportJson = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      const content = event.target?.result as string;
      const res = store.importBackup(content);
      if (res.success) {
        refreshData();
        addToast({
          title: 'Backup imported successfully',
          message: `Restored ${res.count} resources.`,
          type: 'success',
        });
      } else {
        addToast({ title: 'Failed to parse backup JSON', type: 'error' });
      }
    };
    reader.readAsText(file);
  };

  // Bookmarklet Code
  const bookmarkletCode = `javascript:(function(){var url=encodeURIComponent(window.location.href);var title=encodeURIComponent(document.title);window.open('http://localhost:3000/quick-save?url='+url+'&title='+title,'_blank','width=600,height=700');})();`;

  const copyBookmarklet = () => {
    navigator.clipboard.writeText(bookmarkletCode);
    setCopiedBookmarklet(true);
    addToast({ title: 'Bookmarklet code copied to clipboard', type: 'success' });
    setTimeout(() => setCopiedBookmarklet(false), 3000);
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6 animate-fade-in pb-16">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white flex items-center gap-2">
          <SettingsIcon className="w-6 h-6 text-brand-400" />
          <span>Settings & Data Management</span>
        </h1>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
          Preferences, Firestore & Supabase integrations, reminders, and data export
        </p>
      </div>

      {/* 1. Profile & Preferences */}
      <form onSubmit={handleSaveProfile} className="p-6 rounded-2xl bg-white dark:bg-charcoal-900/80 shadow-sm dark:shadow-none border border-slate-200 dark:border-slate-800 space-y-4">
        <h3 className="text-sm font-semibold text-slate-900 dark:text-white flex items-center gap-2">
          <User className="w-4 h-4 text-brand-400" />
          <span>User Profile & Target</span>
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">Full Name</label>
            <input
              type="text"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className="w-full px-3 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-brand-500"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">Email</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-3 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-brand-500"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">Timezone</label>
            <select
              value={timezone}
              onChange={(e) => setTimezone(e.target.value)}
              className="w-full px-3 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-brand-500"
            >
              <option value="UTC">UTC (Universal)</option>
              <option value="America/New_York">America / New York (EST)</option>
              <option value="America/Los_Angeles">America / Los Angeles (PST)</option>
              <option value="Europe/London">Europe / London (GMT)</option>
              <option value="Asia/Kolkata">Asia / Kolkata (IST)</option>
              <option value="Asia/Tokyo">Asia / Tokyo (JST)</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
              Daily Target (Minutes)
            </label>
            <input
              type="number"
              min={10}
              step={5}
              value={dailyTarget}
              onChange={(e) => setDailyTarget(Number(e.target.value))}
              className="w-full px-3 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-brand-500"
            />
          </div>
        </div>

        {/* Theme Preference */}
        <div>
          <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-2">Interface Theme</label>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setTheme('dark')}
              className={`px-3 py-2 rounded-xl text-xs font-medium border flex items-center gap-1.5 ${
                theme === 'dark'
                  ? 'bg-brand-600 text-white border-brand-500'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 border-slate-300 dark:border-slate-700'
              }`}
            >
              <Moon className="w-3.5 h-3.5" />
              <span>Dark Mode</span>
            </button>
            <button
              type="button"
              onClick={() => setTheme('light')}
              className={`px-3 py-2 rounded-xl text-xs font-medium border flex items-center gap-1.5 ${
                theme === 'light'
                  ? 'bg-brand-600 text-white border-brand-500'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 border-slate-300 dark:border-slate-700'
              }`}
            >
              <Sun className="w-3.5 h-3.5" />
              <span>Light Mode</span>
            </button>
            <button
              type="button"
              onClick={() => setTheme('system')}
              className={`px-3 py-2 rounded-xl text-xs font-medium border flex items-center gap-1.5 ${
                theme === 'system'
                  ? 'bg-brand-600 text-white border-brand-500'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 border-slate-300 dark:border-slate-700'
              }`}
            >
              <Laptop className="w-3.5 h-3.5" />
              <span>System Auto</span>
            </button>
          </div>
        </div>

        <div className="flex justify-end pt-2">
          <button
            type="submit"
            className="px-4 py-2 rounded-xl bg-brand-600 hover:bg-brand-500 text-white text-xs font-medium shadow"
          >
            Save Profile Changes
          </button>
        </div>
      </form>

      {/* 2. Database & Cloud Architecture: Firebase Firestore */}
      <div className="p-6 rounded-2xl bg-white dark:bg-charcoal-900/80 shadow-sm dark:shadow-none border border-slate-200 dark:border-slate-800 space-y-4">
        <div className="flex items-center justify-between flex-wrap gap-2">
          <div className="flex items-center gap-2">
            <Database className="w-4 h-4 text-emerald-500 dark:text-emerald-400" />
            <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
              Firebase Firestore Data Store & Cloud Sync
            </h3>
          </div>
          <span
            className={`text-xs px-2.5 py-0.5 rounded-full border font-medium ${
              syncStatus === 'synced'
                ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-300 border-emerald-500/30'
                : isFirebaseConfigured
                ? 'bg-brand-500/15 text-brand-600 dark:text-brand-300 border-brand-500/30'
                : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-300 dark:border-slate-700'
            }`}
          >
            {syncStatus === 'synced'
              ? 'Firestore Synced'
              : isFirebaseConfigured
              ? 'Firestore Ready (Sign in to sync)'
              : 'Offline-First Local Mode'}
          </span>
        </div>

        <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
          LearnVault uses <strong>Google Firebase Firestore</strong> with IndexedDB offline persistence across all 9 collections
          (<code className="text-[11px]">users</code>, <code className="text-[11px]">resources</code>, <code className="text-[11px]">categories</code>, <code className="text-[11px]">collections</code>, <code className="text-[11px]">notes</code>, <code className="text-[11px]">learning_sessions</code>, <code className="text-[11px]">daily_tasks</code>, <code className="text-[11px]">reminders</code>, <code className="text-[11px]">revision_schedules</code>).
        </p>

        {isFirebaseConfigured ? (
          authUser ? (
            <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800 space-y-3">
              <div className="flex items-center justify-between flex-wrap gap-2">
                <div className="flex items-center gap-2.5">
                  <Cloud className="w-4 h-4 text-emerald-500" />
                  <div className="text-xs">
                    <p className="font-semibold text-slate-900 dark:text-white">
                      Signed in as {authUser.email || (authUser.isAnonymous ? 'Guest Cloud User' : authUser.uid)}
                    </p>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400">
                      {lastSyncedAt
                        ? `Last synced: ${new Date(lastSyncedAt).toLocaleTimeString()}`
                        : 'Real-time listener active'}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => void syncNow()}
                    className="px-3 py-1.5 rounded-lg bg-brand-600 hover:bg-brand-500 text-white text-xs font-medium flex items-center gap-1.5"
                  >
                    <RefreshCw className={`w-3.5 h-3.5 ${syncStatus === 'syncing' ? 'animate-spin' : ''}`} />
                    <span>Sync Now</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => void pushLocalToCloud()}
                    className="px-3 py-1.5 rounded-lg bg-slate-200 dark:bg-slate-800 hover:bg-slate-300 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 text-xs font-medium"
                  >
                    Push Local
                  </button>
                  <button
                    type="button"
                    onClick={() => void signOut()}
                    className="px-3 py-1.5 rounded-lg border border-rose-500/30 text-rose-600 dark:text-rose-400 hover:bg-rose-500/10 text-xs font-medium flex items-center gap-1"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                    <span>Sign Out</span>
                  </button>
                </div>
              </div>
            </div>
          ) : (
            <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800 space-y-3">
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => void signInGoogle()}
                  className="px-3.5 py-2 rounded-xl bg-brand-600 hover:bg-brand-500 text-white text-xs font-medium flex items-center gap-1.5"
                >
                  <LogIn className="w-3.5 h-3.5" />
                  <span>Sign in with Google</span>
                </button>
                <button
                  type="button"
                  onClick={() => void signInGuest()}
                  className="px-3.5 py-2 rounded-xl bg-slate-200 dark:bg-slate-800 hover:bg-slate-300 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 text-xs font-medium"
                >
                  Anonymous Cloud Sync
                </button>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 pt-2 border-t border-slate-200 dark:border-slate-800">
                <input
                  type="email"
                  value={authEmail}
                  onChange={(e) => setAuthEmail(e.target.value)}
                  placeholder="Email"
                  className="px-3 py-1.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-xs text-slate-900 dark:text-white"
                />
                <input
                  type="password"
                  value={authPassword}
                  onChange={(e) => setAuthPassword(e.target.value)}
                  placeholder="Password"
                  className="px-3 py-1.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-xs text-slate-900 dark:text-white"
                />
                <div className="flex gap-1.5">
                  <button
                    type="button"
                    onClick={() =>
                      isSignUpMode
                        ? void signUpEmail(authEmail, authPassword)
                        : void signInEmail(authEmail, authPassword)
                    }
                    className="flex-1 px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-medium"
                  >
                    {isSignUpMode ? 'Create Account' : 'Email Sign In'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setIsSignUpMode(!isSignUpMode)}
                    className="px-2 py-1.5 rounded-lg text-[11px] text-slate-500 dark:text-slate-400 hover:underline"
                  >
                    {isSignUpMode ? 'Sign In?' : 'Register?'}
                  </button>
                </div>
              </div>
            </div>
          )
        ) : (
          <div className="p-3.5 rounded-xl bg-slate-100 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800 text-xs font-mono text-slate-600 dark:text-slate-300 space-y-1">
            <p className="text-slate-500 dark:text-slate-400 font-sans font-semibold mb-1">
              Add Firebase keys to <code className="text-[11px]">.env.local</code> to enable Cloud Sync:
            </p>
            <p>🔥 VITE_FIREBASE_API_KEY, VITE_FIREBASE_AUTH_DOMAIN, VITE_FIREBASE_PROJECT_ID</p>
            <p className="text-emerald-600 dark:text-emerald-400 font-sans">
              All 9 Firestore collections & security rules (`firestore.rules`) are pre-wired.
            </p>
          </div>
        )}
      </div>

      {/* 3. Cross-Device Capture Integrations */}
      <div className="p-6 rounded-2xl bg-white dark:bg-charcoal-900/80 shadow-sm dark:shadow-none border border-slate-200 dark:border-slate-800 space-y-4">
        <h3 className="text-sm font-semibold text-slate-900 dark:text-white flex items-center gap-2">
          <Smartphone className="w-4 h-4 text-violet-400" />
          <span>Mobile & Browser Capture Integrations</span>
        </h3>

        {/* 1-click Bookmarklet */}
        <div className="p-4 rounded-xl bg-slate-100/70 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-700/60 space-y-2">
          <div className="flex items-center justify-between">
            <h4 className="text-xs font-semibold text-slate-900 dark:text-white">Browser Bookmarklet (1-Click Save)</h4>
            <button
              onClick={copyBookmarklet}
              className="text-xs text-brand-400 hover:underline flex items-center gap-1"
            >
              <Copy className="w-3.5 h-3.5" />
              <span>{copiedBookmarklet ? 'Copied!' : 'Copy Code'}</span>
            </button>
          </div>
          <p className="text-[11px] text-slate-500 dark:text-slate-400">
            Create a bookmark in Chrome/Firefox/Safari, paste this JavaScript code as the URL, and click it on any page to immediately send it to LearnVault.
          </p>
          <div className="p-2 rounded bg-slate-50 dark:bg-slate-950 font-mono text-[11px] text-slate-500 dark:text-slate-400 truncate">
            {bookmarkletCode}
          </div>
        </div>

        {/* iOS Shortcuts Guide */}
        <div className="p-4 rounded-xl bg-slate-100/70 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-700/60 space-y-1 text-xs">
          <h4 className="font-semibold text-slate-900 dark:text-white">Apple iOS Shortcuts Workflow</h4>
          <p className="text-slate-500 dark:text-slate-400 text-[11px] leading-relaxed">
            In the iOS Shortcuts app, create a shortcut accepting &quot;URLs&quot; from the Share Sheet. Add an action: &quot;Get Contents of URL&quot; targeting `POST /api/extract-metadata` or open `http://localhost:3000/quick-save?url=[Shortcut Input]`.
          </p>
        </div>
      </div>

      {/* 4. Data Export & Backup */}
      <div className="p-6 rounded-2xl bg-white dark:bg-charcoal-900/80 shadow-sm dark:shadow-none border border-slate-200 dark:border-slate-800 space-y-4">
        <h3 className="text-sm font-semibold text-slate-900 dark:text-white flex items-center gap-2">
          <Download className="w-4 h-4 text-brand-400" />
          <span>Backup, Export & Import</span>
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <button
            onClick={handleExportJson}
            className="p-3.5 rounded-xl bg-slate-100 dark:bg-slate-800/60 hover:bg-slate-100 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-left flex items-center justify-between"
          >
            <div>
              <p className="text-xs font-semibold text-slate-900 dark:text-white">Export Full JSON Backup</p>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">All resources, notes, sessions, and tasks</p>
            </div>
            <Download className="w-4 h-4 text-brand-400" />
          </button>

          <button
            onClick={handleExportCsv}
            className="p-3.5 rounded-xl bg-slate-100 dark:bg-slate-800/60 hover:bg-slate-100 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-left flex items-center justify-between"
          >
            <div>
              <p className="text-xs font-semibold text-slate-900 dark:text-white">Export CSV Spreadsheet</p>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">Compatible with Excel, Sheets, Notion</p>
            </div>
            <Download className="w-4 h-4 text-emerald-400" />
          </button>
        </div>

        {/* Import JSON */}
        <div className="pt-2">
          <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1.5">
            Restore from JSON Backup
          </label>
          <input
            type="file"
            accept=".json"
            onChange={handleImportJson}
            className="text-xs text-slate-500 dark:text-slate-400 file:mr-3 file:py-1.5 file:px-3 file:rounded-xl file:border-0 file:text-xs file:font-medium file:bg-slate-100 dark:bg-slate-800 file:text-slate-700 dark:text-slate-200 hover:file:bg-slate-700"
          />
        </div>

        {/* Clear Data */}
        <div className="pt-4 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold text-rose-400">Reset Vault Data</p>
            <p className="text-[11px] text-slate-500 dark:text-slate-400">Erase all local resources and sessions</p>
          </div>
          <button
            onClick={() => {
              if (confirm('Are you sure you want to reset all LearnVault local data?')) {
                store.clearAllData();
                refreshData();
                addToast({ title: 'Vault data reset', type: 'info' });
              }
            }}
            className="px-3 py-1.5 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 border border-rose-500/30 text-xs font-medium"
          >
            Clear Data
          </button>
        </div>
      </div>
    </div>
  );
}
