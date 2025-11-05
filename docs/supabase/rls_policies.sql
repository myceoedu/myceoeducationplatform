-- Row Level Security Policies
-- Run this AFTER schema.sql

-- =====================================================
-- ENABLE RLS ON ALL TABLES
-- =====================================================

ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE parents ENABLE ROW LEVEL SECURITY;
ALTER TABLE children ENABLE ROW LEVEL SECURITY;
ALTER TABLE modules ENABLE ROW LEVEL SECURITY;
ALTER TABLE lessons ENABLE ROW LEVEL SECURITY;
ALTER TABLE activities ENABLE ROW LEVEL SECURITY;
ALTER TABLE achievements ENABLE ROW LEVEL SECURITY;
ALTER TABLE child_achievements ENABLE ROW LEVEL SECURITY;
ALTER TABLE companies ENABLE ROW LEVEL SECURITY;
ALTER TABLE subscriptions ENABLE ROW LEVEL SECURITY;

-- =====================================================
-- HELPER FUNCTIONS
-- =====================================================

-- Function to check if user is admin
CREATE OR REPLACE FUNCTION is_admin()
RETURNS BOOLEAN AS $$
BEGIN
    RETURN EXISTS (
        SELECT 1 FROM users
        WHERE id = auth.uid()
        AND role = 'admin'
    );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to get parent_id for current user
CREATE OR REPLACE FUNCTION get_parent_id()
RETURNS UUID AS $$
BEGIN
    RETURN (
        SELECT id FROM parents
        WHERE user_id = auth.uid()
    );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- =====================================================
-- USERS TABLE POLICIES
-- =====================================================

-- Admins can view all users
CREATE POLICY "Admins can view all users"
    ON users FOR SELECT
    USING (is_admin());

-- Users can view their own data
CREATE POLICY "Users can view own data"
    ON users FOR SELECT
    USING (auth.uid() = id);

-- Admins can update any user
CREATE POLICY "Admins can update users"
    ON users FOR UPDATE
    USING (is_admin());

-- Users can update their own data
CREATE POLICY "Users can update own data"
    ON users FOR UPDATE
    USING (auth.uid() = id);

-- =====================================================
-- PARENTS TABLE POLICIES
-- =====================================================

-- Admins can view all parents
CREATE POLICY "Admins can view all parents"
    ON parents FOR SELECT
    USING (is_admin());

-- Parents can view their own data
CREATE POLICY "Parents can view own data"
    ON parents FOR SELECT
    USING (auth.uid() = user_id);

-- Admins can update any parent
CREATE POLICY "Admins can update parents"
    ON parents FOR UPDATE
    USING (is_admin());

-- Parents can update their own data
CREATE POLICY "Parents can update own data"
    ON parents FOR UPDATE
    USING (auth.uid() = user_id);

-- Allow insert for new parent accounts
CREATE POLICY "Allow parent account creation"
    ON parents FOR INSERT
    WITH CHECK (auth.uid() = user_id);

-- =====================================================
-- CHILDREN TABLE POLICIES
-- =====================================================

-- Admins can view all children
CREATE POLICY "Admins can view all children"
    ON children FOR SELECT
    USING (is_admin());

-- Parents can view their own children
CREATE POLICY "Parents can view own children"
    ON children FOR SELECT
    USING (parent_id = get_parent_id());

-- Admins can manage all children
CREATE POLICY "Admins can insert children"
    ON children FOR INSERT
    WITH CHECK (is_admin());

CREATE POLICY "Admins can update children"
    ON children FOR UPDATE
    USING (is_admin());

CREATE POLICY "Admins can delete children"
    ON children FOR DELETE
    USING (is_admin());

-- Parents can manage their own children
CREATE POLICY "Parents can insert own children"
    ON children FOR INSERT
    WITH CHECK (parent_id = get_parent_id());

CREATE POLICY "Parents can update own children"
    ON children FOR UPDATE
    USING (parent_id = get_parent_id());

CREATE POLICY "Parents can delete own children"
    ON children FOR DELETE
    USING (parent_id = get_parent_id());

-- =====================================================
-- MODULES TABLE POLICIES
-- =====================================================

-- Everyone can view published modules
CREATE POLICY "Anyone can view published modules"
    ON modules FOR SELECT
    USING (published = true);

-- Admins can view all modules (including unpublished)
CREATE POLICY "Admins can view all modules"
    ON modules FOR SELECT
    USING (is_admin());

-- Only admins can manage modules
CREATE POLICY "Admins can insert modules"
    ON modules FOR INSERT
    WITH CHECK (is_admin());

CREATE POLICY "Admins can update modules"
    ON modules FOR UPDATE
    USING (is_admin());

CREATE POLICY "Admins can delete modules"
    ON modules FOR DELETE
    USING (is_admin());

-- =====================================================
-- LESSONS TABLE POLICIES
-- =====================================================

-- Everyone can view lessons of published modules
CREATE POLICY "Anyone can view published lessons"
    ON lessons FOR SELECT
    USING (
        EXISTS (
            SELECT 1 FROM modules
            WHERE modules.id = lessons.module_id
            AND modules.published = true
        )
    );

-- Admins can view all lessons
CREATE POLICY "Admins can view all lessons"
    ON lessons FOR SELECT
    USING (is_admin());

-- Only admins can manage lessons
CREATE POLICY "Admins can insert lessons"
    ON lessons FOR INSERT
    WITH CHECK (is_admin());

CREATE POLICY "Admins can update lessons"
    ON lessons FOR UPDATE
    USING (is_admin());

CREATE POLICY "Admins can delete lessons"
    ON lessons FOR DELETE
    USING (is_admin());

-- =====================================================
-- ACTIVITIES TABLE POLICIES
-- =====================================================

-- Admins can view all activities
CREATE POLICY "Admins can view all activities"
    ON activities FOR SELECT
    USING (is_admin());

-- Parents can view their children's activities
CREATE POLICY "Parents can view children activities"
    ON activities FOR SELECT
    USING (
        EXISTS (
            SELECT 1 FROM children
            WHERE children.id = activities.child_id
            AND children.parent_id = get_parent_id()
        )
    );

-- Children can view their own activities (via child_id match)
-- Note: This assumes child authentication stores child_id in a custom claim
CREATE POLICY "Children can view own activities"
    ON activities FOR SELECT
    USING (
        child_id IN (
            SELECT id FROM children
            WHERE parent_id = get_parent_id()
        )
    );

-- Children can insert their own activities
CREATE POLICY "Children can insert own activities"
    ON activities FOR INSERT
    WITH CHECK (
        child_id IN (
            SELECT id FROM children
            WHERE parent_id = get_parent_id()
        )
    );

-- Admins can manage all activities
CREATE POLICY "Admins can update activities"
    ON activities FOR UPDATE
    USING (is_admin());

CREATE POLICY "Admins can delete activities"
    ON activities FOR DELETE
    USING (is_admin());

-- =====================================================
-- ACHIEVEMENTS TABLE POLICIES
-- =====================================================

-- Everyone can view achievements
CREATE POLICY "Anyone can view achievements"
    ON achievements FOR SELECT
    USING (true);

-- Only admins can manage achievements
CREATE POLICY "Admins can insert achievements"
    ON achievements FOR INSERT
    WITH CHECK (is_admin());

CREATE POLICY "Admins can update achievements"
    ON achievements FOR UPDATE
    USING (is_admin());

CREATE POLICY "Admins can delete achievements"
    ON achievements FOR DELETE
    USING (is_admin());

-- =====================================================
-- CHILD_ACHIEVEMENTS TABLE POLICIES
-- =====================================================

-- Admins can view all child achievements
CREATE POLICY "Admins can view all child achievements"
    ON child_achievements FOR SELECT
    USING (is_admin());

-- Parents can view their children's achievements
CREATE POLICY "Parents can view children achievements"
    ON child_achievements FOR SELECT
    USING (
        EXISTS (
            SELECT 1 FROM children
            WHERE children.id = child_achievements.child_id
            AND children.parent_id = get_parent_id()
        )
    );

-- Children can view their own achievements
CREATE POLICY "Children can view own achievements"
    ON child_achievements FOR SELECT
    USING (
        child_id IN (
            SELECT id FROM children
            WHERE parent_id = get_parent_id()
        )
    );

-- System can insert child achievements
CREATE POLICY "System can insert child achievements"
    ON child_achievements FOR INSERT
    WITH CHECK (true);

-- Admins can delete achievements
CREATE POLICY "Admins can delete child achievements"
    ON child_achievements FOR DELETE
    USING (is_admin());

-- =====================================================
-- COMPANIES TABLE POLICIES
-- =====================================================

-- Admins can view all companies
CREATE POLICY "Admins can view all companies"
    ON companies FOR SELECT
    USING (is_admin());

-- Parents can view their children's companies
CREATE POLICY "Parents can view children companies"
    ON companies FOR SELECT
    USING (
        EXISTS (
            SELECT 1 FROM children
            WHERE children.id = companies.child_id
            AND children.parent_id = get_parent_id()
        )
    );

-- Children can view and manage their own companies
CREATE POLICY "Children can view own company"
    ON companies FOR SELECT
    USING (
        child_id IN (
            SELECT id FROM children
            WHERE parent_id = get_parent_id()
        )
    );

CREATE POLICY "Children can insert own company"
    ON companies FOR INSERT
    WITH CHECK (
        child_id IN (
            SELECT id FROM children
            WHERE parent_id = get_parent_id()
        )
    );

CREATE POLICY "Children can update own company"
    ON companies FOR UPDATE
    USING (
        child_id IN (
            SELECT id FROM children
            WHERE parent_id = get_parent_id()
        )
    );

-- Admins can manage all companies
CREATE POLICY "Admins can update companies"
    ON companies FOR UPDATE
    USING (is_admin());

CREATE POLICY "Admins can delete companies"
    ON companies FOR DELETE
    USING (is_admin());

-- =====================================================
-- SUBSCRIPTIONS TABLE POLICIES
-- =====================================================

-- Admins can view all subscriptions
CREATE POLICY "Admins can view all subscriptions"
    ON subscriptions FOR SELECT
    USING (is_admin());

-- Parents can view their own subscriptions
CREATE POLICY "Parents can view own subscriptions"
    ON subscriptions FOR SELECT
    USING (parent_id = get_parent_id());

-- Admins can manage all subscriptions
CREATE POLICY "Admins can insert subscriptions"
    ON subscriptions FOR INSERT
    WITH CHECK (is_admin());

CREATE POLICY "Admins can update subscriptions"
    ON subscriptions FOR UPDATE
    USING (is_admin());

CREATE POLICY "Admins can delete subscriptions"
    ON subscriptions FOR DELETE
    USING (is_admin());

-- System can insert/update subscriptions (for Stripe webhooks)
CREATE POLICY "System can insert subscriptions"
    ON subscriptions FOR INSERT
    WITH CHECK (parent_id = get_parent_id());

CREATE POLICY "System can update subscriptions"
    ON subscriptions FOR UPDATE
    USING (parent_id = get_parent_id());

