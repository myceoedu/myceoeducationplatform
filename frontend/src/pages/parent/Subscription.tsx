import { useEffect, useState } from 'react'
import { useParentStore } from '../../store/parentStore'
import { usePaymentStatus } from '../../hooks/usePaymentStatus'
import { Card } from '../../components/common/Card'
import { Button } from '../../components/common/Button'
import { Badge } from '../../components/common/Badge'
import { LoadingSpinner } from '../../components/common/LoadingSpinner'
import { createPortalSession } from '../../lib/stripe'
import { supabase } from '../../lib/supabase'
import toast from 'react-hot-toast'
import {
  CreditCard,
  Calendar,
  DollarSign,
  Check,
  ArrowRight,
  ExternalLink,
  FileText,
  AlertCircle,
  Clock
} from 'lucide-react'

const PLANS = [
  {
    id: 'basic',
    name: 'Basic',
    price: 19,
    childLimit: 2,
    features: ['Up to 2 children', 'All learning modules', 'Progress tracking', 'Email support']
  },
  {
    id: 'standard',
    name: 'Standard',
    price: 29,
    childLimit: 5,
    features: ['Up to 5 children', 'All learning modules', 'Progress tracking', 'Priority support', 'Achievement badges'],
    popular: true
  },
  {
    id: 'premium',
    name: 'Premium',
    price: 49,
    childLimit: 99,
    features: ['Unlimited children', 'All learning modules', 'Progress tracking', '24/7 support', 'Achievement badges', 'Company builder', 'Progress reports']
  }
]

export function Subscription() {
  const { parent, subscription, fetchParentProfile, fetchSubscription, isLoading } = useParentStore()
  const [isRedirecting, setIsRedirecting] = useState(false)
  const paymentStatus = usePaymentStatus()

  useEffect(() => {
    loadData()
  }, [])

  const loadData = async () => {
    await Promise.all([
      fetchParentProfile(),
      fetchSubscription()
    ])
  }

  const handleChangePlan = async (newPlan: string) => {
    // If no stripe customer, start checkout flow
    if (!parent?.stripe_customer_id) {
      await handleStartSubscription(newPlan as any)
    } else {
      await handleManagePayment()
    }
  }

  const handleCancelSubscription = async () => {
    await handleManagePayment()
  }

  const handleStartSubscription = async (plan: 'basic' | 'standard' | 'premium') => {
    try {
      setIsRedirecting(true)
      toast.loading('Redirecting to checkout...')
      
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) {
        toast.dismiss()
        toast.error('Please log in to subscribe')
        return
      }

      const { createCheckoutSession } = await import('../../lib/stripe')
      const checkoutUrl = await createCheckoutSession(plan, user.id)
      window.location.href = checkoutUrl
    } catch (error) {
      console.error('Error creating checkout:', error)
      toast.dismiss()
      toast.error('Failed to start checkout. Please try again.')
      setIsRedirecting(false)
    }
  }

  const handleManagePayment = async () => {
    // If no stripe customer exists yet, they need to subscribe first
    if (!parent?.stripe_customer_id) {
      toast.error('Please subscribe to a plan first to manage your billing.')
      // Scroll to plan selection
      window.scrollTo({ top: document.getElementById('change-plan-section')?.offsetTop || 500, behavior: 'smooth' })
      return
    }

    try {
      setIsRedirecting(true)
      toast.loading('Opening billing portal...')
      
      const portalUrl = await createPortalSession(parent.stripe_customer_id)
      window.location.href = portalUrl
    } catch (error) {
      console.error('Error opening portal:', error)
      toast.dismiss()
      toast.error('Failed to open billing portal. Please try again.')
      setIsRedirecting(false)
    }
  }

  if (isLoading && !parent) {
    return (
      <div className="flex items-center justify-center h-96">
        <LoadingSpinner size="lg" />
      </div>
    )
  }

  const currentPlan = PLANS.find(p => p.id === parent?.plan)

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Subscription & Billing</h1>
        <p className="text-gray-600 mt-2">Manage your subscription plan and billing information</p>
      </div>

      {/* Payment Required Alert */}
      {paymentStatus.requiresPayment && (
        <Card className="border-red-200 bg-red-50">
          <div className="flex items-start gap-4">
            <AlertCircle className="h-6 w-6 text-red-600 shrink-0 mt-1" />
            <div className="flex-1">
              <h3 className="font-semibold text-red-900 mb-2">Payment Required</h3>
              <p className="text-sm text-red-800 mb-4">
                {paymentStatus.billingStatus === 'trialing'
                  ? 'Your 30-day free trial has ended. Please choose a plan below to continue accessing all features.'
                  : paymentStatus.billingStatus === 'past_due'
                  ? 'Your last payment failed. Please update your payment method to restore access.'
                  : paymentStatus.billingStatus === 'canceled'
                  ? 'Your subscription has been canceled. Choose a plan below to reactivate.'
                  : 'Please subscribe to continue using all features.'}
              </p>
              <Button
                onClick={() => {
                  if (parent?.stripe_customer_id) {
                    handleManagePayment()
                  } else {
                    window.scrollTo({ top: document.getElementById('change-plan-section')?.offsetTop || 500, behavior: 'smooth' })
                  }
                }}
                className="bg-red-600 hover:bg-red-700"
              >
                <CreditCard className="h-4 w-4 mr-2" />
                {parent?.stripe_customer_id ? 'Update Payment Method Now' : 'Choose a Plan'}
              </Button>
            </div>
          </div>
        </Card>
      )}

      {/* Trial Status Alert */}
      {paymentStatus.isTrialing && paymentStatus.trialDaysLeft <= 3 && (
        <Card className="border-yellow-200 bg-yellow-50">
          <div className="flex items-start gap-4">
            <Clock className="h-6 w-6 text-yellow-600 shrink-0 mt-1" />
            <div className="flex-1">
              <h3 className="font-semibold text-yellow-900 mb-2">
                {paymentStatus.trialDaysLeft === 0
                  ? 'Trial Ends Today!'
                  : paymentStatus.trialDaysLeft === 1
                  ? 'Trial Ends Tomorrow!'
                  : `${paymentStatus.trialDaysLeft} Days Left in Trial`}
              </h3>
              <p className="text-sm text-yellow-800 mb-4">
                Subscribe now to ensure uninterrupted access to all features.
              </p>
              <Button
                onClick={() => {
                  if (parent?.stripe_customer_id) {
                    handleManagePayment()
                  } else {
                    window.scrollTo({ top: document.getElementById('change-plan-section')?.offsetTop || 500, behavior: 'smooth' })
                  }
                }}
                className="bg-yellow-600 hover:bg-yellow-700"
              >
                <CreditCard className="h-4 w-4 mr-2" />
                Subscribe Now
              </Button>
            </div>
          </div>
        </Card>
      )}

      {/* Current Subscription */}
      <Card>
        <div className="mb-6">
          <h2 className="text-xl font-bold text-gray-900 mb-1">
            {parent?.stripe_customer_id ? "Current Subscription" : "Subscription Status"}
          </h2>
          <p className="text-sm text-gray-600">
            {parent?.stripe_customer_id 
              ? "View and manage your subscription details" 
              : "Get started with a 30-day free trial"}
          </p>
        </div>

        {!parent?.stripe_customer_id ? (
          <div className="text-center py-12 bg-linear-to-br from-indigo-50 to-purple-50 rounded-xl border-2 border-indigo-200">
            <div className="w-16 h-16 bg-indigo-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <AlertCircle className="h-8 w-8 text-indigo-600" />
            </div>
            <h3 className="text-lg font-semibold text-gray-900 mb-2">
              {parent?.billing_status === 'trialing' && parent?.plan !== 'basic'
                ? 'Free Trial Active'
                : 'No Active Subscription'}
            </h3>
            <p className="text-gray-600 mb-6 max-w-md mx-auto">
              {parent?.billing_status === 'trialing' && parent?.plan !== 'basic'
                ? `You're on a 30-day free trial of the ${currentPlan?.name} plan. Choose "Manage Billing" below to update your payment method before the trial ends.`
                : 'Choose a plan below to get started with a 30-day free trial.'}
            </p>
            <Button
              onClick={() => window.scrollTo({ top: document.getElementById('change-plan-section')?.offsetTop || 500, behavior: 'smooth' })}
              className="bg-indigo-600 hover:bg-indigo-700"
              size="lg"
            >
              View Plans
              <ArrowRight className="h-4 w-4 ml-2" />
            </Button>
          </div>
        ) : (
          <>
            {/* Plan Overview Card */}
            <div className="bg-linear-to-br from-indigo-50 to-purple-50 rounded-xl p-6 border-2 border-indigo-200 mb-6">
              <div className="flex items-start justify-between mb-4">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-3">
                    <div className="w-12 h-12 bg-indigo-600 rounded-xl flex items-center justify-center">
                      <CreditCard className="h-6 w-6 text-white" />
                    </div>
                    <div>
                      <p className="text-sm font-medium text-indigo-600">
                        {parent?.billing_status === 'trialing' ? 'Trial Plan' : 'Subscribed Plan'}
                      </p>
                      <h3 className="text-3xl font-bold text-gray-900">{currentPlan?.name} Plan</h3>
                    </div>
                  </div>
                  <div className="flex items-baseline gap-2">
                    <span className="text-4xl font-bold text-gray-900">${currentPlan?.price}</span>
                    <span className="text-lg text-gray-600">/month</span>
                  </div>
                  <p className="text-sm text-gray-600 mt-2">
                    {currentPlan?.childLimit === 99 
                      ? 'Unlimited children' 
                      : `Up to ${currentPlan?.childLimit} children`}
                  </p>
                  
                  {/* Show trial status or active status */}
                  {parent?.billing_status === 'trialing' && parent?.trial_end && (
                    <p className="text-sm font-medium text-yellow-700 mt-3 bg-yellow-50 px-3 py-2 rounded-lg border border-yellow-200">
                      Free Trial • ${currentPlan?.price}/month after {new Date(parent.trial_end).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                    </p>
                  )}
                </div>
                <div>
                  {parent?.billing_status === 'trialing' && <Badge variant="warning" className="text-sm px-3 py-1">Free Trial</Badge>}
                  {parent?.billing_status === 'active' && <Badge variant="success" className="text-sm px-3 py-1">Active</Badge>}
                  {parent?.billing_status === 'past_due' && <Badge variant="danger" className="text-sm px-3 py-1">Past Due</Badge>}
                  {parent?.billing_status === 'canceled' && <Badge variant="neutral" className="text-sm px-3 py-1">Canceled</Badge>}
                  {parent?.billing_status === 'incomplete' && <Badge variant="warning" className="text-sm px-3 py-1">Incomplete</Badge>}
                </div>
              </div>

              {/* Plan Features */}
              <div className="border-t border-indigo-200 pt-4 mt-4">
                <p className="text-sm font-medium text-gray-700 mb-3">Plan includes:</p>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                  {currentPlan?.features.map((feature, idx) => (
                    <div key={idx} className="flex items-start">
                      <Check className="h-4 w-4 text-indigo-600 mr-2 shrink-0 mt-0.5" />
                      <span className="text-sm text-gray-700">{feature}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Billing Details */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
              <div className="bg-gray-50 rounded-xl p-5 border border-gray-200">
                <div className="flex items-center gap-2 mb-3">
                  <Calendar className="h-5 w-5 text-blue-600" />
                  <span className="text-sm font-semibold text-gray-700">
                    {parent?.billing_status === 'trialing' ? 'Trial Period' : 'Billing Cycle'}
                  </span>
                </div>
                
                {parent?.billing_status === 'trialing' && parent?.trial_end ? (
                  <>
                    <p className="text-lg font-bold text-gray-900 mb-1">
                      Trial ends {new Date(parent.trial_end).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}
                    </p>
                    <p className="text-xs text-gray-600 mt-1">
                      {paymentStatus.trialDaysLeft} days remaining
                    </p>
                  </>
                ) : parent?.billing_status === 'active' && subscription?.current_period_end ? (
                  <>
                    <p className="text-lg font-bold text-gray-900 mb-1">
                      Next billing: {new Date(subscription.current_period_end).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}
                    </p>
                    {subscription?.cancel_at_period_end && (
                      <p className="text-xs text-orange-600 mt-2 font-medium">
                        ⚠ Subscription will cancel at period end
                      </p>
                    )}
                  </>
                ) : (
                  <p className="text-lg font-bold text-gray-900 mb-1">No billing date set</p>
                )}
              </div>

              <div className="bg-gray-50 rounded-xl p-5 border border-gray-200">
                <div className="flex items-center gap-2 mb-3">
                  <DollarSign className="h-5 w-5 text-green-600" />
                  <span className="text-sm font-semibold text-gray-700">
                    {parent?.billing_status === 'trialing' ? 'First Payment' : 'Next Payment'}
                  </span>
                </div>
                <p className="text-lg font-bold text-gray-900 mb-1">
                  ${currentPlan?.price || 0}
                </p>
                <p className="text-sm text-gray-600">
                  {parent?.billing_status === 'trialing' && parent?.trial_end
                    ? `Due ${new Date(parent.trial_end).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}`
                    : parent?.billing_status === 'active' && subscription?.current_period_end
                    ? `Due ${new Date(subscription.current_period_end).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}`
                    : 'N/A'}
                </p>
              </div>
            </div>

            {/* Subscription Management Actions */}
            <div className="flex flex-wrap gap-3 pt-4 border-t border-gray-200">
              <Button onClick={handleManagePayment} variant="primary" className="bg-indigo-600 hover:bg-indigo-700">
                <CreditCard className="h-4 w-4 mr-2" />
                Manage Billing
              </Button>
              <Button onClick={() => window.scrollTo({ top: document.getElementById('change-plan-section')?.offsetTop || 500, behavior: 'smooth' })} variant="secondary">
                <ArrowRight className="h-4 w-4 mr-2" />
                Change Plan
              </Button>
              {parent?.billing_status === 'active' && !subscription?.cancel_at_period_end && (
                <Button onClick={handleCancelSubscription} variant="danger">
                  Cancel Subscription
                </Button>
              )}
            </div>
          </>
        )}
      </Card>

      {/* Change Plan */}
      <div id="change-plan-section">
        <h2 className="text-xl font-bold text-gray-900 mb-4">
          {parent?.stripe_customer_id ? 'Change Your Plan' : 'Choose Your Plan'}
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {PLANS.map((plan) => (
            <Card
              key={plan.id}
              className={`${
                plan.id === parent?.plan
                  ? 'ring-2 ring-indigo-600 border-indigo-600'
                  : ''
              } ${plan.popular ? 'border-2 border-indigo-600' : ''}`}
            >
              {plan.popular && (
                <div className="bg-indigo-600 text-white text-xs font-semibold px-3 py-1 rounded-full inline-block mb-3">
                  Most Popular
                </div>
              )}
              
              <h3 className="text-xl font-bold text-gray-900 mb-2">{plan.name}</h3>
              <div className="mb-2">
                <span className="text-4xl font-bold text-gray-900">${plan.price}</span>
                <span className="text-gray-600">/month</span>
              </div>
              {!parent?.stripe_customer_id && (
                <p className="text-sm text-green-600 font-semibold mb-4">
                  30-Day Free Trial • Cancel Anytime
                </p>
              )}

              <ul className="space-y-3 mb-6">
                {plan.features.map((feature, idx) => (
                  <li key={idx} className="flex items-start">
                    <Check className="h-5 w-5 text-green-600 mr-2 shrink-0 mt-0.5" />
                    <span className="text-sm text-gray-700">{feature}</span>
                  </li>
                ))}
              </ul>

              {plan.id === parent?.plan && parent?.stripe_customer_id ? (
                <Badge variant="success" className="w-full justify-center py-2">
                  Current Plan
                </Badge>
              ) : (
                <>
                  <Button
                    onClick={() => handleChangePlan(plan.id)}
                    className="w-full bg-indigo-600 hover:bg-indigo-700"
                    disabled={isRedirecting}
                  >
                    {!parent?.stripe_customer_id 
                      ? 'Start Free Trial'
                      : PLANS.findIndex(p => p.id === plan.id) > PLANS.findIndex(p => p.id === parent?.plan!)
                      ? 'Upgrade'
                      : 'Downgrade'}
                    <ArrowRight className="h-4 w-4 ml-2" />
                  </Button>
                  {!parent?.stripe_customer_id && (
                    <p className="text-xs text-gray-500 text-center mt-2">
                      Card required • No charge for 30 days
                    </p>
                  )}
                </>
              )}
            </Card>
          ))}
        </div>
      </div>

      {/* Invoice History */}
      <Card title="Invoice History">
        <div className="text-center py-12">
          <FileText className="h-12 w-12 text-gray-300 mx-auto mb-3" />
          <p className="text-gray-500 mb-2">No invoices yet</p>
          <p className="text-sm text-gray-400">
            Your invoices will appear here once billing starts
          </p>
          <Button variant="secondary" className="mt-4" onClick={handleManagePayment}>
            <ExternalLink className="h-4 w-4 mr-2" />
            View All Invoices in Stripe
          </Button>
        </div>
      </Card>

      {/* Help Section */}
      <Card title="Need Help?">
        <div className="space-y-3">
          <p className="text-sm text-gray-600">
            Have questions about billing or need to make changes to your subscription?
          </p>
          <div className="flex gap-3">
            <Button variant="secondary" size="sm">
              Contact Support
            </Button>
            <Button variant="secondary" size="sm">
              View FAQs
            </Button>
          </div>
        </div>
      </Card>
    </div>
  )
}

