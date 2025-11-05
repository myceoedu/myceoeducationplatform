-- LMS Membership Platform - Database Schema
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

-- Users table (authentication)
CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    email TEXT UNIQUE NOT NULL,
    password_hash TEXT NOT NULL,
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
CREATE INDEX idx_lessons_order ON lessons("order");

-- Activities table (tracks child progress)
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

CREATE INDEX idx_activities_child_id_completed_at ON activities(child_id, completed_at);
CREATE INDEX idx_activities_module_id ON activities(module_id);

-- Achievements table
CREATE TABLE achievements (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name TEXT UNIQUE NOT NULL,
    description TEXT NOT NULL,
    category achievement_category NOT NULL,
    criteria JSONB NOT NULL,
    icon_url TEXT,
    rarity rarity_level DEFAULT 'common',
    xp_bonus INTEGER DEFAULT 0,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_achievements_category ON achievements(category);

-- Child Achievements (junction table)
CREATE TABLE child_achievements (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    child_id UUID NOT NULL REFERENCES children(id) ON DELETE CASCADE,
    achievement_id UUID NOT NULL REFERENCES achievements(id) ON DELETE CASCADE,
    awarded_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(child_id, achievement_id)
);

CREATE INDEX idx_child_achievements_child_id ON child_achievements(child_id);

-- Companies table (virtual company builder)
CREATE TABLE companies (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    child_id UUID UNIQUE NOT NULL REFERENCES children(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    product TEXT,
    logo_url TEXT,
    capital DECIMAL(10, 2) DEFAULT 1000.00,
    revenue DECIMAL(10, 2) DEFAULT 0.00,
    expenses DECIMAL(10, 2) DEFAULT 0.00,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_companies_child_id ON companies(child_id);

-- Subscriptions table (Stripe integration)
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
CREATE INDEX idx_subscriptions_stripe_id ON subscriptions(stripe_subscription_id);
CREATE INDEX idx_subscriptions_status ON subscriptions(status);

-- =====================================================
-- FUNCTIONS & TRIGGERS
-- =====================================================

-- Function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Triggers for updated_at
CREATE TRIGGER update_modules_updated_at BEFORE UPDATE ON modules
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_companies_updated_at BEFORE UPDATE ON companies
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_subscriptions_updated_at BEFORE UPDATE ON subscriptions
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- =====================================================
-- SEED DATA (Optional - for testing)
-- =====================================================

-- Create a default admin user
-- Password: 'admin123' (hashed with bcrypt)
INSERT INTO users (email, password_hash, role, email_verified)
VALUES (
    'admin@lms.com',
    '$2a$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewY5GyYzpW7VGy3u',
    'admin',
    true
);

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

