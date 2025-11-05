# Database Setup Guide

This guide will walk you through setting up the Supabase database for the LMS Membership Platform.

## Prerequisites

- Supabase account (sign up at https://supabase.com)
- Project created in Supabase

## Step 1: Run the Schema Migration

1. Log in to your Supabase dashboard
2. Navigate to your project
3. Click on "SQL Editor" in the left sidebar
4. Click "New Query"
5. Copy the contents of `docs/supabase/schema.sql`
6. Paste into the SQL Editor
7. Click "Run" to execute the migration

This will create all the necessary tables, enums, indexes, triggers, and seed data.

## Step 2: Configure Row Level Security (RLS)

1. Stay in the SQL Editor
2. Click "New Query"
3. Copy the contents of `docs/supabase/rls_policies.sql`
4. Paste into the SQL Editor
5. Click "Run" to execute the RLS policies

This enables security policies that ensure:
- Admins can access all data
- Parents can only access their own data and children
- Children can only access their own data
- Proper authentication is enforced

## Step 3: Verify the Setup

### Check Tables

1. Go to "Table Editor" in the left sidebar
2. You should see these tables:
   - users
   - parents
   - children
   - modules
   - lessons
   - activities
   - achievements
   - child_achievements
   - companies
   - subscriptions

### Test Data

The schema includes seed data:
- **Admin User**
  - Email: `admin@lms.com`
  - Password: `admin123`
  - Role: `admin`

- **Sample Modules**
  - Introduction to Money
  - Saving vs Spending
  - What is a Business?

- **Sample Achievements**
  - First Steps
  - Perfect Score
  - Dedicated Learner
  - 7-Day Streak

## Step 4: Get Your Supabase Credentials

1. Go to "Project Settings" (gear icon in sidebar)
2. Click on "API" section
3. Copy the following values:
   - **Project URL** → Use for `VITE_SUPABASE_URL`
   - **anon public key** → Use for `VITE_SUPABASE_ANON_KEY`

## Step 5: Configure Frontend Environment

1. Navigate to the `frontend/` directory
2. Create a `.env` file (copy from `docs/ENVIRONMENT_SETUP.md`)
3. Add your Supabase credentials:

```env
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key-here
VITE_STRIPE_PUBLISHABLE_KEY=pk_test_your-stripe-key
```

## Step 6: Test the Connection

1. Start the frontend development server:
   ```bash
   cd frontend
   npm run dev
   ```

2. Navigate to http://localhost:5173

3. Go to `/admin/login`

4. Log in with the admin credentials:
   - Email: `admin@lms.com`
   - Password: `admin123`

5. You should be redirected to the admin dashboard

## Troubleshooting

### Cannot connect to Supabase
- Verify your `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` are correct
- Check that the values are properly set in `.env`
- Restart the development server after changing `.env`

### Login fails
- Ensure the schema migration ran successfully
- Check the browser console for error messages
- Verify RLS policies are enabled

### Tables not showing
- Make sure you ran `schema.sql` completely
- Check for SQL errors in the Supabase SQL Editor
- Verify you're looking at the correct project

### RLS errors
- Ensure `rls_policies.sql` was executed
- Check that RLS is enabled on all tables (should be done automatically)
- Verify helper functions (`is_admin()`, `get_parent_id()`) were created

## Database Schema Overview

### Core Tables

**users** - Authentication and user accounts
- Stores email, password hash, role (parent/admin)
- Links to Supabase Auth

**parents** - Parent account details
- Subscription information
- Billing status
- Trial period tracking

**children** - Child accounts
- Unique access codes
- Learning progress (total_xp)
- Profile information

**modules** - Learning content
- Organized by track
- Sequential ordering
- Publication status

**lessons** - Module content
- Video, text, quiz, or activity type
- Duration estimates
- Sequential ordering within modules

**activities** - Child progress tracking
- Module starts/completions
- Lesson completions
- Quiz attempts and scores

**achievements** - Badges and rewards
- Gamification criteria
- XP bonuses
- Categorized by type

**companies** - Virtual company builder
- Financial simulation
- Product/service management
- Revenue/expense tracking

**subscriptions** - Stripe integration
- Subscription status
- Billing periods
- Plan information

## Next Steps

After setting up the database:

1. ✅ Test admin login
2. ✅ Create your first module
3. ✅ Set up Stripe integration (see `docs/STRIPE_SETUP.md`)
4. ✅ Create parent accounts for testing
5. ✅ Test the full user flow

## Support

If you encounter issues:
1. Check the Supabase logs (Dashboard > Logs)
2. Review the SQL execution history
3. Verify all migrations completed successfully
4. Check the browser console for client-side errors

