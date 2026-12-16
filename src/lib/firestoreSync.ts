import {
  collection,
  doc,
  setDoc,
  deleteDoc,
  getDocs,
  getDoc,
  query,
  where,
  writeBatch,
  onSnapshot,
  Unsubscribe,
} from 'firebase/firestore';
import { db, isFirebaseConfigured } from './firebase';
import type {
  Profile,
  Resource,
  Category,
  Collection,
  Note,
  LearningSession,
  DailyTask,
  Reminder,
  RevisionSchedule,
} from '@/types';

export const FIRESTORE_COLLECTIONS = {
  USERS: 'users',
  RESOURCES: 'resources',
  CATEGORIES: 'categories',
  COLLECTIONS: 'collections',
  NOTES: 'notes',
  SESSIONS: 'learning_sessions',
  TASKS: 'daily_tasks',
  REMINDERS: 'reminders',
  REVISIONS: 'revision_schedules',
} as const;

export type SyncStatus = 'local' | 'syncing' | 'synced' | 'error';

/**
 * Recursively strips `undefined` values because Firestore rejects `undefined` fields.
 */
export function sanitizeForFirestore<T>(value: T): T {
  if (Array.isArray(value)) {
    return value
      .filter((item) => item !== undefined)
      .map((item) => sanitizeForFirestore(item)) as unknown as T;
  }
  if (value !== null && typeof value === 'object') {
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(value as Record<string, unknown>)) {
      if (v !== undefined) {
        out[k] = sanitizeForFirestore(v);
      }
    }
    return out as T;
  }
  return value;
}

export function canUseFirestore(uid?: string | null): uid is string {
  return Boolean(isFirebaseConfigured && db && uid && !uid.startsWith('usr_dev_'));
}

export async function syncDocToFirestore<T extends Record<string, unknown>>(
  collectionName: string,
  docId: string,
  data: T,
  uid: string | null | undefined
): Promise<void> {
  if (!canUseFirestore(uid) || !db) return;
  try {
    const payload = sanitizeForFirestore({
      ...data,
      userId: uid,
      user_id: uid,
    });
    await setDoc(doc(db, collectionName, docId), payload, { merge: true });
  } catch (err) {
    console.error(`[Firestore] Failed to sync ${collectionName}/${docId}:`, err);
  }
}

export async function deleteDocFromFirestore(
  collectionName: string,
  docId: string,
  uid: string | null | undefined
): Promise<void> {
  if (!canUseFirestore(uid) || !db) return;
  try {
    await deleteDoc(doc(db, collectionName, docId));
  } catch (err) {
    console.error(`[Firestore] Failed to delete ${collectionName}/${docId}:`, err);
  }
}

export interface WorkspaceSnapshot {
  profile: Profile | null;
  resources: Resource[];
  categories: Category[];
  collections: Collection[];
  notes: Note[];
  sessions: LearningSession[];
  tasks: DailyTask[];
  reminders: Reminder[];
  revisions: RevisionSchedule[];
}

async function fetchUserCollection<T>(collectionName: string, uid: string): Promise<T[]> {
  if (!db) return [];
  const q = query(collection(db, collectionName), where('userId', '==', uid));
  const snap = await getDocs(q);
  return snap.docs.map((d) => d.data() as T);
}

export async function pullUserWorkspaceFromFirestore(uid: string): Promise<WorkspaceSnapshot> {
  if (!db) {
    return {
      profile: null,
      resources: [],
      categories: [],
      collections: [],
      notes: [],
      sessions: [],
      tasks: [],
      reminders: [],
      revisions: [],
    };
  }

  const [
    profileSnap,
    resources,
    categories,
    collections,
    notes,
    sessions,
    tasks,
    reminders,
    revisions,
  ] = await Promise.all([
    getDoc(doc(db, FIRESTORE_COLLECTIONS.USERS, uid)),
    fetchUserCollection<Resource>(FIRESTORE_COLLECTIONS.RESOURCES, uid),
    fetchUserCollection<Category>(FIRESTORE_COLLECTIONS.CATEGORIES, uid),
    fetchUserCollection<Collection>(FIRESTORE_COLLECTIONS.COLLECTIONS, uid),
    fetchUserCollection<Note>(FIRESTORE_COLLECTIONS.NOTES, uid),
    fetchUserCollection<LearningSession>(FIRESTORE_COLLECTIONS.SESSIONS, uid),
    fetchUserCollection<DailyTask>(FIRESTORE_COLLECTIONS.TASKS, uid),
    fetchUserCollection<Reminder>(FIRESTORE_COLLECTIONS.REMINDERS, uid),
    fetchUserCollection<RevisionSchedule>(FIRESTORE_COLLECTIONS.REVISIONS, uid),
  ]);

  return {
    profile: profileSnap.exists() ? (profileSnap.data() as Profile) : null,
    resources,
    categories,
    collections,
    notes,
    sessions,
    tasks,
    reminders,
    revisions,
  };
}

export async function pushAllToFirestore(
  uid: string,
  workspace: {
    profile: Profile;
    resources: Resource[];
    categories: Category[];
    collections: Collection[];
    notes: Note[];
    sessions: LearningSession[];
    tasks: DailyTask[];
    reminders: Reminder[];
    revisions: RevisionSchedule[];
  }
): Promise<void> {
  if (!db) return;

  const ops: Array<{ col: string; id: string; data: Record<string, unknown> }> = [
    {
      col: FIRESTORE_COLLECTIONS.USERS,
      id: uid,
      data: { ...workspace.profile, id: uid, userId: uid },
    },
    ...workspace.categories.map((c) => ({
      col: FIRESTORE_COLLECTIONS.CATEGORIES,
      id: c.id,
      data: { ...c, user_id: uid, userId: uid },
    })),
    ...workspace.resources.map((r) => ({
      col: FIRESTORE_COLLECTIONS.RESOURCES,
      id: r.id,
      data: { ...r, category: undefined, user_id: uid, userId: uid },
    })),
    ...workspace.collections.map((c) => ({
      col: FIRESTORE_COLLECTIONS.COLLECTIONS,
      id: c.id,
      data: { ...c, user_id: uid, userId: uid },
    })),
    ...workspace.notes.map((n) => ({
      col: FIRESTORE_COLLECTIONS.NOTES,
      id: n.id,
      data: { ...n, user_id: uid, userId: uid },
    })),
    ...workspace.sessions.map((s) => ({
      col: FIRESTORE_COLLECTIONS.SESSIONS,
      id: s.id,
      data: { ...s, user_id: uid, userId: uid },
    })),
    ...workspace.tasks.map((t) => ({
      col: FIRESTORE_COLLECTIONS.TASKS,
      id: t.id,
      data: { ...t, resource: undefined, user_id: uid, userId: uid },
    })),
    ...workspace.reminders.map((r) => ({
      col: FIRESTORE_COLLECTIONS.REMINDERS,
      id: r.id,
      data: { ...r, user_id: uid, userId: uid },
    })),
    ...workspace.revisions.map((r) => ({
      col: FIRESTORE_COLLECTIONS.REVISIONS,
      id: r.id,
      data: { ...r, user_id: uid, userId: uid },
    })),
  ];

  // Firestore batch limit is 500 writes; chunk at 400
  const CHUNK_SIZE = 400;
  for (let i = 0; i < ops.length; i += CHUNK_SIZE) {
    const chunk = ops.slice(i, i + CHUNK_SIZE);
    const batch = writeBatch(db);
    for (const op of chunk) {
      batch.set(doc(db, op.col, op.id), sanitizeForFirestore(op.data), { merge: true });
    }
    await batch.commit();
  }
}

export function subscribeUserWorkspace(
  uid: string,
  callbacks: {
    onResources?: (items: Resource[]) => void;
    onCategories?: (items: Category[]) => void;
    onCollections?: (items: Collection[]) => void;
    onNotes?: (items: Note[]) => void;
    onSessions?: (items: LearningSession[]) => void;
    onTasks?: (items: DailyTask[]) => void;
    onReminders?: (items: Reminder[]) => void;
    onRevisions?: (items: RevisionSchedule[]) => void;
  }
): Unsubscribe {
  if (!db) return () => {};

  const unsubs: Unsubscribe[] = [];
  const listen = <T,>(colName: string, cb?: (items: T[]) => void) => {
    if (!cb || !db) return;
    const q = query(collection(db, colName), where('userId', '==', uid));
    unsubs.push(
      onSnapshot(
        q,
        (snap) => {
          if (snap.metadata.hasPendingWrites) return;
          cb(snap.docs.map((d) => d.data() as T));
        },
        (err) => {
          console.warn(`[Firestore] Listener error on ${colName}:`, err);
        }
      )
    );
  };

  listen<Resource>(FIRESTORE_COLLECTIONS.RESOURCES, callbacks.onResources);
  listen<Category>(FIRESTORE_COLLECTIONS.CATEGORIES, callbacks.onCategories);
  listen<Collection>(FIRESTORE_COLLECTIONS.COLLECTIONS, callbacks.onCollections);
  listen<Note>(FIRESTORE_COLLECTIONS.NOTES, callbacks.onNotes);
  listen<LearningSession>(FIRESTORE_COLLECTIONS.SESSIONS, callbacks.onSessions);
  listen<DailyTask>(FIRESTORE_COLLECTIONS.TASKS, callbacks.onTasks);
  listen<Reminder>(FIRESTORE_COLLECTIONS.REMINDERS, callbacks.onReminders);
  listen<RevisionSchedule>(FIRESTORE_COLLECTIONS.REVISIONS, callbacks.onRevisions);

  return () => {
    unsubs.forEach((u) => u());
  };
}
