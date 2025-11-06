# Stripe Integration Setup

## Required Environment Variables

Add the following environment variables to your `.env` or `.env.local` file in the `frontend` directory:

```bash
# Stripe Configuration
VITE_STRIPE_PUBLISHABLE_KEY=pk_test_your_stripe_publishable_key
VITE_STRIPE_PRICE_BASIC=price_your_basic_plan_id
VITE_STRIPE_PRICE_STANDARD=price_your_standard_plan_id
VITE_STRIPE_PRICE_PREMIUM=price_your_premium_plan_id
```

## How to Get These Values

### 1. Stripe Publishable Key
- Go to [Stripe Dashboard](https://dashboard.stripe.com/test/apikeys)
- Copy the **Publishable key** (starts with `pk_test_` for test mode)

### 2. Stripe Price IDs
You need to create subscription prices in Stripe for each plan:

1. Go to [Stripe Products](https://dashboard.stripe.com/test/products)
2. Create a product for each plan (Basic, Standard, Premium)
3. Add a recurring price to each product
4. Copy the Price ID (starts with `price_`)

**Example Price Setup:**
- **Basic Plan**: $19/month → Price ID: `price_xxxxx`
- **Standard Plan**: $29/month → Price ID: `price_yyyyy`
- **Premium Plan**: $49/month → Price ID: `price_zzzzz`

## Backend API Endpoint Required

The frontend expects a backend API endpoint at `/api/billing/create-checkout-session` that:

### Request Format:
```json
{
  "plan": "basic" | "standard" | "premium",
  "userId": "user_uuid",
  "priceId": "price_xxxxx",
  "successUrl": "https://yourapp.com/parent/dashboard?session_id={CHECKOUT_SESSION_ID}",
  "cancelUrl": "https://yourapp.com/parent/signup"
}
```

### Response Format:
```json
{
  "url": "https://checkout.stripe.com/c/pay/cs_test_xxxxx"
}
```

### Implementation Notes:
- The endpoint should create a Stripe Checkout Session
- Include a 14-day trial period
- Link the customer to the userId
- Handle errors appropriately

## Testing

After setup, when users sign up and select a plan, they will be:
1. Account created in your system
2. Redirected to Stripe Checkout
3. Complete payment on Stripe
4. Redirected back to `/parent/dashboard` on success
5. Or redirected back to `/parent/signup` if they cancel

## Fallback Behavior

If Stripe is not configured (missing price IDs), the system will:
- Log a warning to console
- Skip payment flow
- Redirect user directly to dashboard
- Allow you to test without Stripe setup

