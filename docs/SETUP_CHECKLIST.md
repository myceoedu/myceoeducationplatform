# Setup Checklist - Admin Dashboard

Use this checklist to set up the LMS admin dashboard from scratch.

## ✅ Prerequisites

- [ ] Node.js 18+ installed
- [ ] npm or pnpm installed
- [ ] Git installed
- [ ] Modern web browser (Chrome, Firefox, Safari, Edge)
- [ ] Supabase account created (free tier works)
- [ ] Stripe account created (optional for now)

## 📦 Step 1: Project Setup

- [ ] Clone the repository
- [ ] Navigate to project directory: `cd membershipplatform`
- [ ] Navigate to frontend: `cd frontend`
- [ ] Install dependencies: `npm install`
- [ ] Verify installation successful (no errors)

## 🗄️ Step 2: Supabase Setup

### Create Project

- [ ] Login to [Supabase Dashboard](https://app.supabase.com)
- [ ] Click "New Project"
- [ ] Enter project name (e.g., "lms-platform")
- [ ] Set a strong database password (save it somewhere safe)
- [ ] Select a region close to your users
- [ ] Wait for project to finish setting up (~2 minutes)

### Run Database Migrations

- [ ] Open your Supabase project dashboard
- [ ] Click "SQL Editor" in the left sidebar
- [ ] Click "New Query"
- [ ] Open `docs/supabase/schema.sql` from your project
- [ ] Copy ALL contents
- [ ] Paste into Supabase SQL Editor
- [ ] Click "Run" button
- [ ] Verify execution successful (check for "Success" message)
- [ ] See green checkmarks or success indicators

### Set Up Security Policies

- [ ] Stay in SQL Editor
- [ ] Click "New Query" again
- [ ] Open `docs/supabase/rls_policies.sql`
- [ ] Copy ALL contents
- [ ] Paste into Supabase SQL Editor
- [ ] Click "Run" button
- [ ] Verify execution successful

### Verify Database Setup

- [ ] Click "Table Editor" in left sidebar
- [ ] Confirm you see these tables:
  - [ ] users
  - [ ] parents
  - [ ] children
  - [ ] modules
  - [ ] lessons
  - [ ] activities
  - [ ] achievements
  - [ ] child_achievements
  - [ ] companies
  - [ ] subscriptions

- [ ] Click on `users` table
- [ ] Verify you see 1 row (admin@lms.com)
- [ ] Click on `modules` table
- [ ] Verify you see 3 rows (sample modules)
- [ ] Click on `achievements` table
- [ ] Verify you see 4 rows (sample achievements)

### Get API Credentials

- [ ] Click on "Settings" (gear icon) in left sidebar
- [ ] Click "API" section
- [ ] Find "Project URL" - copy this value
- [ ] Find "Project API keys" section
- [ ] Copy the "anon" "public" key (NOT the service_role key)
- [ ] Save both values for next step

## 🔧 Step 3: Environment Configuration

### Create Environment File

- [ ] Navigate to `frontend/` directory in terminal
- [ ] Create new file named `.env`
- [ ] Open `.env` in your text editor

### Add Configuration

Add these lines to your `.env` file:

```env
VITE_SUPABASE_URL=your_project_url_here
VITE_SUPABASE_ANON_KEY=your_anon_key_here
VITE_STRIPE_PUBLISHABLE_KEY=pk_test_placeholder
```

- [ ] Replace `your_project_url_here` with your Project URL
- [ ] Replace `your_anon_key_here` with your anon public key
- [ ] Save the `.env` file
- [ ] Verify file is in `frontend/` directory (not in `frontend/src/`)

### Security Check

- [ ] Confirm `.env` file is listed in `.gitignore`
- [ ] NEVER commit `.env` to version control
- [ ] NEVER share your anon key publicly

## 🚀 Step 4: Start Development Server

- [ ] Open terminal in `frontend/` directory
- [ ] Run: `npm run dev`
- [ ] Wait for Vite to start
- [ ] Look for message like: "Local: http://localhost:5173/"
- [ ] Verify no errors in terminal

## 🔐 Step 5: Test Admin Login

### Access the Application

- [ ] Open browser
- [ ] Navigate to http://localhost:5173
- [ ] You should see the admin login page

### Login

- [ ] Enter email: `admin@lms.com`
- [ ] Enter password: `admin123`
- [ ] Click "Sign In" button
- [ ] Should redirect to `/admin/dashboard`
- [ ] Verify you see the dashboard with metrics

## ✨ Step 6: Verify Features

### Dashboard

- [ ] See "Monthly Revenue" card (should show $0)
- [ ] See "Total Parents" card (should show 0)
- [ ] See "Published Modules" card (should show 3)
- [ ] See "Active Learners" card (should show 0)
- [ ] See revenue metrics section
- [ ] See user engagement section
- [ ] See popular modules list (3 modules)

### Navigation

- [ ] Click "Modules" in sidebar
- [ ] Should see 3 sample modules
- [ ] Click "Users" in sidebar
- [ ] Should see empty user list (or "No users found")
- [ ] Click "Analytics" in sidebar
- [ ] Should see analytics dashboard
- [ ] Click "Billing" in sidebar
- [ ] Should see billing page
- [ ] Click "Dashboard" to return home

### Module Management

- [ ] Go to "Modules" page
- [ ] Click "+ Create Module" button
- [ ] Fill in the form:
  - Title: "Test Module"
  - Description: "This is a test"
  - Track: "Test Track"
  - Order: 1
  - XP Reward: 100
  - Difficulty: Beginner
- [ ] Click "Create Module"
- [ ] Should see success toast
- [ ] Module appears in list

### Search & Filter

- [ ] On Modules page, type in search box
- [ ] Verify search filters modules
- [ ] Try filter by track dropdown
- [ ] Try filter by status dropdown
- [ ] Verify filters work correctly

### Mobile Responsiveness

- [ ] Resize browser window to < 640px wide
- [ ] Sidebar should hide
- [ ] Hamburger menu icon should appear
- [ ] Click hamburger menu
- [ ] Sidebar should slide in
- [ ] Click X to close
- [ ] Sidebar should slide out

### Logout

- [ ] Click on user profile at bottom of sidebar
- [ ] Click "Logout" button
- [ ] Should redirect to login page
- [ ] Try accessing /admin/dashboard
- [ ] Should redirect back to login

## 🔍 Step 7: Troubleshooting

### Can't Connect to Supabase

- [ ] Check `VITE_SUPABASE_URL` is correct
- [ ] Check `VITE_SUPABASE_ANON_KEY` is correct
- [ ] Check `.env` file is in `frontend/` directory
- [ ] Restart development server after changing `.env`
- [ ] Check Supabase project is running (not paused)

### Login Fails

- [ ] Verify admin user exists in users table
- [ ] Check password is exactly `admin123`
- [ ] Check browser console for errors (F12)
- [ ] Verify RLS policies are installed
- [ ] Check network tab for API errors

### Modules Don't Show

- [ ] Verify schema.sql ran successfully
- [ ] Check modules table in Supabase
- [ ] Should have 3 sample modules
- [ ] Check browser console for errors
- [ ] Verify RLS policies allow admin access

### Build Errors

- [ ] Delete `node_modules` folder
- [ ] Delete `package-lock.json`
- [ ] Run `npm install` again
- [ ] Clear browser cache
- [ ] Try different browser

## 📱 Step 8: Browser Testing

Test in multiple browsers:

- [ ] Chrome/Chromium
- [ ] Firefox
- [ ] Safari (Mac only)
- [ ] Edge

Verify:
- [ ] Login works
- [ ] Dashboard loads
- [ ] Navigation works
- [ ] Forms work
- [ ] No console errors

## 🎯 Step 9: Optional Stripe Setup

(Can be done later)

- [ ] Create Stripe account
- [ ] Get test publishable key
- [ ] Update `VITE_STRIPE_PUBLISHABLE_KEY` in `.env`
- [ ] Create products in Stripe
- [ ] Configure webhook endpoint
- [ ] Test payment flow

## ✅ Final Verification

- [ ] Admin login works
- [ ] Dashboard displays correctly
- [ ] Can create new module
- [ ] Can edit existing module
- [ ] Can delete module
- [ ] Can publish/unpublish module
- [ ] Users page loads
- [ ] Analytics page loads
- [ ] Billing page loads
- [ ] Logout works
- [ ] Protected routes redirect to login
- [ ] Responsive on mobile
- [ ] No errors in browser console
- [ ] No errors in terminal

## 🎉 Success!

If all checkboxes are checked, your admin dashboard is fully operational!

### Next Steps

1. **Create Content**
   - Create your first real module
   - Plan your module tracks
   - Organize learning paths

2. **Add Users**
   - Create test parent accounts
   - Test child account creation
   - Verify access codes work

3. **Customize**
   - Update branding/colors
   - Add your logo
   - Customize email templates

4. **Deploy**
   - Choose hosting platform
   - Set up production database
   - Configure environment variables
   - Deploy frontend

### Resources

- Full documentation in `docs/` folder
- Product specification: `docs/context.md`
- Usage guide: `docs/ADMIN_DASHBOARD_GUIDE.md`
- Implementation summary: `docs/IMPLEMENTATION_SUMMARY.md`

---

**Need Help?**

1. Check the documentation files
2. Review inline code comments
3. Check browser console for errors
4. Verify Supabase connection
5. Restart development server

**Happy building! 🚀**

