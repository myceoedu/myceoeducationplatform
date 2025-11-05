# Quick Fix for Login Error

## Problem
You're getting "Invalid login credentials" because the database schema uses a custom users table, but the code uses Supabase Auth.

## Solution

### Step 1: Set up environment variables

1. Get your Supabase credentials from the [Supabase Dashboard](https://supabase.com/dashboard)
2. Go to your project → Settings → API
3. Create a file `frontend/.env` with:

```env
VITE_SUPABASE_URL=https://fzwtbdcqtigllpsgvqas.supabase.co
VITE_SUPABASE_ANON_KEY=your_actual_anon_key_here
VITE_STRIPE_PUBLISHABLE_KEY=pk_test_placeholder
```

Replace `your_actual_anon_key_here` with your actual anon key from the Supabase dashboard.

### Step 2: Fix the database schema

The current schema creates users in a custom table, but Supabase Auth needs users in `auth.users`.

#### Option A: Use the fixed schema (Recommended)

1. Go to your Supabase Dashboard
2. Navigate to SQL Editor
3. Run the new schema from `docs/supabase/schema_fixed.sql`
4. Then create the admin user manually:
   - Go to Authentication → Users
   - Click "Add user" → "Create new user"
   - Email: `admin@lms.com`
   - Password: `admin123`
   - Check "Auto Confirm User"
5. After creating, update their role by running this in SQL Editor:
   ```sql
   UPDATE users SET role = 'admin', email_verified = true WHERE email = 'admin@lms.com';
   ```

#### Option B: Create admin user manually (Quick fix)

If you already ran the old schema, just create the admin user in Supabase Auth:

1. Go to Authentication → Users in Supabase Dashboard
2. Click "Add user" → "Create new user"  
3. Email: `admin@lms.com`
4. Password: `admin123`
5. Check "Auto Confirm User"
6. After user is created, get the user ID and insert into your custom users table:
   ```sql
   -- Replace <user-id> with the actual ID from auth.users
   INSERT INTO users (id, email, role, email_verified)
   VALUES (
       '<user-id>'::uuid,
       'admin@lms.com',
       'admin',
       true
   )
   ON CONFLICT (id) DO UPDATE
   SET role = 'admin', email_verified = true;
   ```

### Step 3: Restart the dev server

```bash
cd frontend
npm run dev
```

### Step 4: Test login

1. Go to http://localhost:5173/admin/login
2. Login with:
   - Email: `admin@lms.com`
   - Password: `admin123`

## Why this happened

The codebase uses two different authentication approaches:

- **Frontend code**: Uses `supabase.auth.signInWithPassword()` (Supabase Auth)
- **Database schema**: Created a custom `users` table with bcrypt hashes

These don't talk to each other! The fixed schema integrates properly with Supabase Auth.

## What the fix does

1. Links the `users` table to `auth.users` using a foreign key
2. Removes password hashing from the custom table (Supabase Auth handles it)
3. Adds a trigger to automatically create user profiles when someone signs up
4. Creates the admin user in Supabase Auth instead of just the database

## Still having issues?

1. Check browser console for specific error messages
2. Verify `.env` file is in the `frontend/` directory
3. Confirm Supabase credentials are correct
4. Check that the admin user exists in Authentication → Users
5. Restart your dev server after changing `.env`

