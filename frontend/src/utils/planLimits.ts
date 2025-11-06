/**
 * Subscription Plan Configuration
 * 
 * Defines limits and features for each subscription tier
 */

export type PlanType = 'basic' | 'standard' | 'premium'

export interface PlanConfig {
  name: string
  childLimit: number
  price: {
    monthly: number
    annual: number
  }
  features: string[]
}

export const PLAN_LIMITS: Record<PlanType, PlanConfig> = {
  basic: {
    name: 'Basic',
    childLimit: 1,
    price: {
      monthly: 9.99,
      annual: 99.99
    },
    features: [
      '1 child account',
      'Access to all learning modules',
      'Progress tracking',
      'Basic achievements',
      'Email support'
    ]
  },
  standard: {
    name: 'Standard',
    childLimit: 5,
    price: {
      monthly: 19.99,
      annual: 199.99
    },
    features: [
      'Up to 5 children',
      'Access to all learning modules',
      'Progress tracking',
      'All achievements & badges',
      'Company builder tool',
      'Priority email support',
      'Weekly progress reports'
    ]
  },
  premium: {
    name: 'Premium',
    childLimit: 99,
    price: {
      monthly: 29.99,
      annual: 299.99
    },
    features: [
      '99+ children (unlimited)',
      'Access to all learning modules',
      'Advanced progress analytics',
      'All achievements & badges',
      'Company builder tool',
      'Priority support (24-hour response)',
      'Daily progress reports',
      'Downloadable certificates',
      'Early access to new content'
    ]
  }
}

/**
 * Get the child limit for a specific plan
 */
export function getChildLimit(plan: PlanType): number {
  return PLAN_LIMITS[plan].childLimit
}

/**
 * Check if adding another child would exceed the plan limit
 */
export function canAddChild(plan: PlanType, currentChildCount: number): boolean {
  const limit = getChildLimit(plan)
  return currentChildCount < limit
}

/**
 * Get remaining child slots for a plan
 */
export function getRemainingSlots(plan: PlanType, currentChildCount: number): number {
  const limit = getChildLimit(plan)
  return Math.max(0, limit - currentChildCount)
}

/**
 * Get plan configuration
 */
export function getPlanConfig(plan: PlanType): PlanConfig {
  return PLAN_LIMITS[plan]
}

/**
 * Get upgrade suggestion if plan limit is reached
 */
export function getUpgradeSuggestion(currentPlan: PlanType): PlanType | null {
  switch (currentPlan) {
    case 'basic':
      return 'standard'
    case 'standard':
      return 'premium'
    case 'premium':
      return null // Already at highest tier
    default:
      return null
  }
}

/**
 * Get display text for child limit (shows "Unlimited" for Premium)
 */
export function getChildLimitDisplay(plan: PlanType): string {
  if (plan === 'premium') {
    return 'Unlimited'
  }
  return getChildLimit(plan).toString()
}

