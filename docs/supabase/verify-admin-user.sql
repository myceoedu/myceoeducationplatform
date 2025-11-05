-- =====================================================
-- ADMIN USER VERIFICATION SCRIPT
-- =====================================================
-- Run this in Supabase SQL Editor to check admin user setup
-- Copy each section and run separately to diagnose issues

-- =====================================================
-- 1. CHECK IF USER EXISTS IN AUTH.USERS
-- =====================================================
SELECT 
    id,
    email,
    email_confirmed_at,
    created_at,
    last_sign_in_at,
    CASE 
        WHEN email_confirmed_at IS NULL THEN '❌ NOT CONFIRMED'
        ELSE '✅ CONFIRMED'
    END as status
FROM auth.users 
WHERE email = 'admin@lms.com';

-- Expected: 1 row with confirmed email
-- If EMPTY: User doesn't exist → Create in Dashboard → Authentication → Users
-- If email_confirmed_at is NULL: Email not confirmed → Check "Auto Confirm User" when creating


-- =====================================================
-- 2. CHECK IF USER EXISTS IN PUBLIC.USERS TABLE
-- =====================================================
SELECT 
    id,
    email,
    role,
    email_verified,
    created_at,
    last_login,
    CASE 
        WHEN role = 'admin' THEN '✅ IS ADMIN'
        ELSE '❌ NOT ADMIN (role: ' || role || ')'
    END as admin_status
FROM users 
WHERE email = 'admin@lms.com';

-- Expected: 1 row with role = 'admin' and email_verified = true
-- If EMPTY: User not in public.users table → Trigger didn't fire
-- If role != 'admin': Run the UPDATE command below


-- =====================================================
-- 3. UPDATE USER TO ADMIN (IF NEEDED)
-- =====================================================
UPDATE users 
SET 
    role = 'admin', 
    email_verified = true 
WHERE email = 'admin@lms.com';

-- Should return: UPDATE 1
-- If returns: UPDATE 0 → User doesn't exist in public.users


-- =====================================================
-- 4. CHECK IF TRIGGER EXISTS
-- =====================================================
SELECT 
    tgname as trigger_name,
    tgrelid::regclass as table_name,
    tgenabled as enabled,
    CASE tgenabled
        WHEN 'O' THEN '✅ Enabled'
        WHEN 'D' THEN '❌ Disabled'
        ELSE 'Unknown'
    END as status
FROM pg_trigger 
WHERE tgname = 'on_auth_user_created';

-- Expected: 1 row showing trigger is enabled
-- If EMPTY: Trigger not created → Run schema_fixed.sql


-- =====================================================
-- 5. VERIFY COMPLETE SETUP
-- =====================================================
-- This combines checks from auth.users and public.users
SELECT 
    au.id,
    au.email,
    au.email_confirmed_at,
    u.role,
    u.email_verified,
    CASE 
        WHEN au.email_confirmed_at IS NOT NULL 
         AND u.role = 'admin' 
         AND u.email_verified = true 
        THEN '✅ READY TO LOGIN'
        ELSE '❌ SETUP INCOMPLETE'
    END as login_status
FROM auth.users au
LEFT JOIN users u ON au.id = u.id
WHERE au.email = 'admin@lms.com';

-- Expected: Shows "✅ READY TO LOGIN"
-- If shows incomplete: Check which field is NULL or wrong


-- =====================================================
-- 6. CONFIRM EMAIL IF NOT CONFIRMED
-- =====================================================
-- Run this ONLY if email_confirmed_at is NULL
UPDATE auth.users 
SET email_confirmed_at = NOW() 
WHERE email = 'admin@lms.com' 
  AND email_confirmed_at IS NULL;

-- Should return: UPDATE 1 (if email wasn't confirmed)
-- Should return: UPDATE 0 (if email was already confirmed)


-- =====================================================
-- 7. MANUALLY INSERT USER TO PUBLIC.USERS (IF TRIGGER FAILED)
-- =====================================================
-- ONLY run this if the user exists in auth.users but NOT in public.users
-- First get the user ID:
SELECT id FROM auth.users WHERE email = 'admin@lms.com';

-- Then insert (replace YOUR-UUID with the ID from above):
INSERT INTO users (id, email, role, email_verified, created_at)
VALUES (
    'YOUR-UUID'::uuid,  -- Replace with actual UUID from query above
    'admin@lms.com',
    'admin',
    true,
    NOW()
)
ON CONFLICT (id) DO UPDATE
SET role = 'admin', email_verified = true;


-- =====================================================
-- 8. FINAL VERIFICATION - ALL CHECKS
-- =====================================================
DO $$
DECLARE
    auth_user_exists boolean;
    email_confirmed boolean;
    public_user_exists boolean;
    is_admin boolean;
    trigger_exists boolean;
BEGIN
    -- Check auth.users
    SELECT EXISTS(
        SELECT 1 FROM auth.users 
        WHERE email = 'admin@lms.com'
    ) INTO auth_user_exists;
    
    SELECT EXISTS(
        SELECT 1 FROM auth.users 
        WHERE email = 'admin@lms.com' 
        AND email_confirmed_at IS NOT NULL
    ) INTO email_confirmed;
    
    -- Check public.users
    SELECT EXISTS(
        SELECT 1 FROM users 
        WHERE email = 'admin@lms.com'
    ) INTO public_user_exists;
    
    SELECT EXISTS(
        SELECT 1 FROM users 
        WHERE email = 'admin@lms.com' 
        AND role = 'admin'
    ) INTO is_admin;
    
    -- Check trigger
    SELECT EXISTS(
        SELECT 1 FROM pg_trigger 
        WHERE tgname = 'on_auth_user_created'
    ) INTO trigger_exists;
    
    -- Output results
    RAISE NOTICE '';
    RAISE NOTICE '========================================';
    RAISE NOTICE 'ADMIN USER SETUP VERIFICATION';
    RAISE NOTICE '========================================';
    RAISE NOTICE '';
    
    IF auth_user_exists THEN
        RAISE NOTICE '✅ User exists in auth.users';
    ELSE
        RAISE NOTICE '❌ User NOT found in auth.users';
        RAISE NOTICE '   → Create user in Dashboard → Authentication → Users';
    END IF;
    
    IF email_confirmed THEN
        RAISE NOTICE '✅ Email is confirmed';
    ELSE
        RAISE NOTICE '❌ Email is NOT confirmed';
        RAISE NOTICE '   → Check "Auto Confirm User" when creating user';
    END IF;
    
    IF public_user_exists THEN
        RAISE NOTICE '✅ User exists in public.users table';
    ELSE
        RAISE NOTICE '❌ User NOT found in public.users table';
        RAISE NOTICE '   → Trigger may have failed, manually insert user';
    END IF;
    
    IF is_admin THEN
        RAISE NOTICE '✅ User has admin role';
    ELSE
        RAISE NOTICE '❌ User is NOT admin';
        RAISE NOTICE '   → Run: UPDATE users SET role = ''admin'' WHERE email = ''admin@lms.com''';
    END IF;
    
    IF trigger_exists THEN
        RAISE NOTICE '✅ Auto-user-creation trigger exists';
    ELSE
        RAISE NOTICE '❌ Trigger does NOT exist';
        RAISE NOTICE '   → Run schema_fixed.sql';
    END IF;
    
    RAISE NOTICE '';
    
    IF auth_user_exists AND email_confirmed AND public_user_exists AND is_admin AND trigger_exists THEN
        RAISE NOTICE '🎉 ALL CHECKS PASSED! You can now login.';
    ELSE
        RAISE NOTICE '⚠️  Some checks failed. Fix the issues above.';
    END IF;
    
    RAISE NOTICE '';
    RAISE NOTICE '========================================';
END $$;

