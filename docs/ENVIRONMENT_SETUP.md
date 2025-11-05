# Environment Variables Setup

Create a `.env` file in the `frontend/` directory with the following variables:

```env
# Supabase Configuration
VITE_SUPABASE_URL=your_supabase_project_url
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key

# Stripe Configuration  
VITE_STRIPE_PUBLISHABLE_KEY=your_stripe_publishable_key
```

## How to get these values:

### Supabase
1. Go to https://supabase.com
2. Create a new project (or use existing)
3. Go to Project Settings > API
4. Copy the "Project URL" to `VITE_SUPABASE_URL`
5. Copy the "anon public" key to `VITE_SUPABASE_ANON_KEY`

### Stripe
1. Go to https://dashboard.stripe.com
2. Get your publishable key from the Developers section
3. Copy it to `VITE_STRIPE_PUBLISHABLE_KEY`

