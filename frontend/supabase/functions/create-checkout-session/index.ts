import { serve } from "https://deno.land/std@0.168.0/http/server.ts"
import Stripe from 'https://esm.sh/stripe@14.14.0?target=deno'

const stripe = new Stripe(Deno.env.get('STRIPE_SECRET_KEY') || '', {
  apiVersion: '2023-10-16',
})

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  try {
    // Parse request body
    const { plan, userId, priceId, successUrl, cancelUrl } = await req.json()

    // Validate inputs
    if (!plan || !userId || !priceId || !successUrl || !cancelUrl) {
      return new Response(
        JSON.stringify({ error: 'Missing required fields' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      )
    }

    // Create or retrieve Stripe customer
    // First, check if user already has a Stripe customer ID in your database
    // For now, we'll create a new customer or use metadata to link
    
    // Create Checkout Session with 30-day trial (Spotify-style)
    // Payment method collected upfront, charged after trial ends
    const session = await stripe.checkout.sessions.create({
      mode: 'subscription',
      payment_method_types: ['card'],
      line_items: [
        {
          price: priceId,
          quantity: 1,
        },
      ],
      subscription_data: {
        trial_period_days: 30, // 30-day free trial before first charge
        metadata: {
          userId: userId,
          plan: plan,
        },
      },
      payment_method_collection: 'always', // Ensure card is captured upfront
      allow_promotion_codes: true, // Allow promo codes for future use
      customer_email: req.headers.get('x-user-email') || undefined, // Pass email if available
      metadata: {
        userId: userId,
      },
      success_url: successUrl,
      cancel_url: cancelUrl,
    })

    // Return the checkout session URL
    return new Response(
      JSON.stringify({ 
        url: session.url,
        sessionId: session.id 
      }),
      { 
        status: 200, 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
      }
    )

  } catch (error) {
    console.error('Error creating checkout session:', error)
    return new Response(
      JSON.stringify({ 
        error: error.message || 'Failed to create checkout session' 
      }),
      { 
        status: 500, 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
      }
    )
  }
})