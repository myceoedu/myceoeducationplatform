-- LMS Membership Platform - Database Schema (Fixed for Supabase Auth)
-- Run this in Supabase SQL Editor

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- =====================================================
-- ENUMS
-- =====================================================

CREATE TYPE user_role AS ENUM ('parent', 'admin');
CREATE TYPE plan_type AS ENUM ('basic', 'standard', 'premium');
CREATE TYPE billing_status AS ENUM ('trial', 'active', 'past_due', 'canceled');
CREATE TYPE gender_type AS ENUM ('male', 'female', 'other', 'prefer_not_to_say');
CREATE TYPE difficulty_level AS ENUM ('beginner', 'intermediate', 'advanced');
CREATE TYPE lesson_type AS ENUM ('video', 'text', 'quiz', 'activity');
CREATE TYPE activity_type AS ENUM ('module_start', 'lesson_complete', 'quiz_attempt', 'module_complete');
CREATE TYPE achievement_category AS ENUM ('milestone', 'performance', 'company', 'engagement');
CREATE TYPE rarity_level AS ENUM ('common', 'rare', 'epic', 'legendary');
CREATE TYPE subscription_status AS ENUM ('trialing', 'active', 'past_due', 'canceled', 'incomplete');

-- =====================================================
-- TABLES
-- =====================================================

-- Users table (links to Supabase Auth)
-- This table stores additional user metadata
-- The actual authentication is handled by auth.users
CREATE TABLE users (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    email TEXT UNIQUE NOT NULL,
    role user_role DEFAULT 'parent' NOT NULL,
    email_verified BOOLEAN DEFAULT false,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    last_login TIMESTAMPTZ
);

CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_role ON users(role);

-- Parents table
CREATE TABLE parents (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID UNIQUE NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    stripe_customer_id TEXT UNIQUE,
    plan plan_type DEFAULT 'basic',
    billing_status billing_status DEFAULT 'trial',
    trial_end TIMESTAMPTZ,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_parents_user_id ON parents(user_id);
CREATE INDEX idx_parents_billing_status ON parents(billing_status);
CREATE INDEX idx_parents_stripe_customer_id ON parents(stripe_customer_id);

-- Children table
CREATE TABLE children (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    parent_id UUID NOT NULL REFERENCES parents(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    age INTEGER NOT NULL CHECK (age >= 6 AND age <= 16),
    gender gender_type,
    profile_pic_url TEXT,
    code TEXT UNIQUE NOT NULL,
    active BOOLEAN DEFAULT true,
    total_xp INTEGER DEFAULT 0,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE UNIQUE INDEX idx_children_code ON children(code);
CREATE INDEX idx_children_parent_id ON children(parent_id);
CREATE INDEX idx_children_active ON children(active);

-- Modules table
CREATE TABLE modules (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    title TEXT NOT NULL,
    description TEXT,
    track TEXT NOT NULL,
    "order" INTEGER NOT NULL,
    xp INTEGER DEFAULT 100,
    difficulty difficulty_level DEFAULT 'beginner',
    prerequisites UUID[],
    published BOOLEAN DEFAULT false,
    published_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_modules_order_published ON modules("order", published);
CREATE INDEX idx_modules_track ON modules(track);
CREATE INDEX idx_modules_published ON modules(published);

-- Lessons table
CREATE TABLE lessons (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    module_id UUID NOT NULL REFERENCES modules(id) ON DELETE CASCADE,
    title TEXT NOT NULL,
    type lesson_type NOT NULL,
    content_url TEXT,
    content TEXT,
    duration INTEGER,
    "order" INTEGER NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_lessons_module_id ON lessons(module_id);
CREATE INDEX idx_lessons_order ON lessons(module_id, "order");

-- Activities table
CREATE TABLE activities (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    child_id UUID NOT NULL REFERENCES children(id) ON DELETE CASCADE,
    module_id UUID REFERENCES modules(id) ON DELETE SET NULL,
    lesson_id UUID REFERENCES lessons(id) ON DELETE SET NULL,
    type activity_type NOT NULL,
    payload JSONB,
    result JSONB,
    points INTEGER DEFAULT 0,
    completed_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_activities_child_id ON activities(child_id);
CREATE INDEX idx_activities_module_id ON activities(module_id);
CREATE INDEX idx_activities_completed_at ON activities(completed_at DESC);

-- Achievements table
CREATE TABLE achievements (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name TEXT NOT NULL,
    description TEXT NOT NULL,
    category achievement_category NOT NULL,
    criteria JSONB NOT NULL,
    icon_url TEXT,
    rarity rarity_level DEFAULT 'common',
    xp_bonus INTEGER DEFAULT 0,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_achievements_category ON achievements(category);
CREATE INDEX idx_achievements_rarity ON achievements(rarity);

-- Child achievements (many-to-many)
CREATE TABLE child_achievements (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    child_id UUID NOT NULL REFERENCES children(id) ON DELETE CASCADE,
    achievement_id UUID NOT NULL REFERENCES achievements(id) ON DELETE CASCADE,
    awarded_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(child_id, achievement_id)
);

CREATE INDEX idx_child_achievements_child_id ON child_achievements(child_id);
CREATE INDEX idx_child_achievements_achievement_id ON child_achievements(achievement_id);

-- Companies table (virtual business builder)
CREATE TABLE companies (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    child_id UUID NOT NULL REFERENCES children(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    product TEXT,
    logo_url TEXT,
    capital INTEGER DEFAULT 0,
    revenue INTEGER DEFAULT 0,
    expenses INTEGER DEFAULT 0,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_companies_child_id ON companies(child_id);

-- Subscriptions table
CREATE TABLE subscriptions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    parent_id UUID NOT NULL REFERENCES parents(id) ON DELETE CASCADE,
    plan plan_type NOT NULL,
    stripe_subscription_id TEXT UNIQUE NOT NULL,
    status subscription_status NOT NULL,
    current_period_start TIMESTAMPTZ NOT NULL,
    current_period_end TIMESTAMPTZ NOT NULL,
    cancel_at_period_end BOOLEAN DEFAULT false,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_subscriptions_parent_id ON subscriptions(parent_id);
CREATE INDEX idx_subscriptions_status ON subscriptions(status);
CREATE INDEX idx_subscriptions_stripe_id ON subscriptions(stripe_subscription_id);

-- =====================================================
-- TRIGGERS
-- =====================================================

-- Trigger to update 'updated_at' timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_modules_updated_at BEFORE UPDATE ON modules
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_companies_updated_at BEFORE UPDATE ON companies
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_subscriptions_updated_at BEFORE UPDATE ON subscriptions
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Trigger to automatically create a user profile when someone signs up
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
    INSERT INTO public.users (id, email, role, email_verified)
    VALUES (
        NEW.id,
        NEW.email,
        'parent',
        NEW.email_confirmed_at IS NOT NULL
    );
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Trigger to create user profile on signup
CREATE TRIGGER on_auth_user_created
    AFTER INSERT ON auth.users
    FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- =====================================================
-- SEED DATA (Optional - for testing)
-- =====================================================

-- NOTE: To create the admin user, you need to:
-- 1. Go to Authentication > Users in Supabase Dashboard
-- 2. Click "Add user" > "Create new user"
-- 3. Email: admin@lms.com
-- 4. Password: admin123
-- 5. Then run the following to update their role:
--
-- UPDATE users SET role = 'admin', email_verified = true WHERE email = 'admin@lms.com';

-- Sample learning tracks
INSERT INTO modules (title, description, track, "order", xp, difficulty, published) VALUES
('Introduction to Money', 'Learn the basics of money and currency', 'Money Basics', 1, 100, 'beginner', true),
('Saving vs Spending', 'Understanding the difference between saving and spending', 'Money Basics', 2, 150, 'beginner', true),
('What is a Business?', 'Introduction to entrepreneurship', 'Entrepreneurship 101', 1, 120, 'beginner', true);

-- Sample achievements
INSERT INTO achievements (name, description, category, criteria, rarity, xp_bonus) VALUES
('First Steps', 'Complete your first module', 'milestone', '{"modules_completed": 1}', 'common', 100),
('Perfect Score', 'Score 100% on any quiz', 'performance', '{"quiz_score": 100}', 'common', 50),
('Dedicated Learner', 'Complete 10 modules', 'milestone', '{"modules_completed": 10}', 'rare', 500),
('7-Day Streak', 'Learn for 7 consecutive days', 'engagement', '{"streak_days": 7}', 'common', 200);

