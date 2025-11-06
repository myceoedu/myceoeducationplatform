import { useMemo } from 'react'
import { useParentStore } from '../store/parentStore'

export interface PaymentStatus {
  requiresPayment: boolean
  isTrialing: boolean
  trialDaysLeft: number
  billingStatus: 'trialing' | 'active' | 'past_due' | 'canceled' | 'incomplete' | null
  trialEndDate: Date | null
}

/**
 * Hook to check if parent account requires payment
 * Returns payment status including trial information
 */
export function usePaymentStatus(): PaymentStatus {
  const { parent } = useParentStore()

  return useMemo(() => {
    if (!parent) {
      return {
        requiresPayment: false,
        isTrialing: false,
        trialDaysLeft: 0,
        billingStatus: null,
        trialEndDate: null,
      }
    }

    const { billing_status, trial_end } = parent
    const trialEndDate = trial_end ? new Date(trial_end) : null
    const now = new Date()

    // Calculate trial days left
    let trialDaysLeft = 0
    if (trialEndDate) {
      const diffMs = trialEndDate.getTime() - now.getTime()
      trialDaysLeft = Math.max(0, Math.ceil(diffMs / (1000 * 60 * 60 * 24)))
    }

    // Check if trialing
    const isTrialing = billing_status === 'trialing' && trialDaysLeft > 0

    // Check if payment is required
    let requiresPayment = false
    if (billing_status === 'active') {
      // Has active subscription
      requiresPayment = false
    } else if (billing_status === 'trialing') {
      // Still in trial period
      requiresPayment = trialDaysLeft === 0
    } else {
      // past_due, canceled, incomplete, or no trial_end set
      requiresPayment = true
    }

    return {
      requiresPayment,
      isTrialing,
      trialDaysLeft,
      billingStatus: billing_status,
      trialEndDate,
    }
  }, [parent])
}

