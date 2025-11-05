# LMS Membership Platform - Admin Dashboard

A complete learning management system (LMS) subscription platform designed for parents to manage their children's entrepreneurship and money education.

## 🎯 Project Status

**Admin Dashboard: ✅ COMPLETE & OPERATIONAL**

The admin dashboard is fully built and functional. You can:
- Authenticate as admin
- Manage learning modules
- View user accounts
- Track analytics
- Monitor revenue and engagement

## 🚀 Quick Start

### 1. Prerequisites

- Node.js 18+ installed
- Supabase account ([sign up free](https://supabase.com))
- Git installed

### 2. Clone & Install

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
- **[Environment Setup](docs/ENVIRONMENT_SETUP.md)** - Environment variables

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

### 🔄 In Progress

**Lesson Editor**
- Rich text content editing (TipTap installed)
- Video lesson embedding
- Quiz question builder
- Activity creation
- Drag-and-drop reordering

**Stripe Integration**
- Payment processing
- Webhook handlers
- Subscription management
- Invoice generation

### 📋 Planned

**Parent Dashboard**
- Subscription management
- Child account creation
- Progress tracking
- Payment method updates

**Child Learning Interface**
- Access via unique codes
- Module completion
- Company builder
- Achievement system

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

## 📞 Support

- **Documentation:** Check `docs/` folder
- **Database Issues:** See `docs/DATABASE_SETUP.md`
- **Usage Questions:** See `docs/ADMIN_DASHBOARD_GUIDE.md`
- **Product Details:** See `docs/context.md`

---

**Built with ❤️ for parents and children learning together**

Last Updated: November 2025

