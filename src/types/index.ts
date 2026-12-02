export type Platform =
  | 'youtube'
  | 'instagram'
  | 'linkedin'
  | 'facebook'
  | 'twitter'
  | 'github'
  | 'blog'
  | 'documentation'
  | 'other';

export type Priority = 'low' | 'medium' | 'high' | 'urgent';

export type ResourceStatus =
  | 'to_watch'
  | 'in_progress'
  | 'completed'
  | 'on_hold'
  | 'archived';

export type MasteryStatus = 'needs_practice' | 'progressing' | 'understood' | 'mastered';

export type ReminderType =
  | 'daily_learning'
  | 'individual_resource'
  | 'upcoming_session'
  | 'overdue_learning'
  | 'weekly_review';

export interface Profile {
  id: string;
  email: string;
  full_name?: string;
  avatar_url?: string;
  timezone: string;
  theme: 'dark' | 'light' | 'system';
  daily_target_minutes: number;
  notification_preferences: {
    browser: boolean;
    in_app: boolean;
    daily_reminder: boolean;
    reminder_time: string;
  };
  default_sort: string;
  created_at: string;
  updated_at: string;
}

export interface Category {
  id: string;
  user_id?: string;
  name: string;
  slug: string;
  description?: string;
  color: string;
  icon?: string;
  is_default?: boolean;
  created_at?: string;
}

export interface Tag {
  id: string;
  user_id?: string;
  name: string;
  created_at?: string;
}

export interface Resource {
  id: string;
  user_id: string;
  url: string;
  title: string;
  platform: Platform;
  description?: string;
  thumbnail_url?: string;
  category_id?: string;
  category?: Category;
  tags?: string[];
  priority: Priority;
  status: ResourceStatus;
  why_saved?: string;
  scheduled_date?: string; // YYYY-MM-DD
  scheduled_time?: string; // HH:mm
  estimated_duration_minutes: number;
  actual_duration_minutes: number;
  completed_at?: string;
  is_archived: boolean;
  created_at: string;
  updated_at: string;
}

export interface Collection {
  id: string;
  user_id: string;
  title: string;
  description?: string;
  color: string;
  icon?: string;
  resource_ids?: string[];
  resources_count?: number;
  created_at: string;
  updated_at: string;
}

export interface StructuredReflection {
  whatLearned: string;
  importantConcepts: string;
  usefulCode?: string;
  whereApply: string;
  whatNext: string;
  personalUnderstanding: string;
}

export interface Note {
  id: string;
  user_id: string;
  resource_id?: string;
  resource_title?: string;
  title: string;
  content: string;
  is_quick_note: boolean;
  tags: string[];
  reflection?: StructuredReflection;
  created_at: string;
  updated_at: string;
}

export interface LearningSession {
  id: string;
  user_id: string;
  resource_id?: string;
  resource_title?: string;
  start_time: string;
  end_time: string;
  duration_seconds: number;
  notes?: string;
  reflection?: string;
  created_at: string;
}

export interface DailyTask {
  id: string;
  user_id: string;
  resource_id?: string;
  resource?: Resource;
  title: string;
  scheduled_date: string;
  duration_minutes: number;
  is_completed: boolean;
  completed_at?: string;
  created_at: string;
}

export interface Reminder {
  id: string;
  user_id: string;
  resource_id?: string;
  resource_title?: string;
  reminder_type: ReminderType;
  title: string;
  scheduled_time: string;
  is_sent: boolean;
  sent_at?: string;
  delivery_channel: 'browser' | 'in_app' | 'both';
  created_at: string;
}

export interface RevisionSchedule {
  id: string;
  user_id: string;
  resource_id?: string;
  resource_title?: string;
  note_id?: string;
  topic_title: string;
  interval_days: number; // 1, 3, 7, 30
  repetition_count: number;
  next_revision_date: string;
  last_reviewed_at?: string;
  mastery_status: MasteryStatus;
  created_at: string;
  updated_at: string;
}

export interface DashboardStats {
  totalSaved: number;
  completed: number;
  pending: number;
  inProgress: number;
  totalLearningTimeMinutes: number;
  currentStreakDays: number;
  weeklyCompletionPercentage: number;
  todayScheduledCount: number;
  todayCompletedCount: number;
  todayRemainingMinutes: number;
  dailyGoalMinutes: number;
}

export const DEFAULT_TECHNICAL_CATEGORIES: Omit<Category, 'id' | 'user_id' | 'created_at'>[] = [
  { name: 'Artificial Intelligence', slug: 'artificial-intelligence', color: '#6366F1', icon: 'bot' },
  { name: 'Machine Learning', slug: 'machine-learning', color: '#8B5CF6', icon: 'brain' },
  { name: 'Programming', slug: 'programming', color: '#3B82F6', icon: 'code' },
  { name: 'Python', slug: 'python', color: '#10B981', icon: 'terminal' },
  { name: 'Java', slug: 'java', color: '#F59E0B', icon: 'coffee' },
  { name: 'C++', slug: 'c-plus-plus', color: '#06B6D4', icon: 'cpu' },
  { name: 'Web Development', slug: 'web-development', color: '#EC4899', icon: 'globe' },
  { name: 'Frontend Development', slug: 'frontend-development', color: '#14B8A6', icon: 'layout' },
  { name: 'Backend Development', slug: 'backend-development', color: '#84CC16', icon: 'server' },
  { name: 'Full Stack Development', slug: 'full-stack-development', color: '#6366F1', icon: 'layers' },
  { name: 'Database Management', slug: 'database-management', color: '#EAB308', icon: 'database' },
  { name: 'Cloud Computing', slug: 'cloud-computing', color: '#0EA5E9', icon: 'cloud' },
  { name: 'DevOps', slug: 'devops', color: '#F97316', icon: 'git-branch' },
  { name: 'Cybersecurity', slug: 'cybersecurity', color: '#EF4444', icon: 'shield' },
  { name: 'Data Structures & Algorithms', slug: 'dsa', color: '#A855F7', icon: 'binary' },
  { name: 'Software Engineering', slug: 'software-engineering', color: '#22C55E', icon: 'wrench' },
  { name: 'Git & GitHub', slug: 'git-github', color: '#64748B', icon: 'git-pull-request' },
  { name: 'Career Development', slug: 'career-development', color: '#F43F5E', icon: 'briefcase' },
  { name: 'System Design', slug: 'system-design', color: '#4F46E5', icon: 'workflow' },
  { name: 'Interesting Ideas', slug: 'interesting-ideas', color: '#D946EF', icon: 'sparkles' },
];
