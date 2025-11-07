import { create } from 'zustand'
import { supabase } from '../lib/supabase'
import type { Database } from '../lib/supabase'

type Subscription = Database['public']['Tables']['subscriptions']['Row']
type Parent = Database['public']['Tables']['parents']['Row']
type Child = Database['public']['Tables']['children']['Row']
type Activity = Database['public']['Tables']['activities']['Row']
type Module = Database['public']['Tables']['modules']['Row']

export interface RevenueMetrics {
  mrr: number
  totalSubscriptions: number
  activeSubscriptions: number
  trialSubscriptions: number
  churnRate: number
  trialConversionRate: number
}

export interface UserMetrics {
  totalParents: number
  totalChildren: number
  activeChildren: number
  dailyActiveUsers: number
  weeklyActiveUsers: number
  monthlyActiveUsers: number
}

export interface ContentMetrics {
  totalModules: number
  publishedModules: number
  totalLessons: number
  averageCompletionRate: number
  popularModules: {
    id: string
    title: string
    completions: number
  }[]
}

interface AnalyticsState {
  revenueMetrics: RevenueMetrics | null
  userMetrics: UserMetrics | null
  contentMetrics: ContentMetrics | null
  isLoading: boolean
  error: string | null

  // Actions
  fetchRevenueMetrics: (startDate?: string, endDate?: string) => Promise<void>
  fetchUserMetrics: () => Promise<void>
  fetchContentMetrics: () => Promise<void>
  fetchAllMetrics: () => Promise<void>
  reset: () => void
}

export const useAnalyticsStore = create<AnalyticsState>((set, get) => ({
  revenueMetrics: null,
  userMetrics: null,
  contentMetrics: null,
  isLoading: false,
  error: null,

  fetchRevenueMetrics: async () => {
    set({ isLoading: true, error: null })
    try {
      // Fetch data in parallel for faster loading
      const [subscriptionsResult, parentsResult] = await Promise.all([
        supabase.from('subscriptions').select('status'),
        supabase.from('parents').select('billing_status, plan, created_at')
      ])

      if (subscriptionsResult.error) throw subscriptionsResult.error
      if (parentsResult.error) throw parentsResult.error
      
      const subscriptionsTyped = subscriptionsResult.data as Subscription[] | null
      const parentsTyped = parentsResult.data as Parent[] | null

      // Calculate metrics
      const activeSubscriptions = (subscriptionsTyped || []).filter(s => s.status === 'active').length
      const trialSubscriptions = (parentsTyped || []).filter(p => p.billing_status === 'trial').length
      const totalSubscriptions = parentsTyped?.length || 0

      // Simple MRR calculation (would need pricing data in real implementation)
      const planPrices: Record<string, number> = {
        basic: 20,
        standard: 40,
        premium: 80,
      }

      const mrr = (parentsTyped || [])
        .filter(p => p.billing_status === 'active')
        .reduce((sum, p) => sum + (planPrices[p.plan] || 0), 0)

      // Calculate churn rate (simplified)
      const churnRate = totalSubscriptions > 0 
        ? ((totalSubscriptions - activeSubscriptions) / totalSubscriptions) * 100
        : 0

      // Calculate trial conversion rate
      const convertedTrials = (parentsTyped || []).filter(p => 
        p.billing_status === 'active' && p.created_at
      ).length

      const trialConversionRate = totalSubscriptions > 0
        ? (convertedTrials / totalSubscriptions) * 100
        : 0

      const metrics: RevenueMetrics = {
        mrr,
        totalSubscriptions,
        activeSubscriptions,
        trialSubscriptions,
        churnRate,
        trialConversionRate,
      }

      set({ revenueMetrics: metrics, isLoading: false })
    } catch (error) {
      console.error('Fetch revenue metrics error:', error)
      set({ 
        error: error instanceof Error ? error.message : 'Failed to fetch revenue metrics',
        isLoading: false 
      })
    }
  },

  fetchUserMetrics: async () => {
    set({ isLoading: true, error: null })
    try {
      // Calculate date ranges
      const now = new Date()
      const oneDayAgo = new Date(now.getTime() - 24 * 60 * 60 * 1000)
      const oneWeekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000)
      const oneMonthAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000)

      // Fetch all data in parallel for MUCH faster loading
      const [
        parentCountResult,
        childrenDataResult,
        dailyActivityResult,
        weeklyActivityResult,
        monthlyActivityResult
      ] = await Promise.all([
        supabase.from('parents').select('*', { count: 'exact', head: true }),
        supabase.from('children').select('id, active'),  // Only fetch needed columns
        supabase.from('activities').select('child_id').gte('completed_at', oneDayAgo.toISOString()),
        supabase.from('activities').select('child_id').gte('completed_at', oneWeekAgo.toISOString()),
        supabase.from('activities').select('child_id').gte('completed_at', oneMonthAgo.toISOString())
      ])

      if (parentCountResult.error) throw parentCountResult.error
      if (childrenDataResult.error) throw childrenDataResult.error
      
      const childrenTyped = childrenDataResult.data as Child[] | null
      const dailyActivityTyped = dailyActivityResult.data as Activity[] | null
      const weeklyActivityTyped = weeklyActivityResult.data as Activity[] | null
      const monthlyActivityTyped = monthlyActivityResult.data as Activity[] | null

      const totalChildren = (childrenTyped || []).length
      const activeChildren = (childrenTyped || []).filter(c => c.active).length

      // Get unique child IDs
      const uniqueDaily = new Set((dailyActivityTyped || []).map(a => a.child_id)).size
      const uniqueWeekly = new Set((weeklyActivityTyped || []).map(a => a.child_id)).size
      const uniqueMonthly = new Set((monthlyActivityTyped || []).map(a => a.child_id)).size

      const metrics: UserMetrics = {
        totalParents: parentCountResult.count || 0,
        totalChildren,
        activeChildren,
        dailyActiveUsers: uniqueDaily,
        weeklyActiveUsers: uniqueWeekly,
        monthlyActiveUsers: uniqueMonthly,
      }

      set({ userMetrics: metrics, isLoading: false })
    } catch (error) {
      console.error('Fetch user metrics error:', error)
      set({ 
        error: error instanceof Error ? error.message : 'Failed to fetch user metrics',
        isLoading: false 
      })
    }
  },

  fetchContentMetrics: async () => {
    set({ isLoading: true, error: null })
    try {
      // Fetch all content data in parallel for faster loading
      const [modulesResult, lessonCountResult, completionsResult] = await Promise.all([
        supabase.from('modules').select('id, title, published'),
        supabase.from('lessons').select('*', { count: 'exact', head: true }),
        supabase.from('activities').select('module_id').eq('type', 'module_complete')
      ])

      if (modulesResult.error) throw modulesResult.error
      if (lessonCountResult.error) throw lessonCountResult.error
      if (completionsResult.error) throw completionsResult.error
      
      const modulesTyped = modulesResult.data as Module[] | null
      const completionsTyped = completionsResult.data as Activity[] | null

      const totalModules = (modulesTyped || []).length
      const publishedModules = (modulesTyped || []).filter(m => m.published).length

      // Calculate completion rate
      const totalPossibleCompletions = publishedModules * ((modulesTyped || []).length || 1)
      const averageCompletionRate = totalPossibleCompletions > 0
        ? (((completionsTyped || []).length) / totalPossibleCompletions) * 100
        : 0

      // Find popular modules
      const moduleCompletions: Record<string, number> = {}
      ;(completionsTyped || []).forEach(c => {
        if (c.module_id) {
          moduleCompletions[c.module_id] = (moduleCompletions[c.module_id] || 0) + 1
        }
      })

      const popularModules = Object.entries(moduleCompletions)
        .map(([id, completions]) => ({
          id,
          title: (modulesTyped || []).find(m => m.id === id)?.title || 'Unknown',
          completions,
        }))
        .sort((a, b) => b.completions - a.completions)
        .slice(0, 5)

      const metrics: ContentMetrics = {
        totalModules,
        publishedModules,
        totalLessons: lessonCountResult.count || 0,
        averageCompletionRate,
        popularModules,
      }

      set({ contentMetrics: metrics, isLoading: false })
    } catch (error) {
      console.error('Fetch content metrics error:', error)
      set({ 
        error: error instanceof Error ? error.message : 'Failed to fetch content metrics',
        isLoading: false 
      })
    }
  },

  fetchAllMetrics: async () => {
    set({ isLoading: true, error: null })
    try {
      await Promise.all([
        get().fetchRevenueMetrics(),
        get().fetchUserMetrics(),
        get().fetchContentMetrics(),
      ])
      set({ isLoading: false })
    } catch (error) {
      console.error('Fetch all metrics error:', error)
      set({ 
        error: error instanceof Error ? error.message : 'Failed to fetch metrics',
        isLoading: false 
      })
    }
  },

  reset: () => {
    set({
      revenueMetrics: null,
      userMetrics: null,
      contentMetrics: null,
      isLoading: false,
      error: null
    })
  }
}))

