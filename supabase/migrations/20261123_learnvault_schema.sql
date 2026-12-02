-- LearnVault Database Architecture & Schema
-- PostgreSQL + Supabase with Row Level Security (RLS)

-- 1. Profiles Table
CREATE TABLE IF NOT EXISTS public.profiles (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    email TEXT NOT NULL,
    full_name TEXT,
    avatar_url TEXT,
    timezone TEXT DEFAULT 'UTC',
    theme TEXT DEFAULT 'dark' CHECK (theme IN ('dark', 'light', 'system')),
    daily_target_minutes INTEGER DEFAULT 30 CHECK (daily_target_minutes > 0),
    notification_preferences JSONB DEFAULT '{"browser": true, "in_app": true, "daily_reminder": true, "reminder_time": "20:00"}'::JSONB,
    default_sort TEXT DEFAULT 'recently_saved',
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2. Categories Table
CREATE TABLE IF NOT EXISTS public.categories (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    slug TEXT NOT NULL,
    description TEXT,
    color TEXT DEFAULT '#6366F1',
    icon TEXT DEFAULT 'folder',
    is_default BOOLEAN DEFAULT false,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(user_id, slug)
);

-- 3. Tags Table
CREATE TABLE IF NOT EXISTS public.tags (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(user_id, name)
);

-- 4. Resources Table
CREATE TABLE IF NOT EXISTS public.resources (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    url TEXT NOT NULL,
    title TEXT NOT NULL,
    platform TEXT NOT NULL CHECK (platform IN ('youtube', 'instagram', 'linkedin', 'facebook', 'twitter', 'github', 'blog', 'documentation', 'other')),
    description TEXT,
    thumbnail_url TEXT,
    category_id UUID REFERENCES public.categories(id) ON DELETE SET NULL,
    priority TEXT NOT NULL DEFAULT 'medium' CHECK (priority IN ('low', 'medium', 'high', 'urgent')),
    status TEXT NOT NULL DEFAULT 'to_watch' CHECK (status IN ('to_watch', 'in_progress', 'completed', 'on_hold', 'archived')),
    why_saved TEXT,
    scheduled_date DATE,
    scheduled_time TIME,
    estimated_duration_minutes INTEGER DEFAULT 15,
    actual_duration_minutes INTEGER DEFAULT 0,
    completed_at TIMESTAMPTZ,
    is_archived BOOLEAN DEFAULT false,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 5. Resource Tags Link Table
CREATE TABLE IF NOT EXISTS public.resource_tags (
    resource_id UUID NOT NULL REFERENCES public.resources(id) ON DELETE CASCADE,
    tag_id UUID NOT NULL REFERENCES public.tags(id) ON DELETE CASCADE,
    PRIMARY KEY (resource_id, tag_id)
);

-- 6. Collections Table
CREATE TABLE IF NOT EXISTS public.collections (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    title TEXT NOT NULL,
    description TEXT,
    color TEXT DEFAULT '#8B5CF6',
    icon TEXT DEFAULT 'bookmark',
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 7. Collection Resources Link Table
CREATE TABLE IF NOT EXISTS public.collection_resources (
    collection_id UUID NOT NULL REFERENCES public.collections(id) ON DELETE CASCADE,
    resource_id UUID NOT NULL REFERENCES public.resources(id) ON DELETE CASCADE,
    added_at TIMESTAMPTZ DEFAULT NOW(),
    PRIMARY KEY (collection_id, resource_id)
);

-- 8. Notes Table
CREATE TABLE IF NOT EXISTS public.notes (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    resource_id UUID REFERENCES public.resources(id) ON DELETE SET NULL,
    title TEXT NOT NULL,
    content TEXT NOT NULL,
    is_quick_note BOOLEAN DEFAULT false,
    tags TEXT[] DEFAULT ARRAY[]::TEXT[],
    reflection JSONB, -- { whatLearned, importantConcepts, usefulCode, whereApply, whatNext, personalUnderstanding }
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 9. Learning Sessions Table
CREATE TABLE IF NOT EXISTS public.learning_sessions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    resource_id UUID REFERENCES public.resources(id) ON DELETE SET NULL,
    start_time TIMESTAMPTZ NOT NULL,
    end_time TIMESTAMPTZ NOT NULL,
    duration_seconds INTEGER NOT NULL CHECK (duration_seconds >= 0),
    notes TEXT,
    reflection TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 10. Daily Tasks Table
CREATE TABLE IF NOT EXISTS public.daily_tasks (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    resource_id UUID REFERENCES public.resources(id) ON DELETE SET NULL,
    title TEXT NOT NULL,
    scheduled_date DATE NOT NULL,
    duration_minutes INTEGER DEFAULT 20,
    is_completed BOOLEAN DEFAULT false,
    completed_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 11. Reminders Table
CREATE TABLE IF NOT EXISTS public.reminders (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    resource_id UUID REFERENCES public.resources(id) ON DELETE CASCADE,
    reminder_type TEXT NOT NULL CHECK (reminder_type IN ('daily_learning', 'individual_resource', 'upcoming_session', 'overdue_learning', 'weekly_review')),
    title TEXT NOT NULL,
    scheduled_time TIMESTAMPTZ NOT NULL,
    is_sent BOOLEAN DEFAULT false,
    sent_at TIMESTAMPTZ,
    delivery_channel TEXT DEFAULT 'browser' CHECK (delivery_channel IN ('browser', 'in_app', 'both')),
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 12. Revision Schedules Table
CREATE TABLE IF NOT EXISTS public.revision_schedules (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    resource_id UUID REFERENCES public.resources(id) ON DELETE CASCADE,
    note_id UUID REFERENCES public.notes(id) ON DELETE SET NULL,
    topic_title TEXT NOT NULL,
    interval_days INTEGER NOT NULL DEFAULT 1 CHECK (interval_days > 0),
    repetition_count INTEGER DEFAULT 0,
    next_revision_date DATE NOT NULL,
    last_reviewed_at TIMESTAMPTZ,
    mastery_status TEXT NOT NULL DEFAULT 'progressing' CHECK (mastery_status IN ('needs_practice', 'progressing', 'understood', 'mastered')),
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Indexes for performance
CREATE INDEX IF NOT EXISTS idx_resources_user_status ON public.resources(user_id, status);
CREATE INDEX IF NOT EXISTS idx_resources_user_scheduled ON public.resources(user_id, scheduled_date);
CREATE INDEX IF NOT EXISTS idx_resources_url ON public.resources(user_id, url);
CREATE INDEX IF NOT EXISTS idx_notes_user_resource ON public.notes(user_id, resource_id);
CREATE INDEX IF NOT EXISTS idx_sessions_user_date ON public.learning_sessions(user_id, start_time);
CREATE INDEX IF NOT EXISTS idx_daily_tasks_user_date ON public.daily_tasks(user_id, scheduled_date);
CREATE INDEX IF NOT EXISTS idx_reminders_user_scheduled ON public.reminders(user_id, scheduled_time, is_sent);
CREATE INDEX IF NOT EXISTS idx_revisions_user_date ON public.revision_schedules(user_id, next_revision_date);

-- Enable Row Level Security (RLS) on all tables
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.tags ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.resources ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.resource_tags ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.collections ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.collection_resources ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.notes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.learning_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.daily_tasks ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.reminders ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.revision_schedules ENABLE ROW LEVEL SECURITY;

-- RLS Policies: User isolation
CREATE POLICY "Users can view own profile" ON public.profiles FOR SELECT USING (auth.uid() = id);
CREATE POLICY "Users can update own profile" ON public.profiles FOR UPDATE USING (auth.uid() = id);

CREATE POLICY "Users can manage own categories" ON public.categories FOR ALL USING (auth.uid() = user_id);
CREATE POLICY "Users can manage own tags" ON public.tags FOR ALL USING (auth.uid() = user_id);
CREATE POLICY "Users can manage own resources" ON public.resources FOR ALL USING (auth.uid() = user_id);
CREATE POLICY "Users can manage own resource tags" ON public.resource_tags FOR ALL USING (
    EXISTS (SELECT 1 FROM public.resources WHERE resources.id = resource_tags.resource_id AND resources.user_id = auth.uid())
);
CREATE POLICY "Users can manage own collections" ON public.collections FOR ALL USING (auth.uid() = user_id);
CREATE POLICY "Users can manage own collection resources" ON public.collection_resources FOR ALL USING (
    EXISTS (SELECT 1 FROM public.collections WHERE collections.id = collection_resources.collection_id AND collections.user_id = auth.uid())
);
CREATE POLICY "Users can manage own notes" ON public.notes FOR ALL USING (auth.uid() = user_id);
CREATE POLICY "Users can manage own learning sessions" ON public.learning_sessions FOR ALL USING (auth.uid() = user_id);
CREATE POLICY "Users can manage own daily tasks" ON public.daily_tasks FOR ALL USING (auth.uid() = user_id);
CREATE POLICY "Users can manage own reminders" ON public.reminders FOR ALL USING (auth.uid() = user_id);
CREATE POLICY "Users can manage own revision schedules" ON public.revision_schedules FOR ALL USING (auth.uid() = user_id);
