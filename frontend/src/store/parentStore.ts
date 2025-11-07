import { create } from 'zustand'
import { supabase } from '../lib/supabase'
import { generateChildCode } from '../utils/childCodeGenerator'
import { canAddChild, getChildLimit, getRemainingSlots, getUpgradeSuggestion } from '../utils/planLimits'
import toast from 'react-hot-toast'

interface Parent {
  id: string
  user_id: string
  stripe_customer_id: string | null
  stripe_subscription_id: string | null
  plan: 'basic' | 'standard' | 'premium'
  billing_status: 'trialing' | 'active' | 'past_due' | 'canceled' | 'incomplete'
  trial_end: string | null
  subscription_end: string | null
  created_at: string
  updated_at: string | null
}

interface Child {
  id: string
  parent_id: string
  name: string
  age: number
  gender: 'male' | 'female' | null
  profile_pic_url: string | null
  code: string
  active: boolean
  total_xp: number
  created_at: string
}

interface Subscription {
  id: string
  parent_id: string
  plan: 'basic' | 'standard' | 'premium'
  stripe_subscription_id: string
  status: 'trialing' | 'active' | 'past_due' | 'canceled' | 'incomplete'
  current_period_start: string
  current_period_end: string
  cancel_at_period_end: boolean
  created_at: string
  updated_at: string
}

interface Activity {
  id: string
  child_id: string
  module_id: string | null
  lesson_id: string | null
  type: 'module_start' | 'lesson_complete' | 'quiz_attempt' | 'module_complete'
  payload: Record<string, unknown> | null
  result: Record<string, unknown> | null
  points: number
  completed_at: string
}

interface ChildProgress {
  completedModules: number
  totalModules: number
  percentage: number
  recentActivities: Activity[]
}

interface ParentStore {
  parent: Parent | null
  children: Child[]
  subscription: Subscription | null
  isLoading: boolean
  error: string | null
  
  // Actions
  fetchParentProfile: () => Promise<void>
  fetchChildren: () => Promise<Child[]>
  addChild: (childData: {
    name: string
    age: number
    gender?: 'male' | 'female' | null
    profile_pic_url?: string | null
  }) => Promise<Child>
  updateChild: (id: string, data: Partial<Child>) => Promise<Child>
  removeChild: (id: string) => Promise<void>
  fetchSubscription: () => Promise<Subscription | null>
  getChildProgress: (childId: string) => Promise<ChildProgress>
  getChildActivities: (childId: string, limit?: number) => Promise<Activity[]>
  clearError: () => void
  reset: () => void
}

export const useParentStore = create<ParentStore>((set, get) => ({
  parent: null,
  children: [],
  subscription: null,
  isLoading: false,
  error: null,

  clearError: () => set({ error: null }),

  fetchParentProfile: async () => {
    set({ isLoading: true, error: null })
    try {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) throw new Error('Not authenticated')

      const { data: parent, error } = await supabase
        .from('parents')
        .select('*')
        .eq('user_id', user.id)
        .single()

      if (error) throw error
      set({ parent, isLoading: false })
    } catch (error: any) {
      set({ error: error.message, isLoading: false })
      toast.error('Failed to load profile')
    }
  },

  fetchChildren: async () => {
    set({ isLoading: true, error: null })
    try {
      let parent = get().parent
      if (!parent) {
        await get().fetchParentProfile()
        parent = get().parent
      }

      // Guard against undefined parent_id
      if (!parent?.id) {
        console.warn('Parent profile not available, skipping children fetch')
        set({ children: [], isLoading: false })
        return []
      }

      const { data: children, error } = await supabase
        .from('children')
        .select('*')
        .eq('parent_id', parent.id)
        .eq('active', true)
        .order('created_at', { ascending: false })

      if (error) throw error
      set({ children: children || [], isLoading: false })
      return children || []
    } catch (error: any) {
      set({ error: error.message, isLoading: false })
      toast.error('Failed to load children')
      return []
    }
  },

  addChild: async (childData) => {
    set({ isLoading: true, error: null })
    try {
      const parent = get().parent
      if (!parent) throw new Error('Parent profile not loaded')

      const currentChildren = get().children
      const currentPlan = parent.plan

      // Check payment status first
      const isPaymentRequired = 
        parent.billing_status !== 'active' && 
        (!parent.trial_end || new Date(parent.trial_end) < new Date())

      if (isPaymentRequired) {
        set({ isLoading: false })
        toast.error('Please update your payment method to add children', { duration: 5000 })
        throw new Error('Payment required')
      }

      // Check plan limit before adding
      if (!canAddChild(currentPlan, currentChildren.length)) {
        const limit = getChildLimit(currentPlan)
        const upgradePlan = getUpgradeSuggestion(currentPlan)
        
        set({ isLoading: false })
        
        if (upgradePlan) {
          toast.error(
            `You've reached your plan limit of ${limit} ${limit === 1 ? 'child' : 'children'}. Upgrade to ${upgradePlan.charAt(0).toUpperCase() + upgradePlan.slice(1)} to add more!`,
            { duration: 5000 }
          )
        } else {
          toast.error(
            `You've reached the maximum limit of ${limit} children for your plan.`,
            { duration: 5000 }
          )
        }
        
        throw new Error('Plan limit reached')
      }

      // Generate unique code
      const code = await generateChildCode()

      const { data: child, error } = await supabase
        .from('children')
        .insert({
          parent_id: parent.id,
          name: childData.name,
          age: childData.age,
          gender: childData.gender || null,
          profile_pic_url: childData.profile_pic_url || null,
          code,
          active: true,
          total_xp: 0
        })
        .select()
        .single()

      if (error) throw error

      set(state => ({
        children: [child, ...state.children],
        isLoading: false
      }))
      
      const remaining = getRemainingSlots(currentPlan, currentChildren.length + 1)
      if (remaining > 0) {
        toast.success(`Child added successfully! (${remaining} ${remaining === 1 ? 'slot' : 'slots'} remaining)`)
      } else {
        toast.success('Child added successfully! You\'ve reached your plan limit.')
      }
      
      return child
    } catch (error: any) {
      set({ error: error.message, isLoading: false })
      if (error.message !== 'Plan limit reached' && error.message !== 'Payment required') {
        toast.error('Failed to add child')
      }
      throw error
    }
  },

  updateChild: async (id, data) => {
    set({ isLoading: true, error: null })
    try {
      const { data: child, error } = await supabase
        .from('children')
        .update(data)
        .eq('id', id)
        .select()
        .single()

      if (error) throw error

      set(state => ({
        children: state.children.map(c => c.id === id ? child : c),
        isLoading: false
      }))
      
      toast.success('Child updated successfully!')
      return child
    } catch (error: any) {
      set({ error: error.message, isLoading: false })
      toast.error('Failed to update child')
      throw error
    }
  },

  removeChild: async (id) => {
    set({ isLoading: true, error: null })
    try {
      // Soft delete by setting active to false
      const { error } = await supabase
        .from('children')
        .update({ active: false })
        .eq('id', id)

      if (error) throw error

      set(state => ({
        children: state.children.filter(c => c.id !== id),
        isLoading: false
      }))
      
      toast.success('Child removed successfully')
    } catch (error: any) {
      set({ error: error.message, isLoading: false })
      toast.error('Failed to remove child')
      throw error
    }
  },

  fetchSubscription: async () => {
    set({ isLoading: true, error: null })
    try {
      const parent = get().parent
      if (!parent) {
        await get().fetchParentProfile()
      }

      const parentId = get().parent?.id
      if (!parentId) {
        set({ subscription: null, isLoading: false })
        return null
      }

      const { data: subscriptions, error } = await supabase
        .from('subscriptions')
        .select('*')
        .eq('parent_id', parentId)
        .order('created_at', { ascending: false })
        .limit(1)

      // Ignore errors - subscription might not exist yet (trial users)
      if (error) {
        console.log('Subscription fetch error (this is normal for trial users):', error)
      }
      
      const subscription = subscriptions && subscriptions.length > 0 ? subscriptions[0] : null
      set({ subscription, isLoading: false })
      return subscription
    } catch (error: any) {
      console.log('Subscription fetch error:', error)
      set({ subscription: null, isLoading: false })
      return null
    }
  },

  getChildProgress: async (childId) => {
    try {
      // Get total published modules
      const { count: totalModules } = await supabase
        .from('modules')
        .select('*', { count: 'exact', head: true })
        .eq('published', true)

      // Get completed modules for this child
      const { data: completedActivities } = await supabase
        .from('activities')
        .select('module_id')
        .eq('child_id', childId)
        .eq('type', 'module_complete')

      const completedModules = completedActivities?.length || 0
      const percentage = totalModules ? Math.round((completedModules / totalModules) * 100) : 0

      // Get recent activities
      const { data: recentActivities } = await supabase
        .from('activities')
        .select('*')
        .eq('child_id', childId)
        .order('completed_at', { ascending: false })
        .limit(5)

      return {
        completedModules,
        totalModules: totalModules || 0,
        percentage,
        recentActivities: recentActivities || []
      }
    } catch (error: any) {
      toast.error('Failed to load progress')
      return {
        completedModules: 0,
        totalModules: 0,
        percentage: 0,
        recentActivities: []
      }
    }
  },

  getChildActivities: async (childId, limit = 10) => {
    try {
      const { data: activities, error } = await supabase
        .from('activities')
        .select('*')
        .eq('child_id', childId)
        .order('completed_at', { ascending: false })
        .limit(limit)

      if (error) throw error
      return activities || []
    } catch (error: any) {
      toast.error('Failed to load activities')
      return []
    }
  },

  reset: () => {
    set({
      parent: null,
      children: [],
      subscription: null,
      isLoading: false,
      error: null
    })
  }
}))

