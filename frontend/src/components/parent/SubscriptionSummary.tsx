import { Card } from '../common/Card'
import { Button } from '../common/Button'
import { Badge } from '../common/Badge'
import { Link } from 'react-router-dom'
import { CreditCard, Calendar, Users, AlertCircle } from 'lucide-react'
import { getChildLimit, getChildLimitDisplay } from '../../utils/planLimits'

interface SubscriptionSummaryProps {
  parent: any
  subscription: any | null
  childrenCount: number
}

export function SubscriptionSummary({ parent, subscription, childrenCount }: SubscriptionSummaryProps) {
  if (!parent) return null

  const getPlanName = () => {
    return parent.plan.charAt(0).toUpperCase() + parent.plan.slice(1)
  }

  const getNextBillingDate = () => {
    if (parent.billing_status === 'trialing' && parent.trial_end) {
      return new Date(parent.trial_end).toLocaleDateString('en-US', {
        month: 'long',
        day: 'numeric',
        year: 'numeric'
      })
    }
    if (subscription?.current_period_end) {
      return new Date(subscription.current_period_end).toLocaleDateString('en-US', {
        month: 'long',
        day: 'numeric',
        year: 'numeric'
      })
    }
    return 'N/A'
  }

  const getDaysUntilTrialEnd = () => {
    if (parent.billing_status === 'trialing' && parent.trial_end) {
      const trialEnd = new Date(parent.trial_end)
      const now = new Date()
      const diffTime = trialEnd.getTime() - now.getTime()
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24))
      return diffDays > 0 ? diffDays : 0
    }
    return null
  }

  const getBillingStatusBadge = () => {
    const statusConfig: Record<string, { label: string; variant: 'warning' | 'success' | 'danger' | 'neutral' }> = {
      trialing: { label: 'Trial', variant: 'warning' as const },
      active: { label: 'Active', variant: 'success' as const },
      past_due: { label: 'Payment Required', variant: 'danger' as const },
      canceled: { label: 'Canceled', variant: 'neutral' as const },
      incomplete: { label: 'Incomplete', variant: 'warning' as const }
    }

    const config = statusConfig[parent.billing_status] || { label: 'Unknown', variant: 'neutral' as const }
    return <Badge variant={config.variant}>{config.label}</Badge>
  }

  const trialDaysLeft = getDaysUntilTrialEnd()
  const planLimit = getChildLimit(parent.plan)
  const isPremium = parent.plan === 'premium'
  const isNearLimit = !isPremium && childrenCount >= planLimit * 0.8

  return (
    <Card className="border-l-4 border-indigo-600">
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-xl font-bold text-gray-900 mb-1">Your Subscription</h2>
            {getBillingStatusBadge()}
          </div>
          <div className="w-12 h-12 bg-linear-to-br from-indigo-500 to-purple-600 rounded-xl flex items-center justify-center shadow-lg">
            <CreditCard className="h-6 w-6 text-white" />
          </div>
        </div>

        {/* Trial Warning */}
        {parent.billing_status === 'trialing' && trialDaysLeft !== null && (
          <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
            <div className="flex items-start gap-3">
              <AlertCircle className="h-5 w-5 text-yellow-600 shrink-0 mt-0.5" />
              <div>
                <h4 className="font-semibold text-yellow-900 text-sm mb-1">
                  30-day trial ends in {trialDaysLeft} {trialDaysLeft === 1 ? 'day' : 'days'}
                </h4>
                <p className="text-xs text-yellow-800">
                  Your card will be charged after the trial ends. Cancel anytime for no charge.
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Past Due Warning */}
        {parent.billing_status === 'past_due' && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-4">
            <div className="flex items-start gap-3">
              <AlertCircle className="h-5 w-5 text-red-600 shrink-0 mt-0.5" />
              <div>
                <h4 className="font-semibold text-red-900 text-sm mb-1">
                  Payment Required
                </h4>
                <p className="text-xs text-red-800">
                  Please update your payment method to maintain access to all features.
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Plan Details */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="bg-gray-50 rounded-lg p-4">
            <div className="flex items-center gap-2 mb-2">
              <CreditCard className="h-4 w-4 text-indigo-600" />
              <span className="text-xs font-medium text-gray-600">Current Plan</span>
            </div>
            <div className="text-xl font-bold text-gray-900">{getPlanName()}</div>
          </div>

          <div className="bg-gray-50 rounded-lg p-4">
            <div className="flex items-center gap-2 mb-2">
              <Calendar className="h-4 w-4 text-blue-600" />
              <span className="text-xs font-medium text-gray-600">
                {parent.billing_status === 'trialing' ? 'Trial Ends' : 'Next Billing'}
              </span>
            </div>
            <div className="text-sm font-bold text-gray-900">{getNextBillingDate()}</div>
          </div>

          <div className="bg-gray-50 rounded-lg p-4">
            <div className="flex items-center gap-2 mb-2">
              <Users className="h-4 w-4 text-green-600" />
              <span className="text-xs font-medium text-gray-600">Children</span>
            </div>
            <div className="text-xl font-bold text-gray-900">
              {childrenCount} / {getChildLimitDisplay(parent.plan)}
            </div>
            {!isPremium && isNearLimit && childrenCount < planLimit && (
              <p className="text-xs text-orange-600 mt-1">Near plan limit</p>
            )}
            {!isPremium && childrenCount >= planLimit && (
              <p className="text-xs text-red-600 mt-1 font-semibold">Limit reached</p>
            )}
            {isPremium && (
              <p className="text-xs text-green-600 mt-1">Unlimited</p>
            )}
          </div>
        </div>

        {/* Actions */}
        <div className="flex gap-3">
          <Link to="/parent/subscription" className="flex-1">
            <Button variant="outline" className="w-full">
              Manage Subscription
            </Button>
          </Link>
          {isNearLimit && (
            <Link to="/parent/subscription" className="flex-1">
              <Button className="w-full bg-indigo-600 hover:bg-indigo-700">
                Upgrade Plan
              </Button>
            </Link>
          )}
        </div>
      </div>
    </Card>
  )
}

