// Stripe Price IDs from environment variables
const STRIPE_PRICE_IDS = {
  basic: import.meta.env.VITE_STRIPE_PRICE_BASIC,
  standard: import.meta.env.VITE_STRIPE_PRICE_STANDARD,
  premium: import.meta.env.VITE_STRIPE_PRICE_PREMIUM
}

export type PlanType = 'basic' | 'standard' | 'premium'

/**
 * Create a Stripe Checkout session for subscription payment
 * 
 * NOTE: This requires a backend API endpoint. You have two options:
 * 
 * Option 1 (Recommended): Supabase Edge Function
 * - Create: supabase/functions/create-checkout-session/index.ts
 * - See: docs/STRIPE_BACKEND_GUIDE.md for full implementation
 * - Uncomment the Supabase code below
 * 
 * Option 2: Traditional Backend (Express/Node)
 * - Create: backend/routes/billing.js endpoint
 * - See: docs/STRIPE_BACKEND_GUIDE.md for Express setup
 * - Use the fetch() code below (currently active)
 * 
 * @param plan - The subscription plan selected
 * @param userId - The authenticated user's ID
 * @returns The Stripe Checkout URL to redirect to
 */
export async function createCheckoutSession(plan: PlanType, userId: string): Promise<string> {
  const priceId = STRIPE_PRICE_IDS[plan]
  
  if (!priceId) {
    throw new Error(`Stripe price ID not configured for ${plan} plan. Check your .env file.`)
  }

  try {
    // Using Supabase Edge Function
    const { supabase } = await import('./supabase')
    
    const { data, error } = await supabase.functions.invoke('create-checkout-session', {
      body: {
        plan,
        userId,
        priceId,
        successUrl: `${window.location.origin}/parent/dashboard?session_id={CHECKOUT_SESSION_ID}`,
        cancelUrl: `${window.location.origin}/parent/signup`
      }
    })

    if (error) {
      throw new Error(error.message || 'Failed to create checkout session')
    }

    if (!data?.url) {
      throw new Error('No checkout URL returned from Supabase function')
    }

    return data.url
  } catch (error) {
    console.error('Error creating checkout session:', error)
    throw error
  }
}

/**
 * Create a Stripe Customer Portal session for managing subscription
 * @param customerId - The Stripe customer ID
 * @returns The Stripe Customer Portal URL to redirect to
 */
export async function createPortalSession(customerId: string): Promise<string> {
  if (!customerId) {
    throw new Error('Customer ID is required to access the billing portal')
  }

  try {
    const { supabase } = await import('./supabase')
    
    const { data, error } = await supabase.functions.invoke('create-portal-session', {
      body: {
        customerId,
        returnUrl: `${window.location.origin}/parent/subscription`
      }
    })

    if (error) {
      throw new Error(error.message || 'Failed to create portal session')
    }

    if (!data?.url) {
      throw new Error('No portal URL returned from Supabase function')
    }

    return data.url
  } catch (error) {
    console.error('Error creating portal session:', error)
    throw error
  }
}

/**
 * Verify if Stripe is properly configured
 */
export function isStripeConfigured(): boolean {
  return !!(
    STRIPE_PRICE_IDS.basic &&
    STRIPE_PRICE_IDS.standard &&
    STRIPE_PRICE_IDS.premium
  )
}
