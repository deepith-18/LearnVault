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
  DEFAULT_TECHNICAL_CATEGORIES,
  Platform,
  Priority,
  ResourceStatus,
  MasteryStatus,
} from '@/types';
import {
  FIRESTORE_COLLECTIONS,
  syncDocToFirestore,
  deleteDocFromFirestore,
  pullUserWorkspaceFromFirestore,
  pushAllToFirestore,
  subscribeUserWorkspace,
} from './firestoreSync';

const STORAGE_KEYS = {
  USER: 'learnvault_user',
  PROFILE: 'learnvault_profile',
  RESOURCES: 'learnvault_resources',
  CATEGORIES: 'learnvault_categories',
  COLLECTIONS: 'learnvault_collections',
  NOTES: 'learnvault_notes',
  SESSIONS: 'learnvault_sessions',
  TASKS: 'learnvault_tasks',
  REMINDERS: 'learnvault_reminders',
  REVISIONS: 'learnvault_revisions',
};

// Default Seed User
export const DEFAULT_USER: Profile = {
  id: 'usr_dev_01',
  email: 'alex.developer@learnvault.io',
  full_name: 'Alex Mercer',
  avatar_url: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
  timezone: 'America/New_York',
  theme: 'dark',
  daily_target_minutes: 45,
  notification_preferences: {
    browser: true,
    in_app: true,
    daily_reminder: true,
    reminder_time: '20:00',
  },
  default_sort: 'recently_saved',
  created_at: new Date(Date.now() - 30 * 86400000).toISOString(),
  updated_at: new Date().toISOString(),
};

// Seed Categories
export function getInitialCategories(): Category[] {
  return DEFAULT_TECHNICAL_CATEGORIES.map((cat, idx) => ({
    id: `cat_${idx + 1}`,
    name: cat.name,
    slug: cat.slug,
    description: `Resources and guides on ${cat.name}`,
    color: cat.color,
    icon: cat.icon,
    is_default: true,
    created_at: new Date(Date.now() - 30 * 86400000).toISOString(),
  }));
}

// Seed Resources
export function getInitialResources(categories: Category[]): Resource[] {
  const catMap = new Map(categories.map((c) => [c.slug, c.id]));
  const today = new Date().toISOString().split('T')[0];
  const yesterday = new Date(Date.now() - 86400000).toISOString().split('T')[0];
  const tomorrow = new Date(Date.now() + 86400000).toISOString().split('T')[0];

  return [
    {
      id: 'res_1',
      user_id: 'usr_dev_01',
      url: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
      title: 'Distributed Systems & Vector Clocks in Production',
      platform: 'youtube',
      description: 'Comprehensive breakdown of vector clocks, causality tracking, and DynamoDB replication strategies.',
      thumbnail_url: 'https://images.unsplash.com/photo-1558494949-ef010cbdcc31?w=600&auto=format&fit=crop&q=80',
      category_id: catMap.get('system-design') || categories[0]?.id,
      priority: 'urgent',
      status: 'in_progress',
      why_saved: 'Critical for our upcoming high-throughput cluster migration and interview prep.',
      scheduled_date: today,
      scheduled_time: '14:00',
      estimated_duration_minutes: 40,
      actual_duration_minutes: 25,
      is_archived: false,
      created_at: new Date(Date.now() - 2 * 86400000).toISOString(),
      updated_at: new Date().toISOString(),
      tags: ['Distributed Systems', 'Architecture', 'DynamoDB'],
    },
    {
      id: 'res_2',
      user_id: 'usr_dev_01',
      url: 'https://github.com/vllm-project/vllm',
      title: 'vLLM: Easy, Fast, and Cheap LLM Serving with PagedAttention',
      platform: 'github',
      description: 'High-throughput LLM inference engine with PagedAttention algorithm memory management.',
      thumbnail_url: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=600&auto=format&fit=crop&q=80',
      category_id: catMap.get('artificial-intelligence') || categories[0]?.id,
      priority: 'high',
      status: 'completed',
      why_saved: 'Need to optimize local GPU memory footprint when deploying Llama 3 models.',
      scheduled_date: yesterday,
      scheduled_time: '18:00',
      estimated_duration_minutes: 35,
      actual_duration_minutes: 40,
      completed_at: new Date(Date.now() - 86400000).toISOString(),
      is_archived: false,
      created_at: new Date(Date.now() - 4 * 86400000).toISOString(),
      updated_at: new Date(Date.now() - 86400000).toISOString(),
      tags: ['LLM', 'Inference', 'PagedAttention'],
    },
    {
      id: 'res_3',
      user_id: 'usr_dev_01',
      url: 'https://www.linkedin.com/posts/react-compiler-deep-dive',
      title: 'React 19 & React Compiler: Under the Hood of Auto-Memoization',
      platform: 'linkedin',
      description: 'Deep dive into Babel/Rust AST transformation that replaces useMemo and useCallback automatically.',
      thumbnail_url: 'https://images.unsplash.com/photo-1633356122544-f134324a6cee?w=600&auto=format&fit=crop&q=80',
      category_id: catMap.get('frontend-development') || categories[0]?.id,
      priority: 'high',
      status: 'to_watch',
      why_saved: 'Explains how the compiler parses component dependency graphs.',
      scheduled_date: today,
      scheduled_time: '19:30',
      estimated_duration_minutes: 30,
      actual_duration_minutes: 0,
      is_archived: false,
      created_at: new Date(Date.now() - 3 * 86400000).toISOString(),
      updated_at: new Date().toISOString(),
      tags: ['React', 'Compiler', 'Optimization'],
    },
    {
      id: 'res_4',
      user_id: 'usr_dev_01',
      url: 'https://docs.docker.com/build/building/multi-stage/',
      title: 'Production Docker Multi-Stage Builds with Cache Mounts',
      platform: 'documentation',
      description: 'Best practices for slim production container images with `--mount=type=cache,target=/root/.cache`.',
      thumbnail_url: 'https://images.unsplash.com/photo-1607799279861-4dd421887fb3?w=600&auto=format&fit=crop&q=80',
      category_id: catMap.get('devops') || categories[0]?.id,
      priority: 'medium',
      status: 'completed',
      why_saved: 'Cut our CI/CD image build times down from 8 minutes to 45 seconds.',
      scheduled_date: yesterday,
      scheduled_time: '10:00',
      estimated_duration_minutes: 25,
      actual_duration_minutes: 30,
      completed_at: new Date(Date.now() - 86400000).toISOString(),
      is_archived: false,
      created_at: new Date(Date.now() - 5 * 86400000).toISOString(),
      updated_at: new Date().toISOString(),
      tags: ['Docker', 'DevOps', 'CI/CD'],
    },
    {
      id: 'res_5',
      user_id: 'usr_dev_01',
      url: 'https://instagram.com/p/reel-python-asyncio-pitfalls',
      title: '3 Fatal asyncio Mistakes in Python That Silently Block Your Loop',
      platform: 'instagram',
      description: 'Quick visual guide on blocking file I/O, CPU-bound tasks in async def, and proper use of run_in_executor.',
      thumbnail_url: 'https://images.unsplash.com/photo-1526379095098-d400fd0bf935?w=600&auto=format&fit=crop&q=80',
      category_id: catMap.get('python') || categories[0]?.id,
      priority: 'medium',
      status: 'to_watch',
      why_saved: 'Saw this reel on mobile; saving to test the asyncio thread pool executor.',
      scheduled_date: tomorrow,
      scheduled_time: '16:00',
      estimated_duration_minutes: 15,
      actual_duration_minutes: 0,
      is_archived: false,
      created_at: new Date(Date.now() - 1 * 86400000).toISOString(),
      updated_at: new Date().toISOString(),
      tags: ['Python', 'Asyncio', 'Concurrency'],
    },
  ];
}

// Seed Collections
export function getInitialCollections(): Collection[] {
  return [
    {
      id: 'col_1',
      user_id: 'usr_dev_01',
      title: 'Learn AI Agents & LLM Serving',
      description: 'Curated deep-dives on vLLM, LangGraph, tool calling and RAG.',
      color: '#6366F1',
      icon: 'bot',
      resource_ids: ['res_2'],
      resources_count: 1,
      created_at: new Date(Date.now() - 15 * 86400000).toISOString(),
      updated_at: new Date().toISOString(),
    },
    {
      id: 'col_2',
      user_id: 'usr_dev_01',
      title: 'System Design & Distributed Systems',
      description: 'Consensus protocols, Raft, vector clocks, and horizontal scaling.',
      color: '#8B5CF6',
      icon: 'layers',
      resource_ids: ['res_1'],
      resources_count: 1,
      created_at: new Date(Date.now() - 10 * 86400000).toISOString(),
      updated_at: new Date().toISOString(),
    },
    {
      id: 'col_3',
      user_id: 'usr_dev_01',
      title: 'DevOps & Cloud Infrastructure',
      description: 'Docker multi-stage builds, Kubernetes operators, and CI/CD caches.',
      color: '#10B981',
      icon: 'server',
      resource_ids: ['res_4'],
      resources_count: 1,
      created_at: new Date(Date.now() - 8 * 86400000).toISOString(),
      updated_at: new Date().toISOString(),
    },
  ];
}

// Seed Notes
export function getInitialNotes(): Note[] {
  return [
    {
      id: 'note_1',
      user_id: 'usr_dev_01',
      resource_id: 'res_2',
      resource_title: 'vLLM: Easy, Fast, and Cheap LLM Serving with PagedAttention',
      title: 'PagedAttention Key Takeaways & Memory Formulas',
      content: `## How PagedAttention Solves KV Cache Fragmentation

In traditional LLM serving, the KV cache for attention mechanisms requires contiguous virtual memory. This causes:
1. **Internal fragmentation**: Reserving max sequence length up front.
2. **External fragmentation**: Varying sequence lengths wasting chunk spaces.

### Solution: Virtual Memory Paging
- Divides KV cache into fixed-size **KV blocks** (e.g. 16 tokens).
- A block table maps logical token positions to physical memory blocks.
- Yields near-zero memory waste (<4%), enabling **2-4x higher batch sizes**.

\`\`\`python
# vLLM offline inference setup
from vllm import LLM, SamplingParams

prompts = ["Explain quantum computing in simple terms:"]
sampling_params = SamplingParams(temperature=0.7, top_p=0.95, max_tokens=256)
llm = LLM(model="meta-llama/Meta-Llama-3-8B-Instruct", gpu_memory_utilization=0.9)
outputs = llm.generate(prompts, sampling_params)
\`\`\`
`,
      is_quick_note: false,
      tags: ['vLLM', 'PagedAttention', 'LLM', 'Inference'],
      reflection: {
        whatLearned: 'Virtual memory concepts applied to transformer KV caches to solve memory fragmentation.',
        importantConcepts: 'Block tables, copy-on-write parallel sampling, speculative decoding.',
        usefulCode: 'SamplingParams(temperature=0.7, max_tokens=256)',
        whereApply: 'Internal chatbot microservice running on an A10G AWS instance.',
        whatNext: 'Explore TensorRT-LLM comparison benchmarks.',
        personalUnderstanding: 'PagedAttention is essentially OS OS-style page tables applied to GPU VRAM for sequences.',
      },
      created_at: new Date(Date.now() - 86400000).toISOString(),
      updated_at: new Date(Date.now() - 86400000).toISOString(),
    },
    {
      id: 'note_2',
      user_id: 'usr_dev_01',
      title: 'Cache Invalidation Patterns Quick Reference',
      content: `There are only two hard things in Computer Science: cache invalidation and naming things.

- **Write-through**: Data written to cache & DB simultaneously. High consistency, higher write latency.
- **Write-back (Write-behind)**: Written to cache first, asynchronously flushed to DB. High throughput, risk of data loss.
- **Cache-aside (Lazy loading)**: App checks cache; if miss, loads from DB and writes to cache. Standard web pattern.
`,
      is_quick_note: true,
      tags: ['System Design', 'Caching', 'Architecture'],
      created_at: new Date(Date.now() - 3 * 86400000).toISOString(),
      updated_at: new Date(Date.now() - 3 * 86400000).toISOString(),
    },
  ];
}

// Seed Sessions
export function getInitialSessions(): LearningSession[] {
  return [
    {
      id: 'sess_1',
      user_id: 'usr_dev_01',
      resource_id: 'res_2',
      resource_title: 'vLLM: Easy, Fast, and Cheap LLM Serving with PagedAttention',
      start_time: new Date(Date.now() - 86400000 - 40 * 60000).toISOString(),
      end_time: new Date(Date.now() - 86400000).toISOString(),
      duration_seconds: 2400, // 40 minutes
      notes: 'Read the original paper and tested offline inference code with Python.',
      reflection: 'Understood PagedAttention block mapping algorithm.',
      created_at: new Date(Date.now() - 86400000).toISOString(),
    },
    {
      id: 'sess_2',
      user_id: 'usr_dev_01',
      resource_id: 'res_4',
      resource_title: 'Production Docker Multi-Stage Builds with Cache Mounts',
      start_time: new Date(Date.now() - 86400000 - 80 * 60000).toISOString(),
      end_time: new Date(Date.now() - 86400000 - 50 * 60000).toISOString(),
      duration_seconds: 1800, // 30 minutes
      notes: 'Configured docker buildx with cache-from and cache-to.',
      reflection: 'Successfully reduced build times on GitHub Actions.',
      created_at: new Date(Date.now() - 86400000).toISOString(),
    },
  ];
}

// Seed Daily Tasks
export function getInitialTasks(): DailyTask[] {
  const today = new Date().toISOString().split('T')[0];
  return [
    {
      id: 'task_1',
      user_id: 'usr_dev_01',
      resource_id: 'res_1',
      title: 'Study Distributed Systems Vector Clocks video',
      scheduled_date: today,
      duration_minutes: 40,
      is_completed: false,
      created_at: new Date().toISOString(),
    },
    {
      id: 'task_2',
      user_id: 'usr_dev_01',
      resource_id: 'res_3',
      title: 'Read React Compiler Auto-Memoization breakdown',
      scheduled_date: today,
      duration_minutes: 30,
      is_completed: false,
      created_at: new Date().toISOString(),
    },
  ];
}

// Seed Reminders
export function getInitialReminders(): Reminder[] {
  const today = new Date().toISOString().split('T')[0];
  return [
    {
      id: 'rem_1',
      user_id: 'usr_dev_01',
      resource_id: 'res_1',
      resource_title: 'Distributed Systems & Vector Clocks in Production',
      reminder_type: 'individual_resource',
      title: 'Learning Session: Distributed Systems & Vector Clocks',
      scheduled_time: `${today}T14:00:00`,
      is_sent: false,
      delivery_channel: 'both',
      created_at: new Date().toISOString(),
    },
    {
      id: 'rem_2',
      user_id: 'usr_dev_01',
      reminder_type: 'daily_learning',
      title: 'Daily Evening Learning Target (45 min goal)',
      scheduled_time: `${today}T20:00:00`,
      is_sent: false,
      delivery_channel: 'in_app',
      created_at: new Date().toISOString(),
    },
  ];
}

// Seed Revision Schedules (Spaced Repetition)
export function getInitialRevisions(): RevisionSchedule[] {
  const tomorrow = new Date(Date.now() + 86400000).toISOString().split('T')[0];
  const in3Days = new Date(Date.now() + 3 * 86400000).toISOString().split('T')[0];
  return [
    {
      id: 'rev_1',
      user_id: 'usr_dev_01',
      resource_id: 'res_2',
      resource_title: 'vLLM: Easy, Fast, and Cheap LLM Serving with PagedAttention',
      note_id: 'note_1',
      topic_title: 'PagedAttention Block Table Logic',
      interval_days: 3,
      repetition_count: 1,
      next_revision_date: in3Days,
      last_reviewed_at: new Date(Date.now() - 86400000).toISOString(),
      mastery_status: 'understood',
      created_at: new Date(Date.now() - 86400000).toISOString(),
      updated_at: new Date().toISOString(),
    },
    {
      id: 'rev_2',
      user_id: 'usr_dev_01',
      resource_id: 'res_4',
      resource_title: 'Production Docker Multi-Stage Builds with Cache Mounts',
      topic_title: 'Docker Buildx Cache Mount Flags',
      interval_days: 1,
      repetition_count: 0,
      next_revision_date: tomorrow,
      last_reviewed_at: new Date(Date.now() - 86400000).toISOString(),
      mastery_status: 'progressing',
      created_at: new Date(Date.now() - 86400000).toISOString(),
      updated_at: new Date().toISOString(),
    },
  ];
}

// Storage Manager Class
class LearnVaultStore {
  private activeUid: string | null = null;
  private firestoreUnsub: (() => void) | null = null;

  private isBrowser(): boolean {
    return typeof window !== 'undefined';
  }

  setActiveUid(uid: string | null): void {
    this.activeUid = uid;
  }

  getActiveUid(): string | null {
    return this.activeUid || this.getProfile().id;
  }

  async hydrateFromFirestore(uid: string, onRemoteUpdate?: () => void): Promise<void> {
    this.activeUid = uid;
    const remote = await pullUserWorkspaceFromFirestore(uid);

    const hasRemoteData =
      remote.resources.length > 0 ||
      remote.notes.length > 0 ||
      remote.collections.length > 0 ||
      remote.sessions.length > 0 ||
      remote.tasks.length > 0 ||
      remote.revisions.length > 0;

    if (hasRemoteData) {
      if (remote.profile) {
        const mergedProfile: Profile = { ...this.getProfile(), ...remote.profile, id: uid };
        if (this.isBrowser()) {
          localStorage.setItem(STORAGE_KEYS.PROFILE, JSON.stringify(mergedProfile));
        }
      }
      if (remote.categories.length > 0) this.saveCategories(remote.categories);
      if (remote.resources.length > 0) this.saveResources(remote.resources);
      if (remote.collections.length > 0) this.saveCollections(remote.collections);
      if (remote.notes.length > 0) this.saveNotes(remote.notes);
      if (remote.sessions.length > 0) this.saveSessions(remote.sessions);
      if (remote.tasks.length > 0) this.saveTasks(remote.tasks);
      if (remote.reminders.length > 0) this.saveReminders(remote.reminders);
      if (remote.revisions.length > 0) this.saveRevisions(remote.revisions);
    } else {
      // First-time cloud user: push existing local workspace up to Firestore
      await this.pushLocalToFirestore(uid);
    }

    if (this.firestoreUnsub) {
      this.firestoreUnsub();
    }
    this.firestoreUnsub = subscribeUserWorkspace(uid, {
      onResources: (items) => {
        if (items.length > 0) {
          this.saveResources(items);
          onRemoteUpdate?.();
        }
      },
      onCategories: (items) => {
        if (items.length > 0) {
          this.saveCategories(items);
          onRemoteUpdate?.();
        }
      },
      onCollections: (items) => {
        if (items.length > 0) {
          this.saveCollections(items);
          onRemoteUpdate?.();
        }
      },
      onNotes: (items) => {
        if (items.length > 0) {
          this.saveNotes(items);
          onRemoteUpdate?.();
        }
      },
      onSessions: (items) => {
        if (items.length > 0) {
          this.saveSessions(items);
          onRemoteUpdate?.();
        }
      },
      onTasks: (items) => {
        if (items.length > 0) {
          this.saveTasks(items);
          onRemoteUpdate?.();
        }
      },
      onReminders: (items) => {
        if (items.length > 0) {
          this.saveReminders(items);
          onRemoteUpdate?.();
        }
      },
      onRevisions: (items) => {
        if (items.length > 0) {
          this.saveRevisions(items);
          onRemoteUpdate?.();
        }
      },
    });
  }

  stopFirestoreListener(): void {
    if (this.firestoreUnsub) {
      this.firestoreUnsub();
      this.firestoreUnsub = null;
    }
    this.activeUid = null;
  }

  async pushLocalToFirestore(uid: string): Promise<void> {
    const profile = { ...this.getProfile(), id: uid };
    if (this.isBrowser()) {
      localStorage.setItem(STORAGE_KEYS.PROFILE, JSON.stringify(profile));
    }
    await pushAllToFirestore(uid, {
      profile,
      resources: this.getResources(),
      categories: this.getCategories(),
      collections: this.getCollections(),
      notes: this.getNotes(),
      sessions: this.getSessions(),
      tasks: this.getTasks(),
      reminders: this.getReminders(),
      revisions: this.getRevisions(),
    });
  }

  // Profile
  getProfile(): Profile {
    if (!this.isBrowser()) return DEFAULT_USER;
    const stored = localStorage.getItem(STORAGE_KEYS.PROFILE);
    if (!stored) {
      this.saveProfile(DEFAULT_USER);
      return DEFAULT_USER;
    }
    try {
      return JSON.parse(stored);
    } catch {
      return DEFAULT_USER;
    }
  }

  saveProfile(profile: Profile): void {
    if (this.isBrowser()) {
      localStorage.setItem(STORAGE_KEYS.PROFILE, JSON.stringify(profile));
    }
    void syncDocToFirestore(
      FIRESTORE_COLLECTIONS.USERS,
      profile.id,
      profile as unknown as Record<string, unknown>,
      this.getActiveUid()
    );
  }

  // Categories
  getCategories(): Category[] {
    if (!this.isBrowser()) return getInitialCategories();
    const stored = localStorage.getItem(STORAGE_KEYS.CATEGORIES);
    if (!stored) {
      const initial = getInitialCategories();
      this.saveCategories(initial);
      return initial;
    }
    try {
      return JSON.parse(stored);
    } catch {
      return getInitialCategories();
    }
  }

  saveCategories(categories: Category[]): void {
    if (this.isBrowser()) {
      localStorage.setItem(STORAGE_KEYS.CATEGORIES, JSON.stringify(categories));
    }
  }

  addCategory(name: string, color = '#6366F1', icon = 'folder', description?: string): Category {
    const categories = this.getCategories();
    const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, '-');
    const newCat: Category = {
      id: `cat_${Date.now()}`,
      name,
      slug,
      color,
      icon,
      description,
      is_default: false,
      created_at: new Date().toISOString(),
    };
    categories.push(newCat);
    this.saveCategories(categories);
    void syncDocToFirestore(
      FIRESTORE_COLLECTIONS.CATEGORIES,
      newCat.id,
      newCat as unknown as Record<string, unknown>,
      this.getActiveUid()
    );
    return newCat;
  }

  // Resources
  getResources(): Resource[] {
    if (!this.isBrowser()) {
      return getInitialResources(getInitialCategories());
    }
    const stored = localStorage.getItem(STORAGE_KEYS.RESOURCES);
    if (!stored) {
      const cats = this.getCategories();
      const initial = getInitialResources(cats);
      this.saveResources(initial);
      return initial;
    }
    try {
      const parsed: Resource[] = JSON.parse(stored);
      const cats = this.getCategories();
      const catMap = new Map(cats.map((c) => [c.id, c]));
      return parsed.map((r) => ({
        ...r,
        category: r.category_id ? catMap.get(r.category_id) : undefined,
      }));
    } catch {
      return getInitialResources(this.getCategories());
    }
  }

  saveResources(resources: Resource[]): void {
    if (this.isBrowser()) {
      localStorage.setItem(STORAGE_KEYS.RESOURCES, JSON.stringify(resources));
    }
  }

  findDuplicateUrl(url: string, excludeId?: string): Resource | undefined {
    const cleanUrl = url.trim().toLowerCase().replace(/\/+$/, '');
    const resources = this.getResources();
    return resources.find(
      (r) =>
        r.id !== excludeId &&
        r.url.trim().toLowerCase().replace(/\/+$/, '') === cleanUrl
    );
  }

  saveResource(data: Omit<Resource, 'id' | 'user_id' | 'created_at' | 'updated_at'> & { id?: string }): Resource {
    const resources = this.getResources();
    const profile = this.getProfile();
    const now = new Date().toISOString();

    if (data.id) {
      // Update
      const index = resources.findIndex((r) => r.id === data.id);
      if (index !== -1) {
        const updated: Resource = {
          ...resources[index],
          ...data,
          id: data.id,
          user_id: profile.id,
          updated_at: now,
        };
        resources[index] = updated;
        this.saveResources(resources);
        const { category: _cat, ...firestoreResource } = updated;
        void syncDocToFirestore(
          FIRESTORE_COLLECTIONS.RESOURCES,
          updated.id,
          firestoreResource as unknown as Record<string, unknown>,
          this.getActiveUid()
        );
        return updated;
      }
    }

    // Create New
    const newResource: Resource = {
      ...data,
      id: `res_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
      user_id: profile.id,
      actual_duration_minutes: data.actual_duration_minutes || 0,
      is_archived: false,
      created_at: now,
      updated_at: now,
    };
    resources.unshift(newResource);
    this.saveResources(resources);

    // If scheduled for a date, create or sync daily task
    if (newResource.scheduled_date) {
      this.syncDailyTaskForResource(newResource);
    }

    const { category: _cat, ...firestoreNewResource } = newResource;
    void syncDocToFirestore(
      FIRESTORE_COLLECTIONS.RESOURCES,
      newResource.id,
      firestoreNewResource as unknown as Record<string, unknown>,
      this.getActiveUid()
    );

    return newResource;
  }

  deleteResource(id: string): void {
    const resources = this.getResources().filter((r) => r.id !== id);
    this.saveResources(resources);
    void deleteDocFromFirestore(FIRESTORE_COLLECTIONS.RESOURCES, id, this.getActiveUid());
  }

  // Collections
  getCollections(): Collection[] {
    if (!this.isBrowser()) return getInitialCollections();
    const stored = localStorage.getItem(STORAGE_KEYS.COLLECTIONS);
    if (!stored) {
      const initial = getInitialCollections();
      this.saveCollections(initial);
      return initial;
    }
    try {
      const collections: Collection[] = JSON.parse(stored);
      const resources = this.getResources();
      // recalculate resources_count
      return collections.map((col) => ({
        ...col,
        resources_count: (col.resource_ids || []).filter((id) =>
          resources.some((r) => r.id === id)
        ).length,
      }));
    } catch {
      return getInitialCollections();
    }
  }

  saveCollections(collections: Collection[]): void {
    if (this.isBrowser()) {
      localStorage.setItem(STORAGE_KEYS.COLLECTIONS, JSON.stringify(collections));
    }
  }

  saveCollection(data: Partial<Collection> & { title: string }): Collection {
    const collections = this.getCollections();
    const profile = this.getProfile();
    const now = new Date().toISOString();

    if (data.id) {
      const index = collections.findIndex((c) => c.id === data.id);
      if (index !== -1) {
        const updated: Collection = {
          ...collections[index],
          ...data,
          updated_at: now,
        };
        collections[index] = updated;
        this.saveCollections(collections);
        void syncDocToFirestore(
          FIRESTORE_COLLECTIONS.COLLECTIONS,
          updated.id,
          updated as unknown as Record<string, unknown>,
          this.getActiveUid()
        );
        return updated;
      }
    }

    const newCol: Collection = {
      id: `col_${Date.now()}`,
      user_id: profile.id,
      title: data.title,
      description: data.description || '',
      color: data.color || '#6366F1',
      icon: data.icon || 'bookmark',
      resource_ids: data.resource_ids || [],
      resources_count: (data.resource_ids || []).length,
      created_at: now,
      updated_at: now,
    };
    collections.push(newCol);
    this.saveCollections(collections);
    void syncDocToFirestore(
      FIRESTORE_COLLECTIONS.COLLECTIONS,
      newCol.id,
      newCol as unknown as Record<string, unknown>,
      this.getActiveUid()
    );
    return newCol;
  }

  toggleResourceInCollection(collectionId: string, resourceId: string): void {
    const collections = this.getCollections();
    const col = collections.find((c) => c.id === collectionId);
    if (!col) return;
    const ids = new Set(col.resource_ids || []);
    if (ids.has(resourceId)) {
      ids.delete(resourceId);
    } else {
      ids.add(resourceId);
    }
    col.resource_ids = Array.from(ids);
    col.resources_count = col.resource_ids.length;
    col.updated_at = new Date().toISOString();
    this.saveCollections(collections);
    void syncDocToFirestore(
      FIRESTORE_COLLECTIONS.COLLECTIONS,
      col.id,
      col as unknown as Record<string, unknown>,
      this.getActiveUid()
    );
  }

  deleteCollection(id: string): void {
    const collections = this.getCollections().filter((c) => c.id !== id);
    this.saveCollections(collections);
    void deleteDocFromFirestore(FIRESTORE_COLLECTIONS.COLLECTIONS, id, this.getActiveUid());
  }

  // Notes
  getNotes(): Note[] {
    if (!this.isBrowser()) return getInitialNotes();
    const stored = localStorage.getItem(STORAGE_KEYS.NOTES);
    if (!stored) {
      const initial = getInitialNotes();
      this.saveNotes(initial);
      return initial;
    }
    try {
      return JSON.parse(stored);
    } catch {
      return getInitialNotes();
    }
  }

  saveNotes(notes: Note[]): void {
    if (this.isBrowser()) {
      localStorage.setItem(STORAGE_KEYS.NOTES, JSON.stringify(notes));
    }
  }

  saveNote(noteData: Partial<Note> & { title: string; content: string }): Note {
    const notes = this.getNotes();
    const profile = this.getProfile();
    const now = new Date().toISOString();

    if (noteData.id) {
      const index = notes.findIndex((n) => n.id === noteData.id);
      if (index !== -1) {
        const updated: Note = {
          ...notes[index],
          ...noteData,
          updated_at: now,
        };
        notes[index] = updated;
        this.saveNotes(notes);
        void syncDocToFirestore(
          FIRESTORE_COLLECTIONS.NOTES,
          updated.id,
          updated as unknown as Record<string, unknown>,
          this.getActiveUid()
        );
        return updated;
      }
    }

    const newNote: Note = {
      id: `note_${Date.now()}`,
      user_id: profile.id,
      title: noteData.title,
      content: noteData.content,
      is_quick_note: noteData.is_quick_note || false,
      tags: noteData.tags || [],
      resource_id: noteData.resource_id,
      resource_title: noteData.resource_title,
      reflection: noteData.reflection,
      created_at: now,
      updated_at: now,
    };
    notes.unshift(newNote);
    this.saveNotes(notes);
    void syncDocToFirestore(
      FIRESTORE_COLLECTIONS.NOTES,
      newNote.id,
      newNote as unknown as Record<string, unknown>,
      this.getActiveUid()
    );
    return newNote;
  }

  deleteNote(id: string): void {
    const notes = this.getNotes().filter((n) => n.id !== id);
    this.saveNotes(notes);
    void deleteDocFromFirestore(FIRESTORE_COLLECTIONS.NOTES, id, this.getActiveUid());
  }

  // Learning Sessions
  getSessions(): LearningSession[] {
    if (!this.isBrowser()) return getInitialSessions();
    const stored = localStorage.getItem(STORAGE_KEYS.SESSIONS);
    if (!stored) {
      const initial = getInitialSessions();
      this.saveSessions(initial);
      return initial;
    }
    try {
      return JSON.parse(stored);
    } catch {
      return getInitialSessions();
    }
  }

  saveSessions(sessions: LearningSession[]): void {
    if (this.isBrowser()) {
      localStorage.setItem(STORAGE_KEYS.SESSIONS, JSON.stringify(sessions));
    }
  }

  addSession(sessionData: Omit<LearningSession, 'id' | 'user_id' | 'created_at'>): LearningSession {
    const sessions = this.getSessions();
    const profile = this.getProfile();
    const newSession: LearningSession = {
      ...sessionData,
      id: `sess_${Date.now()}`,
      user_id: profile.id,
      created_at: new Date().toISOString(),
    };
    sessions.unshift(newSession);
    this.saveSessions(sessions);
    void syncDocToFirestore(
      FIRESTORE_COLLECTIONS.SESSIONS,
      newSession.id,
      newSession as unknown as Record<string, unknown>,
      this.getActiveUid()
    );

    // If associated with a resource, update its actual learning duration
    if (newSession.resource_id) {
      const resources = this.getResources();
      const res = resources.find((r) => r.id === newSession.resource_id);
      if (res) {
        const addedMinutes = Math.round(newSession.duration_seconds / 60);
        res.actual_duration_minutes = (res.actual_duration_minutes || 0) + addedMinutes;
        if (res.status === 'to_watch') {
          res.status = 'in_progress';
        }
        res.updated_at = new Date().toISOString();
        this.saveResources(resources);
        const { category: _cat, ...firestoreRes } = res;
        void syncDocToFirestore(
          FIRESTORE_COLLECTIONS.RESOURCES,
          res.id,
          firestoreRes as unknown as Record<string, unknown>,
          this.getActiveUid()
        );
      }
    }

    return newSession;
  }

  // Daily Tasks
  getTasks(): DailyTask[] {
    if (!this.isBrowser()) return getInitialTasks();
    const stored = localStorage.getItem(STORAGE_KEYS.TASKS);
    if (!stored) {
      const initial = getInitialTasks();
      this.saveTasks(initial);
      return initial;
    }
    try {
      return JSON.parse(stored);
    } catch {
      return getInitialTasks();
    }
  }

  saveTasks(tasks: DailyTask[]): void {
    if (this.isBrowser()) {
      localStorage.setItem(STORAGE_KEYS.TASKS, JSON.stringify(tasks));
    }
  }

  toggleTaskCompleted(taskId: string): DailyTask | undefined {
    const tasks = this.getTasks();
    const task = tasks.find((t) => t.id === taskId);
    if (!task) return undefined;
    task.is_completed = !task.is_completed;
    task.completed_at = task.is_completed ? new Date().toISOString() : undefined;
    this.saveTasks(tasks);
    const { resource: _res, ...firestoreTask } = task;
    void syncDocToFirestore(
      FIRESTORE_COLLECTIONS.TASKS,
      task.id,
      firestoreTask as unknown as Record<string, unknown>,
      this.getActiveUid()
    );

    // If task was tied to a resource and completed, optionally mark resource status
    if (task.resource_id && task.is_completed) {
      const resources = this.getResources();
      const res = resources.find((r) => r.id === task.resource_id);
      if (res && res.status !== 'completed') {
        res.status = 'completed';
        res.completed_at = new Date().toISOString();
        this.saveResources(resources);
        const { category: _cat, ...firestoreRes } = res;
        void syncDocToFirestore(
          FIRESTORE_COLLECTIONS.RESOURCES,
          res.id,
          firestoreRes as unknown as Record<string, unknown>,
          this.getActiveUid()
        );
      }
    }
    return task;
  }

  addTask(taskData: Omit<DailyTask, 'id' | 'user_id' | 'created_at'>): DailyTask {
    const tasks = this.getTasks();
    const profile = this.getProfile();
    const newTask: DailyTask = {
      ...taskData,
      id: `task_${Date.now()}`,
      user_id: profile.id,
      created_at: new Date().toISOString(),
    };
    tasks.push(newTask);
    this.saveTasks(tasks);
    const { resource: _res, ...firestoreTask } = newTask;
    void syncDocToFirestore(
      FIRESTORE_COLLECTIONS.TASKS,
      newTask.id,
      firestoreTask as unknown as Record<string, unknown>,
      this.getActiveUid()
    );
    return newTask;
  }

  private syncDailyTaskForResource(resource: Resource): void {
    if (!resource.scheduled_date) return;
    const tasks = this.getTasks();
    const existing = tasks.find((t) => t.resource_id === resource.id);
    if (existing) {
      existing.scheduled_date = resource.scheduled_date;
      existing.title = resource.title;
      existing.duration_minutes = resource.estimated_duration_minutes || 20;
    } else {
      tasks.push({
        id: `task_${Date.now()}`,
        user_id: resource.user_id,
        resource_id: resource.id,
        title: resource.title,
        scheduled_date: resource.scheduled_date,
        duration_minutes: resource.estimated_duration_minutes || 20,
        is_completed: resource.status === 'completed',
        created_at: new Date().toISOString(),
      });
    }
    this.saveTasks(tasks);
  }

  // Reminders
  getReminders(): Reminder[] {
    if (!this.isBrowser()) return getInitialReminders();
    const stored = localStorage.getItem(STORAGE_KEYS.REMINDERS);
    if (!stored) {
      const initial = getInitialReminders();
      this.saveReminders(initial);
      return initial;
    }
    try {
      return JSON.parse(stored);
    } catch {
      return getInitialReminders();
    }
  }

  saveReminders(reminders: Reminder[]): void {
    if (this.isBrowser()) {
      localStorage.setItem(STORAGE_KEYS.REMINDERS, JSON.stringify(reminders));
    }
  }

  addReminder(reminderData: Omit<Reminder, 'id' | 'user_id' | 'created_at'>): Reminder {
    const reminders = this.getReminders();
    const profile = this.getProfile();
    const newRem: Reminder = {
      ...reminderData,
      id: `rem_${Date.now()}`,
      user_id: profile.id,
      created_at: new Date().toISOString(),
    };
    reminders.push(newRem);
    this.saveReminders(reminders);
    void syncDocToFirestore(
      FIRESTORE_COLLECTIONS.REMINDERS,
      newRem.id,
      newRem as unknown as Record<string, unknown>,
      this.getActiveUid()
    );
    return newRem;
  }

  markReminderSent(id: string): void {
    const reminders = this.getReminders();
    const rem = reminders.find((r) => r.id === id);
    if (rem) {
      rem.is_sent = true;
      rem.sent_at = new Date().toISOString();
      this.saveReminders(reminders);
      void syncDocToFirestore(
        FIRESTORE_COLLECTIONS.REMINDERS,
        rem.id,
        rem as unknown as Record<string, unknown>,
        this.getActiveUid()
      );
    }
  }

  // Revision Schedules
  getRevisions(): RevisionSchedule[] {
    if (!this.isBrowser()) return getInitialRevisions();
    const stored = localStorage.getItem(STORAGE_KEYS.REVISIONS);
    if (!stored) {
      const initial = getInitialRevisions();
      this.saveRevisions(initial);
      return initial;
    }
    try {
      return JSON.parse(stored);
    } catch {
      return getInitialRevisions();
    }
  }

  saveRevisions(revisions: RevisionSchedule[]): void {
    if (this.isBrowser()) {
      localStorage.setItem(STORAGE_KEYS.REVISIONS, JSON.stringify(revisions));
    }
  }

  createOrUpdateRevision(data: {
    resource_id?: string;
    resource_title?: string;
    note_id?: string;
    topic_title: string;
    interval_days: number;
    mastery_status?: MasteryStatus;
  }): RevisionSchedule {
    const revisions = this.getRevisions();
    const profile = this.getProfile();
    const now = new Date();
    const nextDate = new Date(now.getTime() + data.interval_days * 86400000)
      .toISOString()
      .split('T')[0];

    const existing = revisions.find(
      (r) =>
        (data.resource_id && r.resource_id === data.resource_id) ||
        (data.note_id && r.note_id === data.note_id) ||
        r.topic_title.toLowerCase() === data.topic_title.toLowerCase()
    );

    if (existing) {
      existing.interval_days = data.interval_days;
      existing.repetition_count = (existing.repetition_count || 0) + 1;
      existing.next_revision_date = nextDate;
      existing.last_reviewed_at = now.toISOString();
      if (data.mastery_status) existing.mastery_status = data.mastery_status;
      existing.updated_at = now.toISOString();
      this.saveRevisions(revisions);
      void syncDocToFirestore(
        FIRESTORE_COLLECTIONS.REVISIONS,
        existing.id,
        existing as unknown as Record<string, unknown>,
        this.getActiveUid()
      );
      return existing;
    }

    const newRev: RevisionSchedule = {
      id: `rev_${Date.now()}`,
      user_id: profile.id,
      resource_id: data.resource_id,
      resource_title: data.resource_title,
      note_id: data.note_id,
      topic_title: data.topic_title,
      interval_days: data.interval_days,
      repetition_count: 0,
      next_revision_date: nextDate,
      mastery_status: data.mastery_status || 'progressing',
      created_at: now.toISOString(),
      updated_at: now.toISOString(),
    };
    revisions.push(newRev);
    this.saveRevisions(revisions);
    void syncDocToFirestore(
      FIRESTORE_COLLECTIONS.REVISIONS,
      newRev.id,
      newRev as unknown as Record<string, unknown>,
      this.getActiveUid()
    );
    return newRev;
  }

  // Dashboard Statistics (from actual records)
  getDashboardStats(): DashboardStats {
    const resources = this.getResources().filter((r) => !r.is_archived);
    const sessions = this.getSessions();
    const tasks = this.getTasks();
    const profile = this.getProfile();
    const today = new Date().toISOString().split('T')[0];

    const totalSaved = resources.length;
    const completed = resources.filter((r) => r.status === 'completed').length;
    const inProgress = resources.filter((r) => r.status === 'in_progress').length;
    const pending = resources.filter((r) => r.status === 'to_watch' || r.status === 'on_hold').length;

    // Total learning time in minutes from actual recorded sessions
    const totalLearningTimeMinutes = Math.round(
      sessions.reduce((acc, s) => acc + s.duration_seconds, 0) / 60
    );

    // Calculate streak from session dates
    const uniqueSessionDates = new Set(
      sessions.map((s) => s.start_time.split('T')[0])
    );
    let streak = 0;
    const checkDate = new Date();
    // Check today or yesterday as streak head
    const todayStr = checkDate.toISOString().split('T')[0];
    if (uniqueSessionDates.has(todayStr)) {
      streak = 1;
      checkDate.setDate(checkDate.getDate() - 1);
    } else {
      checkDate.setDate(checkDate.getDate() - 1);
      const yesterdayStr = checkDate.toISOString().split('T')[0];
      if (uniqueSessionDates.has(yesterdayStr)) {
        streak = 1;
        checkDate.setDate(checkDate.getDate() - 1);
      }
    }
    while (streak > 0) {
      const dStr = checkDate.toISOString().split('T')[0];
      if (uniqueSessionDates.has(dStr)) {
        streak++;
        checkDate.setDate(checkDate.getDate() - 1);
      } else {
        break;
      }
    }
    // Fallback minimum 1 if recent activity
    const currentStreakDays = streak > 0 ? streak : uniqueSessionDates.size > 0 ? 1 : 0;

    // Weekly completion percentage
    const weekAgo = new Date(Date.now() - 7 * 86400000).toISOString();
    const savedThisWeek = resources.filter((r) => r.created_at >= weekAgo).length;
    const completedThisWeek = resources.filter(
      (r) => r.completed_at && r.completed_at >= weekAgo
    ).length;
    const weeklyCompletionPercentage =
      savedThisWeek > 0 ? Math.round((completedThisWeek / savedThisWeek) * 100) : 100;

    // Today's scheduled tasks & resources
    const todayTasks = tasks.filter((t) => t.scheduled_date === today);
    const todayResources = resources.filter((r) => r.scheduled_date === today);
    const todayScheduledCount = Math.max(todayTasks.length, todayResources.length);
    const todayCompletedCount = todayTasks.filter((t) => t.is_completed).length;
    const todayRemainingMinutes = todayTasks
      .filter((t) => !t.is_completed)
      .reduce((acc, t) => acc + t.duration_minutes, 0);

    return {
      totalSaved,
      completed,
      pending,
      inProgress,
      totalLearningTimeMinutes,
      currentStreakDays,
      weeklyCompletionPercentage,
      todayScheduledCount,
      todayCompletedCount,
      todayRemainingMinutes,
      dailyGoalMinutes: profile.daily_target_minutes || 45,
    };
  }

  // Backup & Export / Import
  exportFullBackup(): string {
    return JSON.stringify(
      {
        version: '1.0',
        exported_at: new Date().toISOString(),
        profile: this.getProfile(),
        resources: this.getResources(),
        categories: this.getCategories(),
        collections: this.getCollections(),
        notes: this.getNotes(),
        sessions: this.getSessions(),
        tasks: this.getTasks(),
        reminders: this.getReminders(),
        revisions: this.getRevisions(),
      },
      null,
      2
    );
  }

  exportResourcesCsv(): string {
    const resources = this.getResources();
    const headers = [
      'ID',
      'Title',
      'URL',
      'Platform',
      'Category',
      'Priority',
      'Status',
      'Est. Minutes',
      'Actual Minutes',
      'Date Saved',
    ];
    const rows = resources.map((r) => [
      `"${r.id}"`,
      `"${r.title.replace(/"/g, '""')}"`,
      `"${r.url}"`,
      `"${r.platform}"`,
      `"${r.category?.name || ''}"`,
      `"${r.priority}"`,
      `"${r.status}"`,
      r.estimated_duration_minutes,
      r.actual_duration_minutes,
      `"${r.created_at}"`,
    ]);
    return [headers.join(','), ...rows.map((row) => row.join(','))].join('\n');
  }

  importBackup(jsonString: string): { success: boolean; count: number; error?: string } {
    try {
      const data = JSON.parse(jsonString);
      if (Array.isArray(data.resources)) {
        this.saveResources(data.resources);
      }
      if (Array.isArray(data.categories)) {
        this.saveCategories(data.categories);
      }
      if (Array.isArray(data.collections)) {
        this.saveCollections(data.collections);
      }
      if (Array.isArray(data.notes)) {
        this.saveNotes(data.notes);
      }
      if (Array.isArray(data.sessions)) {
        this.saveSessions(data.sessions);
      }
      if (Array.isArray(data.tasks)) {
        this.saveTasks(data.tasks);
      }
      return { success: true, count: data.resources?.length || 0 };
    } catch (e: any) {
      return { success: false, count: 0, error: e.message };
    }
  }

  clearAllData(): void {
    if (!this.isBrowser()) return;
    localStorage.removeItem(STORAGE_KEYS.RESOURCES);
    localStorage.removeItem(STORAGE_KEYS.COLLECTIONS);
    localStorage.removeItem(STORAGE_KEYS.NOTES);
    localStorage.removeItem(STORAGE_KEYS.SESSIONS);
    localStorage.removeItem(STORAGE_KEYS.TASKS);
    localStorage.removeItem(STORAGE_KEYS.REMINDERS);
    localStorage.removeItem(STORAGE_KEYS.REVISIONS);
  }
}

export const store = new LearnVaultStore();
