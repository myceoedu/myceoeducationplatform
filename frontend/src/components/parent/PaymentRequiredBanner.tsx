import { AlertCircle, CreditCard, Clock } from 'lucide-react'
import { Button } from '../common/Button'
import { useNavigate } from 'react-router-dom'
import type { PaymentStatus } from '../../hooks/usePaymentStatus'

interface PaymentRequiredBannerProps {
  paymentStatus: PaymentStatus
}

export function PaymentRequiredBanner({ paymentStatus }: PaymentRequiredBannerProps) {
  const navigate = useNavigate()
  const { requiresPayment, isTrialing, trialDaysLeft, billingStatus } = paymentStatus

  // Don't show banner if payment is not required and not trialing
  if (!requiresPayment && !isTrialing) {
    return null
  }

  // Trial ending soon (3 days or less)
  if (isTrialing && trialDaysLeft <= 3 && trialDaysLeft > 0) {
    return (
      <div className="bg-yellow-50 border-b border-yellow-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3">
          <div className="flex items-center justify-between flex-wrap gap-3">
            <div className="flex items-center gap-3 flex-1">
              <Clock className="h-5 w-5 text-yellow-600 shrink-0" />
              <div className="flex-1">
                <p className="text-sm font-medium text-yellow-900">
                  {trialDaysLeft === 1 
                    ? 'Your trial ends tomorrow!' 
                    : `${trialDaysLeft} days left in your trial`}
                </p>
                <p className="text-sm text-yellow-700">
                  Subscribe now to continue accessing all features.
                </p>
              </div>
            </div>
            <Button
              onClick={() => navigate('/parent/subscription')}
              variant="primary"
              size="sm"
            >
              <CreditCard className="h-4 w-4 mr-2" />
              Subscribe Now
            </Button>
          </div>
        </div>
      </div>
    )
  }

  // Payment required (trial expired or other billing issue)
  if (requiresPayment) {
    const getMessage = () => {
      switch (billingStatus) {
        case 'trialing':
          return 'Your free trial has ended. Please update your payment method to continue.'
        case 'past_due':
          return 'Your payment failed. Please update your payment method to restore access.'
        case 'canceled':
          return 'Your subscription has been canceled. Reactivate to continue using all features.'
        case 'incomplete':
          return 'Your payment is incomplete. Please complete payment to activate your subscription.'
        default:
          return 'Please subscribe to continue using all features.'
      }
    }

    return (
      <div className="bg-red-50 border-b border-red-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between flex-wrap gap-3">
            <div className="flex items-center gap-3 flex-1">
              <AlertCircle className="h-6 w-6 text-red-600 shrink-0" />
              <div className="flex-1">
                <p className="text-sm font-semibold text-red-900">
                  Action Required: Payment Needed
                </p>
                <p className="text-sm text-red-700">
                  {getMessage()}
                </p>
              </div>
            </div>
            <Button
              onClick={() => navigate('/parent/subscription')}
              variant="primary"
              size="sm"
              className="bg-red-600 hover:bg-red-700 focus:ring-red-500"
            >
              <CreditCard className="h-4 w-4 mr-2" />
              Update Payment
            </Button>
          </div>
        </div>
      </div>
    )
  }

  return null
}

