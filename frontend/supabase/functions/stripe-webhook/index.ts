import { serve } from "https://deno.land/std@0.168.0/http/server.ts"
import Stripe from 'https://esm.sh/stripe@14.14.0?target=deno'
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.39.3'

const stripe = new Stripe(Deno.env.get('STRIPE_SECRET_KEY') || '', {
  apiVersion: '2023-10-16',
})

const supabaseUrl = Deno.env.get('SUPABASE_URL')!
const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
const supabase = createClient(supabaseUrl, supabaseServiceKey)

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type, stripe-signature',
}

serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  try {
    // Get the signature from headers
    const signature = req.headers.get('stripe-signature')
    if (!signature) {
      return new Response(
        JSON.stringify({ error: 'No signature provided' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      )
    }

    // Get the webhook secret
    const webhookSecret = Deno.env.get('STRIPE_WEBHOOK_SECRET')
    if (!webhookSecret) {
      console.error('STRIPE_WEBHOOK_SECRET not configured')
      return new Response(
        JSON.stringify({ error: 'Webhook secret not configured' }),
        { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      )
    }

    // Get the raw body
    const body = await req.text()

    // Verify the webhook signature
    let event: Stripe.Event
    try {
      event = stripe.webhooks.constructEvent(body, signature, webhookSecret)
    } catch (err) {
      console.error('Webhook signature verification failed:', err.message)
      return new Response(
        JSON.stringify({ error: 'Invalid signature' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      )
    }

    console.log('Received event:', event.type)

    // Handle the event
    switch (event.type) {
      case 'checkout.session.completed': {
        const session = event.data.object as Stripe.Checkout.Session
        await handleCheckoutCompleted(session)
        break
      }

      case 'customer.subscription.created':
      case 'customer.subscription.updated': {
        const subscription = event.data.object as Stripe.Subscription
        await handleSubscriptionUpdated(subscription)
        break
      }

      case 'customer.subscription.deleted': {
        const subscription = event.data.object as Stripe.Subscription
        await handleSubscriptionDeleted(subscription)
        break
      }

      case 'invoice.payment_succeeded': {
        const invoice = event.data.object as Stripe.Invoice
        await handlePaymentSucceeded(invoice)
        break
      }

      case 'invoice.payment_failed': {
        const invoice = event.data.object as Stripe.Invoice
        await handlePaymentFailed(invoice)
        break
      }

      default:
        console.log(`Unhandled event type: ${event.type}`)
    }

    return new Response(
      JSON.stringify({ received: true }),
      { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    )

  } catch (error) {
    console.error('Webhook error:', error)
    return new Response(
      JSON.stringify({ error: error.message || 'Webhook processing failed' }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    )
  }
})

// Handler functions

async function handleCheckoutCompleted(session: Stripe.Checkout.Session) {
  console.log('Checkout completed:', session.id)
  
  const userId = session.metadata?.userId
  const plan = session.metadata?.plan || 'basic'
  
  if (!userId) {
    console.error('No userId in session metadata')
    return
  }

  // Update parent record with Stripe IDs
  const { error } = await supabase
    .from('parents')
    .update({
      stripe_customer_id: session.customer as string,
      stripe_subscription_id: session.subscription as string,
      billing_status: 'trialing',
      plan: plan,
      updated_at: new Date().toISOString(),
    })
    .eq('id', userId)

  if (error) {
    console.error('Error updating parent after checkout:', error)
  } else {
    console.log('Parent updated successfully after checkout')
  }

  // Fetch the subscription details from Stripe to create subscription record
  if (session.subscription) {
    try {
      const subscription = await stripe.subscriptions.retrieve(session.subscription as string)
      
      // Create initial subscription record
      const { error: subError } = await supabase
        .from('subscriptions')
        .insert({
          parent_id: userId,
          stripe_subscription_id: subscription.id,
          plan: plan,
          status: subscription.status === 'trialing' ? 'trialing' : subscription.status,
          current_period_start: new Date(subscription.current_period_start * 1000).toISOString(),
          current_period_end: new Date(subscription.current_period_end * 1000).toISOString(),
          cancel_at_period_end: subscription.cancel_at_period_end || false,
        })

      if (subError) {
        console.error('Error creating subscription record:', subError)
      } else {
        console.log('Subscription record created successfully')
      }
    } catch (err) {
      console.error('Error fetching subscription from Stripe:', err)
    }
  }
}

async function handleSubscriptionUpdated(subscription: Stripe.Subscription) {
  console.log('Subscription updated:', subscription.id)

  const customerId = subscription.customer as string
  
  // Determine billing status based on subscription status
  let billingStatus = subscription.status
  if (billingStatus === 'trialing') {
    billingStatus = 'trialing'
  } else if (billingStatus === 'active') {
    billingStatus = 'active'
  } else if (billingStatus === 'past_due') {
    billingStatus = 'past_due'
  } else if (billingStatus === 'canceled' || billingStatus === 'unpaid') {
    billingStatus = 'canceled'
  } else if (billingStatus === 'incomplete' || billingStatus === 'incomplete_expired') {
    billingStatus = 'incomplete'
  }

  // Get the plan from metadata or price
  const plan = subscription.metadata?.plan || 'basic'

  // 1. Update parent record
  const { data: parent, error: parentError } = await supabase
    .from('parents')
    .update({
      billing_status: billingStatus,
      plan: plan,
      trial_end: subscription.trial_end ? new Date(subscription.trial_end * 1000).toISOString() : null,
      subscription_end: subscription.current_period_end ? new Date(subscription.current_period_end * 1000).toISOString() : null,
      updated_at: new Date().toISOString(),
    })
    .eq('stripe_customer_id', customerId)
    .select()
    .single()

  if (parentError) {
    console.error('Error updating parent:', parentError)
    return
  }

  console.log('Parent updated successfully')

  // 2. Upsert subscription record in subscriptions table
  const { error: subscriptionError } = await supabase
    .from('subscriptions')
    .upsert({
      parent_id: parent.id,
      stripe_subscription_id: subscription.id,
      plan: plan,
      status: billingStatus,
      current_period_start: new Date(subscription.current_period_start * 1000).toISOString(),
      current_period_end: new Date(subscription.current_period_end * 1000).toISOString(),
      cancel_at_period_end: subscription.cancel_at_period_end || false,
      updated_at: new Date().toISOString(),
    }, {
      onConflict: 'stripe_subscription_id'
    })

  if (subscriptionError) {
    console.error('Error upserting subscription:', subscriptionError)
  } else {
    console.log('Subscription record created/updated successfully')
  }
}

async function handleSubscriptionDeleted(subscription: Stripe.Subscription) {
  console.log('Subscription deleted:', subscription.id)

  const customerId = subscription.customer as string

  // Update parent record - mark as canceled
  const { error } = await supabase
    .from('parents')
    .update({
      billing_status: 'canceled',
      subscription_end: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    })
    .eq('stripe_customer_id', customerId)

  if (error) {
    console.error('Error handling subscription deletion:', error)
  } else {
    console.log('Subscription marked as canceled')
  }
}

async function handlePaymentSucceeded(invoice: Stripe.Invoice) {
  console.log('Payment succeeded:', invoice.id)

  const customerId = invoice.customer as string

  // Update billing status to active (payment successful)
  const { error } = await supabase
    .from('parents')
    .update({
      billing_status: 'active',
      updated_at: new Date().toISOString(),
    })
    .eq('stripe_customer_id', customerId)

  if (error) {
    console.error('Error updating payment success:', error)
  } else {
    console.log('Payment success recorded')
  }
}

async function handlePaymentFailed(invoice: Stripe.Invoice) {
  console.log('Payment failed:', invoice.id)

  const customerId = invoice.customer as string

  // Update billing status to past_due
  const { error } = await supabase
    .from('parents')
    .update({
      billing_status: 'past_due',
      updated_at: new Date().toISOString(),
    })
    .eq('stripe_customer_id', customerId)

  if (error) {
    console.error('Error updating payment failure:', error)
  } else {
    console.log('Payment failure recorded')
  }
}

