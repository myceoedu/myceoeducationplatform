# LMS Membership Platform - Admin Dashboard

A complete learning management system (LMS) subscription platform designed for parents to manage their children's entrepreneurship and money education.

## 🎯 Project Status

**Platform: ✅ COMPLETE & OPERATIONAL**

### ✅ What's Built:
- **Admin Dashboard** - Fully functional (modules, users, analytics)
- **Parent Dashboard** - Complete with child management & progress tracking
- **Lesson Editor** - Rich text, video, quiz support
- **💳 Stripe Payments** - **NEW!** Full payment integration ready to deploy

### 🚀 **Stripe Payment Integration Ready!**

Complete payment processing with Stripe is now integrated:
- ✅ 14-day free trial signup flow
- ✅ Multiple subscription plans (Basic, Standard, Premium)
- ✅ Automated billing via Stripe
- ✅ Customer portal for subscription management
- ✅ Webhook automation for database updates

**👉 To activate payments: Read [`START_HERE.md`](START_HERE.md) (~1 hour setup)**

## 🚀 Quick Start

### 1. Prerequisites

- Node.js 18+ installed
- Supabase account ([sign up free](https://supabase.com))
- Git installed

### 2. Environment Setup

**⚠️ IMPORTANT:** Parent login requires environment configuration!

**Quick Setup (5 minutes):** Follow [QUICK_START_LOGIN_FIX.md](./QUICK_START_LOGIN_FIX.md)

**Required:** Create `frontend/.env.local` with your Supabase credentials:

```bash
VITE_SUPABASE_URL=your-supabase-url
VITE_SUPABASE_ANON_KEY=your-anon-key
```

**📖 Detailed Setup Guide:** See [frontend/ENV_SETUP.md](./frontend/ENV_SETUP.md)

**Optional:** Add Stripe price IDs to enable payments (can skip for testing):

```bash
VITE_STRIPE_PRICE_BASIC=price_xxxxx
VITE_STRIPE_PRICE_STANDARD=price_xxxxx
VITE_STRIPE_PRICE_PREMIUM=price_xxxxx
```

📖 **Detailed guide:** See [`ENVIRONMENT_SETUP.md`](ENVIRONMENT_SETUP.md)

### 3. Clone & Install

```bash
# Clone the repository
git clone <your-repo-url>
cd membershipplatform

# Install frontend dependencies
cd frontend
npm install
```

### 3. Set Up Database

Follow the detailed guide in [`docs/DATABASE_SETUP.md`](docs/DATABASE_SETUP.md):

1. Create a Supabase project
2. Run `docs/supabase/schema.sql` in Supabase SQL Editor
3. Run `docs/supabase/rls_policies.sql` in Supabase SQL Editor
4. Get your Supabase URL and anon key

### 4. Configure Environment

Create `frontend/.env`:

```env
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-public-key
VITE_STRIPE_PUBLISHABLE_KEY=pk_test_your-stripe-key
```

### 5. Start Development

```bash
# From frontend directory
npm run dev
```

Navigate to http://localhost:5173 and login:
- Email: `admin@lms.com`
- Password: `admin123`

## 📚 Documentation

### Quick Start
- **[Setup Checklist](docs/SETUP_CHECKLIST.md)** - Step-by-step setup guide ⭐ START HERE
- **[Database Setup](docs/DATABASE_SETUP.md)** - Database configuration
- **[Environment Setup](frontend/ENV_SETUP.md)** - Environment variables
- **[Quick Login Fix](QUICK_START_LOGIN_FIX.md)** - Fix parent login in 5 minutes

### Troubleshooting
- **[Parent Login Issues](PARENT_LOGIN_TROUBLESHOOTING.md)** - Comprehensive login troubleshooting
- **[Login Fix Summary](PARENT_LOGIN_FIX_SUMMARY.md)** - Overview of login fixes

### Guides & Reference
- **[Admin Dashboard Guide](docs/ADMIN_DASHBOARD_GUIDE.md)** - How to use the dashboard
- **[Implementation Summary](docs/IMPLEMENTATION_SUMMARY.md)** - What's been built
- **[Build Status](docs/BUILD_STATUS.md)** - Current progress and status
- **[Product Specification](docs/context.md)** - Complete product details

## 🏗️ Architecture

### Tech Stack

**Frontend:**
- React 19 + TypeScript
- Tailwind CSS v4
- React Router v6
- Zustand (state management)
- React Hook Form + Zod (forms & validation)
- Recharts (charts)
- TipTap (rich text editor)

**Backend:**
- Supabase (Database, Auth, Storage)
- PostgreSQL with Row Level Security
- Stripe (Payment processing)

**Tools:**
- Vite (build tool)
- ESLint + TypeScript ESLint
- Lucide React (icons)

### Project Structure

```
membershipplatform/
├── docs/                           # Documentation
│   ├── context.md                  # Product specification
│   ├── DATABASE_SETUP.md          # Database guide
│   ├── ADMIN_DASHBOARD_GUIDE.md   # Usage guide
│   ├── IMPLEMENTATION_SUMMARY.md  # What's built
│   └── supabase/                  # SQL files
│       ├── schema.sql             # Database schema
│       └── rls_policies.sql       # Security policies
│
└── frontend/                       # React application
    ├── src/
    │   ├── components/            # Reusable components
    │   │   ├── auth/             # Auth components
    │   │   ├── common/           # UI components
    │   │   └── layout/           # Layout components
    │   ├── hooks/                # Custom hooks
    │   ├── lib/                  # Libraries & config
    │   ├── pages/                # Page components
    │   │   ├── admin/           # Admin pages
    │   │   └── auth/            # Auth pages
    │   ├── store/               # Zustand stores
    │   ├── App.tsx              # Main app component
    │   └── main.tsx             # Entry point
    ├── package.json             # Dependencies
    └── vite.config.ts          # Vite configuration
```

## ✨ Features

### ✅ Implemented (Admin Dashboard)

**Authentication**
- Admin login with Supabase Auth
- Role-based access control
- Protected routes
- Session management

**Dashboard**
- Platform overview metrics
- Revenue tracking (MRR, subscriptions)
- User engagement (DAU, WAU, MAU)
- Popular modules ranking
- Quick actions

**Module Management**
- Create/edit/delete modules
- Publish/unpublish control
- Search and filter
- Track organization
- XP and difficulty settings
- Lesson preview (prepared for editor)

**User Management**
- View all parent accounts
- Search by email
- Filter by billing status
- Subscription status tracking
- Children count per parent

**Analytics**
- Revenue metrics and trends
- User engagement statistics
- Content performance
- Top modules by completion
- Platform health indicators

**Billing**
- Stripe integration prep
- Subscription plan overview
- Revenue tracking
- Setup instructions

### ✅ Recently Completed

**Lesson Editor** ✅
- Rich text content editing with TipTap
- Video lesson embedding (YouTube/Vimeo)
- Quiz question builder
- Activity creation
- Drag-and-drop reordering

**Parent Dashboard** ✅
- Child account management with unique access codes
- Subscription overview and status
- Progress tracking and timelines
- Activity feeds
- Profile management

**Stripe Integration** ✅ **NEW!**
- Complete payment processing
- 14-day free trial automation
- Webhook handlers for all events
- Customer portal integration
- Subscription management
- Database auto-sync

### 📋 Planned

**Child Learning Interface**
- Access via unique codes
- Module completion tracking
- Company builder interface
- Achievement unlock system
- Interactive learning activities

## 🔐 Security

- ✅ Row Level Security (RLS) on all tables
- ✅ Admin role verification
- ✅ Protected routes
- ✅ Environment variable protection
- ✅ Secure authentication with Supabase
- ✅ Input validation preparation
- ✅ SQL injection protection

## 📊 Database Schema

10 core tables:
- `users` - Authentication
- `parents` - Parent accounts
- `children` - Child accounts with access codes
- `modules` - Learning modules
- `lessons` - Module lessons
- `activities` - Progress tracking
- `achievements` - Badges and rewards
- `child_achievements` - Earned achievements
- `companies` - Virtual company builder
- `subscriptions` - Stripe subscriptions

See [`docs/supabase/schema.sql`](docs/supabase/schema.sql) for complete schema.

## 🧪 Testing

### Run the Application

```bash
cd frontend
npm run dev
```

### Test Credentials

**Admin Account:**
- Email: `admin@lms.com`
- Password: `admin123`

### Sample Data

The database includes:
- 3 sample modules (Introduction to Money, Saving vs Spending, What is a Business?)
- 4 sample achievements (First Steps, Perfect Score, Dedicated Learner, 7-Day Streak)

### 🐛 Common Issues

**Signup Errors**

If you're experiencing signup issues (invalid email, RLS errors, etc.):
- See **[Signup Troubleshooting Guide](docs/SIGNUP_TROUBLESHOOTING.md)** for detailed solutions
- Quick fix: Use a real email (not @example.com) and run `docs/supabase/fix_auth_signup.sql`

**Email Confirmation Error / Invalid Login** ⚠️

If you see "Email not confirmed" or "Invalid email or password" when trying to login:
- **Cause:** Supabase requires email confirmation before first login (security feature)
- **Solution:** Check your email inbox (and spam folder!) and click the confirmation link
- **Can't find email?** Use "Resend Confirmation Email" button on login page

**Troubleshooting Guides:**
- 🏠 **[LOGIN HELP INDEX](LOGIN_HELP_INDEX.md)** - Complete help navigation (START HERE!)
- 🔀 **[ROUTING FIXES](ROUTING_FIXES.md)** - **NEW!** Login/signup redirect issues resolved
- 📧 **[Quick Fix Guide](LOGIN_ERROR_QUICK_FIX.md)** - Fast solution (1 minute read)
- 📸 **[Visual Email Guide](CONFIRM_EMAIL_SCREENSHOT_GUIDE.md)** - What to look for in your inbox
- 🔄 **[Flow Diagram](LOGIN_FLOW_DIAGRAM.md)** - Visual signup → login flow
- 🔧 **[Full Troubleshooting](TROUBLESHOOT_LOGIN_ERROR.md)** - Detailed step-by-step solutions
- 📚 **[Email Confirmation Guide](docs/EMAIL_CONFIRMATION_GUIDE.md)** - Technical details and API reference
- 📝 **[What Was Fixed](LOGIN_ISSUE_FIXED_SUMMARY.md)** - Summary of improvements

**Rate Limit Error (429)**

If you see "Too many login/signup attempts" error:
- **Cause:** Supabase free tier has rate limits on auth operations
- **Solution:** Wait 5-10 minutes before trying again
- **During Development:** Use existing accounts instead of creating new ones repeatedly
- **Production:** Upgrade to Supabase Pro or implement client-side rate limiting

The app now shows user-friendly error messages for rate limits and validation issues.

## 🛠️ Development

### Install Dependencies

```bash
cd frontend
npm install
```

### Build for Production

```bash
npm run build
```

### Lint Code

```bash
npm run lint
```

### Preview Production Build

```bash
npm run preview
```

## 📦 Dependencies

### Core
- `react` ^19.1.1
- `react-dom` ^19.1.1
- `react-router-dom` ^7.9.5
- `@supabase/supabase-js` ^2.79.0
- `zustand` ^5.0.8

### UI & Forms
- `tailwindcss` ^4.1.16
- `lucide-react` ^0.552.0
- `react-hook-form` (latest)
- `zod` (latest)
- `react-hot-toast` (latest)

### Charts & Editors
- `recharts` (latest)
- `@tiptap/react` (latest)
- `@tiptap/starter-kit` (latest)

### Payments
- `@stripe/stripe-js` ^8.3.0
- `@stripe/react-stripe-js` ^5.3.0

## 🗺️ Roadmap

### Phase 1: ✅ Admin Dashboard (COMPLETE)
- Authentication system
- Module management
- User management
- Analytics dashboard
- Billing overview

### Phase 2: 🔄 Enhanced Features (In Progress)
- Lesson editor with rich text
- Stripe payment integration
- User detail pages
- Charts and visualizations

### Phase 3: 📋 Parent Dashboard (Planned)
- Subscription management
- Child account creation
- Progress viewing
- Payment methods

### Phase 4: 📋 Child Learning Interface (Planned)
- Code-based authentication
- Module learning flow
- Company builder
- Achievement system

## 🤝 Contributing

This is a private project. For questions or issues:
1. Check the documentation in `docs/`
2. Review inline code comments
3. Consult the product specification in `docs/context.md`

## 📝 License

Proprietary - All rights reserved

## 🎓 About

This LMS platform helps parents teach their children (ages 6-16) about money management and entrepreneurship through:
- **Structured Learning:** Sequential modules with progress tracking
- **Gamification:** XP points, achievements, and badges
- **Virtual Company:** Hands-on business simulation
- **Parent Oversight:** Dashboard to monitor children's progress
- **Flexible Subscriptions:** Multiple pricing tiers via Stripe

## 💳 Stripe Payment Setup

Complete Stripe payment integration is ready to deploy! All code is written.

**📖 Setup Guide:** [`START_HERE.md`](START_HERE.md) - Begin here!

**Quick Links:**
- [`NEXT_STEPS.md`](NEXT_STEPS.md) - Detailed step-by-step setup (~1 hour)
- [`STRIPE_SETUP_CHECKLIST.md`](STRIPE_SETUP_CHECKLIST.md) - Quick checklist format
- [`QUICK_REFERENCE.md`](QUICK_REFERENCE.md) - Commands & troubleshooting
- [`COMPLETE_STRIPE_SUMMARY.md`](COMPLETE_STRIPE_SUMMARY.md) - What's been built
- [`docs/STRIPE_FLOW_DIAGRAM.md`](docs/STRIPE_FLOW_DIAGRAM.md) - Visual flow diagrams

**What You'll Set Up:**
1. Database migration (Stripe fields)
2. Deploy 3 Supabase Edge Functions
3. Configure Stripe products & webhooks
4. Set environment variables
5. Test the payment flow

**Time Required:** ~1 hour

## 📞 Support

- **Stripe Setup:** See [`START_HERE.md`](START_HERE.md)
- **General Documentation:** Check `docs/` folder
- **Database Issues:** See `docs/DATABASE_SETUP.md`
- **Login/Signup Help:** See [`LOGIN_HELP_INDEX.md`](LOGIN_HELP_INDEX.md)
- **Product Details:** See `docs/context.md`

---

**Built with ❤️ for parents and children learning together**

Last Updated: November 2025

