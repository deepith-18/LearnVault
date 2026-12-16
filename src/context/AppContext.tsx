'use client';

import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import type { User as FirebaseUser } from 'firebase/auth';
import {
  Profile,
  Resource,
  Category,
  Collection,
  Note,
  LearningSession,
  DailyTask,
  Reminder,
  RevisionSchedule,
  DashboardStats,
  MasteryStatus,
} from '@/types';
import { store } from '@/lib/store';
import {
  isFirebaseConfigured,
  onAuthChange,
  signInWithGoogle,
  handleGoogleRedirectResult,
  signInWithEmail,
  signUpWithEmail,
  signInAnon,
  signOutUser,
} from '@/lib/firebase';
import type { SyncStatus } from '@/lib/firestoreSync';

export interface ToastNotification {
  id: string;
  title: string;
  message?: string;
  type?: 'success' | 'info' | 'warning' | 'error';
}

export interface ActiveTimer {
  isRunning: boolean;
  resourceId?: string;
  resourceTitle?: string;
  startTime: number;
  secondsElapsed: number;
}

interface AppContextType {
  profile: Profile;
  updateProfile: (profile: Profile) => void;
  resources: Resource[];
  categories: Category[];
  collections: Collection[];
  notes: Note[];
  sessions: LearningSession[];
  tasks: DailyTask[];
  reminders: Reminder[];
  revisions: RevisionSchedule[];
  stats: DashboardStats;
  isQuickSaveOpen: boolean;
  setIsQuickSaveOpen: (open: boolean) => void;
  refreshData: () => void;
  saveResource: (data: any) => Resource;
  deleteResource: (id: string) => void;
  saveCollection: (data: any) => Collection;
  deleteCollection: (id: string) => void;
  toggleResourceInCollection: (collectionId: string, resourceId: string) => void;
  saveNote: (data: any) => Note;
  deleteNote: (id: string) => void;
  toggleTask: (taskId: string) => void;
  addTask: (data: any) => DailyTask;
  addSession: (data: any) => LearningSession;
  activeTimer: ActiveTimer;
  startTimer: (resourceId?: string, resourceTitle?: string) => void;
  pauseTimer: () => void;
  resumeTimer: () => void;
  stopTimer: (notes?: string, reflection?: string) => void;
  addManualSession: (resourceId?: string, minutes?: number, notes?: string, reflection?: string) => void;
  updateRevision: (data: {
    resource_id?: string;
    resource_title?: string;
    note_id?: string;
    topic_title: string;
    interval_days: number;
    mastery_status?: MasteryStatus;
  }) => void;
  toasts: ToastNotification[];
  addToast: (toast: Omit<ToastNotification, 'id'>) => void;
  removeToast: (id: string) => void;
  globalSearch: string;
  setGlobalSearch: (q: string) => void;
  isCommandPaletteOpen: boolean;
  setIsCommandPaletteOpen: (open: boolean) => void;
  authUser: FirebaseUser | null;
  syncStatus: SyncStatus;
  lastSyncedAt: string | null;
  syncNow: () => Promise<void>;
  pushLocalToCloud: () => Promise<void>;
  signInGoogle: () => Promise<void>;
  signInEmail: (email: string, password: string) => Promise<void>;
  signUpEmail: (email: string, password: string) => Promise<void>;
  signInGuest: () => Promise<void>;
  signOut: () => Promise<void>;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [profile, setProfile] = useState<Profile>(store.getProfile());
  const [resources, setResources] = useState<Resource[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [collections, setCollections] = useState<Collection[]>([]);
  const [notes, setNotes] = useState<Note[]>([]);
  const [sessions, setSessions] = useState<LearningSession[]>([]);
  const [tasks, setTasks] = useState<DailyTask[]>([]);
  const [reminders, setReminders] = useState<Reminder[]>([]);
  const [revisions, setRevisions] = useState<RevisionSchedule[]>([]);
  const [stats, setStats] = useState<DashboardStats>(store.getDashboardStats());
  const [isQuickSaveOpen, setIsQuickSaveOpen] = useState(false);
  const [isCommandPaletteOpen, setIsCommandPaletteOpen] = useState(false);
  const [toasts, setToasts] = useState<ToastNotification[]>([]);
  const [globalSearch, setGlobalSearch] = useState('');
  const [authUser, setAuthUser] = useState<FirebaseUser | null>(null);
  const [syncStatus, setSyncStatus] = useState<SyncStatus>('local');
  const [lastSyncedAt, setLastSyncedAt] = useState<string | null>(null);

  // Active Learning Timer State
  const [activeTimer, setActiveTimer] = useState<ActiveTimer>({
    isRunning: false,
    startTime: 0,
    secondsElapsed: 0,
  });

  const refreshData = useCallback(() => {
    setProfile(store.getProfile());
    setResources(store.getResources());
    setCategories(store.getCategories());
    setCollections(store.getCollections());
    setNotes(store.getNotes());
    setSessions(store.getSessions());
    setTasks(store.getTasks());
    setReminders(store.getReminders());
    setRevisions(store.getRevisions());
    setStats(store.getDashboardStats());
  }, []);

  useEffect(() => {
    refreshData();
  }, [refreshData]);

  // Global Cmd+K / Ctrl+K shortcut for Command Palette
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setIsCommandPaletteOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // Firebase Auth & Firestore Real-Time Hydration
  useEffect(() => {
    if (!isFirebaseConfigured) {
      setSyncStatus('local');
      return;
    }

    void handleGoogleRedirectResult();

    const unsub = onAuthChange(async (user) => {
      setAuthUser(user);
      if (user) {
        localStorage.removeItem('learnvault_signed_out');
        setSyncStatus('syncing');
        try {
          // Personalize profile with Google account details if still on seed profile
          const currentProfile = store.getProfile();
          if (
            currentProfile.id === 'usr_dev_01' ||
            (!currentProfile.avatar_url && user.photoURL)
          ) {
            store.saveProfile({
              ...currentProfile,
              id: user.uid,
              full_name: user.displayName || currentProfile.full_name,
              email: user.email || currentProfile.email,
              avatar_url: user.photoURL || currentProfile.avatar_url,
              updated_at: new Date().toISOString(),
            });
          }

          await store.hydrateFromFirestore(user.uid, () => {
            refreshData();
            setLastSyncedAt(new Date().toISOString());
          });
          refreshData();
          setSyncStatus('synced');
          setLastSyncedAt(new Date().toISOString());
        } catch (err) {
          console.error('Firestore hydration failed:', err);
          setSyncStatus('error');
        }
      } else {
        store.stopFirestoreListener();
        setSyncStatus('local');
      }
    });
    return () => {
      unsub();
      store.stopFirestoreListener();
    };
  }, [refreshData]);

  // Timer tick interval
  useEffect(() => {
    let interval: any;
    if (activeTimer.isRunning) {
      interval = setInterval(() => {
        setActiveTimer((prev) => ({
          ...prev,
          secondsElapsed: prev.secondsElapsed + 1,
        }));
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [activeTimer.isRunning]);

  // Notifications & Reminders check
  useEffect(() => {
    if (typeof window === 'undefined') return;

    // Request notification permission if enabled in preferences
    if (profile.notification_preferences?.browser && 'Notification' in window) {
      if (Notification.permission === 'default') {
        Notification.requestPermission();
      }
    }

    // Interval to check for due reminders
    const checkReminders = () => {
      const now = new Date();
      const currentReminders = store.getReminders();
      currentReminders.forEach((rem) => {
        if (!rem.is_sent && new Date(rem.scheduled_time) <= now) {
          store.markReminderSent(rem.id);
          addToast({
            title: 'Learning Reminder',
            message: rem.title,
            type: 'info',
          });

          if (
            profile.notification_preferences?.browser &&
            'Notification' in window &&
            Notification.permission === 'granted'
          ) {
            new Notification('LearnVault Reminder', {
              body: rem.title,
              icon: '/icons/icon-192.png',
            });
          }
        }
      });
      refreshData();
    };

    const reminderInterval = setInterval(checkReminders, 30000);
    return () => clearInterval(reminderInterval);
  }, [profile, refreshData]);

  const addToast = (toast: Omit<ToastNotification, 'id'>) => {
    const id = `toast_${Date.now()}_${Math.random()}`;
    setToasts((prev) => [...prev, { ...toast, id }]);
    setTimeout(() => {
      removeToast(id);
    }, 4500);
  };

  const removeToast = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  const updateProfile = (newProfile: Profile) => {
    store.saveProfile(newProfile);
    setProfile(newProfile);
    addToast({ title: 'Settings saved successfully', type: 'success' });
  };

  const handleSaveResource = (data: any) => {
    const res = store.saveResource(data);
    refreshData();
    addToast({ title: 'Resource saved to Vault', message: res.title, type: 'success' });
    return res;
  };

  const handleDeleteResource = (id: string) => {
    store.deleteResource(id);
    refreshData();
    addToast({ title: 'Resource removed', type: 'info' });
  };

  const handleSaveCollection = (data: any) => {
    const col = store.saveCollection(data);
    refreshData();
    addToast({ title: 'Collection updated', message: col.title, type: 'success' });
    return col;
  };

  const handleDeleteCollection = (id: string) => {
    store.deleteCollection(id);
    refreshData();
    addToast({ title: 'Collection removed', type: 'info' });
  };

  const handleToggleResourceInCollection = (collectionId: string, resourceId: string) => {
    store.toggleResourceInCollection(collectionId, resourceId);
    refreshData();
  };

  const handleSaveNote = (data: any) => {
    const note = store.saveNote(data);
    refreshData();
    addToast({ title: 'Note saved', message: note.title, type: 'success' });
    return note;
  };

  const handleDeleteNote = (id: string) => {
    store.deleteNote(id);
    refreshData();
    addToast({ title: 'Note deleted', type: 'info' });
  };

  const handleToggleTask = (taskId: string) => {
    const updated = store.toggleTaskCompleted(taskId);
    refreshData();
    if (updated?.is_completed) {
      addToast({ title: 'Task completed! Keep up the momentum 🎉', type: 'success' });
    }
  };

  const handleAddTask = (data: any) => {
    const task = store.addTask(data);
    refreshData();
    addToast({ title: 'Task added to planner', type: 'success' });
    return task;
  };

  const handleAddSession = (data: any) => {
    const sess = store.addSession(data);
    refreshData();
    return sess;
  };

  // Timer controls
  const startTimer = (resourceId?: string, resourceTitle?: string) => {
    setActiveTimer({
      isRunning: true,
      resourceId,
      resourceTitle,
      startTime: Date.now(),
      secondsElapsed: 0,
    });
    addToast({
      title: 'Learning Timer Started',
      message: resourceTitle ? `Studying: ${resourceTitle}` : 'Personal focus session',
      type: 'info',
    });
  };

  const pauseTimer = () => {
    setActiveTimer((prev) => ({ ...prev, isRunning: false }));
  };

  const resumeTimer = () => {
    setActiveTimer((prev) => ({ ...prev, isRunning: true }));
  };

  const stopTimer = (notes?: string, reflection?: string) => {
    if (activeTimer.secondsElapsed > 0) {
      const startTime = new Date(Date.now() - activeTimer.secondsElapsed * 1000).toISOString();
      const endTime = new Date().toISOString();
      store.addSession({
        resource_id: activeTimer.resourceId,
        resource_title: activeTimer.resourceTitle,
        start_time: startTime,
        end_time: endTime,
        duration_seconds: activeTimer.secondsElapsed,
        notes,
        reflection,
      });
      addToast({
        title: 'Session recorded!',
        message: `Logged ${Math.round(activeTimer.secondsElapsed / 60)} minutes of active learning.`,
        type: 'success',
      });
    }
    setActiveTimer({
      isRunning: false,
      startTime: 0,
      secondsElapsed: 0,
    });
    refreshData();
  };

  const addManualSession = (
    resourceId?: string,
    minutes = 30,
    notes?: string,
    reflection?: string
  ) => {
    const durationSeconds = minutes * 60;
    const endTime = new Date().toISOString();
    const startTime = new Date(Date.now() - durationSeconds * 1000).toISOString();
    let resourceTitle: string | undefined;
    if (resourceId) {
      const r = store.getResources().find((res) => res.id === resourceId);
      resourceTitle = r?.title;
    }
    store.addSession({
      resource_id: resourceId,
      resource_title: resourceTitle,
      start_time: startTime,
      end_time: endTime,
      duration_seconds: durationSeconds,
      notes,
      reflection,
    });
    refreshData();
    addToast({
      title: 'Manual session logged',
      message: `${minutes} minutes added to your progress.`,
      type: 'success',
    });
  };

  const updateRevision = (data: {
    resource_id?: string;
    resource_title?: string;
    note_id?: string;
    topic_title: string;
    interval_days: number;
    mastery_status?: MasteryStatus;
  }) => {
    store.createOrUpdateRevision(data);
    refreshData();
    addToast({
      title: 'Revision interval scheduled',
      message: `Next review in ${data.interval_days} day(s).`,
      type: 'success',
    });
  };

  const syncNow = async () => {
    if (!authUser) {
      addToast({ title: 'Sign in to sync with Firestore', type: 'info' });
      return;
    }
    setSyncStatus('syncing');
    try {
      await store.hydrateFromFirestore(authUser.uid, refreshData);
      refreshData();
      setSyncStatus('synced');
      setLastSyncedAt(new Date().toISOString());
      addToast({ title: 'Synced with Firestore', type: 'success' });
    } catch {
      setSyncStatus('error');
      addToast({ title: 'Firestore sync failed', type: 'error' });
    }
  };

  const pushLocalToCloud = async () => {
    if (!authUser) return;
    setSyncStatus('syncing');
    try {
      await store.pushLocalToFirestore(authUser.uid);
      setSyncStatus('synced');
      setLastSyncedAt(new Date().toISOString());
      addToast({ title: 'Local workspace pushed to Firestore', type: 'success' });
    } catch {
      setSyncStatus('error');
      addToast({ title: 'Failed to push workspace to Firestore', type: 'error' });
    }
  };

  const signInGoogle = async () => {
    try {
      await signInWithGoogle();
      addToast({ title: 'Signed in with Google', type: 'success' });
    } catch (err: any) {
      addToast({ title: 'Google sign-in failed', message: err?.message, type: 'error' });
    }
  };

  const signInEmail = async (email: string, password: string) => {
    try {
      await signInWithEmail(email, password);
      addToast({ title: 'Signed in to LearnVault Cloud', type: 'success' });
    } catch (err: any) {
      addToast({ title: 'Sign-in failed', message: err?.message, type: 'error' });
    }
  };

  const signUpEmail = async (email: string, password: string) => {
    try {
      await signUpWithEmail(email, password);
      addToast({ title: 'Account created & synced', type: 'success' });
    } catch (err: any) {
      addToast({ title: 'Sign-up failed', message: err?.message, type: 'error' });
    }
  };

  const signInGuest = async () => {
    try {
      await signInAnon();
      addToast({ title: 'Connected with Anonymous Cloud Sync', type: 'success' });
    } catch (err: any) {
      addToast({ title: 'Anonymous sign-in failed', message: err?.message, type: 'error' });
    }
  };

  const signOut = async () => {
    localStorage.setItem('learnvault_signed_out', '1');
    await signOutUser();
    store.stopFirestoreListener();
    setSyncStatus('local');
    addToast({ title: 'Signed out. Using local offline cache.', type: 'info' });
  };

  return (
    <AppContext.Provider
      value={{
        profile,
        updateProfile,
        resources,
        categories,
        collections,
        notes,
        sessions,
        tasks,
        reminders,
        revisions,
        stats,
        isQuickSaveOpen,
        setIsQuickSaveOpen,
        refreshData,
        saveResource: handleSaveResource,
        deleteResource: handleDeleteResource,
        saveCollection: handleSaveCollection,
        deleteCollection: handleDeleteCollection,
        toggleResourceInCollection: handleToggleResourceInCollection,
        saveNote: handleSaveNote,
        deleteNote: handleDeleteNote,
        toggleTask: handleToggleTask,
        addTask: handleAddTask,
        addSession: handleAddSession,
        activeTimer,
        startTimer,
        pauseTimer,
        resumeTimer,
        stopTimer,
        addManualSession,
        updateRevision,
        toasts,
        addToast,
        removeToast,
        globalSearch,
        setGlobalSearch,
        isCommandPaletteOpen,
        setIsCommandPaletteOpen,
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
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within AppProvider');
  }
  return context;
}
