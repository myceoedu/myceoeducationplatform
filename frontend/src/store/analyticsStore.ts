import { create } from 'zustand'
import { supabase } from '../lib/supabase'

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
}

export const useAnalyticsStore = create<AnalyticsState>((set, get) => ({
  revenueMetrics: null,
  userMetrics: null,
  contentMetrics: null,
  isLoading: false,
  error: null,

  fetchRevenueMetrics: async (startDate?: string, endDate?: string) => {
    set({ isLoading: true, error: null })
    try {
      // Fetch all subscriptions
      const { data: subscriptions, error: subsError } = await supabase
        .from('subscriptions')
        .select('plan, status, created_at')

      if (subsError) throw subsError

      const { data: parents, error: parentsError } = await supabase
        .from('parents')
        .select('billing_status, plan, created_at')

      if (parentsError) throw parentsError

      // Calculate metrics
      const activeSubscriptions = subscriptions?.filter(s => s.status === 'active').length || 0
      const trialSubscriptions = parents?.filter(p => p.billing_status === 'trial').length || 0
      const totalSubscriptions = parents?.length || 0

      // Simple MRR calculation (would need pricing data in real implementation)
      const planPrices: Record<string, number> = {
        basic: 20,
        standard: 40,
        premium: 80,
      }

      const mrr = parents
        ?.filter(p => p.billing_status === 'active')
        .reduce((sum, p) => sum + (planPrices[p.plan] || 0), 0) || 0

      // Calculate churn rate (simplified)
      const churnRate = totalSubscriptions > 0 
        ? ((totalSubscriptions - activeSubscriptions) / totalSubscriptions) * 100
        : 0

      // Calculate trial conversion rate
      const convertedTrials = parents?.filter(p => 
        p.billing_status === 'active' && p.created_at
      ).length || 0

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
      // Fetch parent count
      const { count: parentCount, error: parentError } = await supabase
        .from('parents')
        .select('*', { count: 'exact', head: true })

      if (parentError) throw parentError

      // Fetch children counts
      const { data: childrenData, error: childrenError } = await supabase
        .from('children')
        .select('id, active, created_at')

      if (childrenError) throw childrenError

      const totalChildren = childrenData?.length || 0
      const activeChildren = childrenData?.filter(c => c.active).length || 0

      // Fetch activity for DAU/WAU/MAU calculations
      const now = new Date()
      const oneDayAgo = new Date(now.getTime() - 24 * 60 * 60 * 1000)
      const oneWeekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000)
      const oneMonthAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000)

      const { data: dailyActivity } = await supabase
        .from('activities')
        .select('child_id')
        .gte('completed_at', oneDayAgo.toISOString())

      const { data: weeklyActivity } = await supabase
        .from('activities')
        .select('child_id')
        .gte('completed_at', oneWeekAgo.toISOString())

      const { data: monthlyActivity } = await supabase
        .from('activities')
        .select('child_id')
        .gte('completed_at', oneMonthAgo.toISOString())

      // Get unique child IDs
      const uniqueDaily = new Set(dailyActivity?.map(a => a.child_id)).size
      const uniqueWeekly = new Set(weeklyActivity?.map(a => a.child_id)).size
      const uniqueMonthly = new Set(monthlyActivity?.map(a => a.child_id)).size

      const metrics: UserMetrics = {
        totalParents: parentCount || 0,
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
      // Fetch module counts
      const { data: modules, error: moduleError } = await supabase
        .from('modules')
        .select('id, title, published')

      if (moduleError) throw moduleError

      const totalModules = modules?.length || 0
      const publishedModules = modules?.filter(m => m.published).length || 0

      // Fetch lesson count
      const { count: lessonCount, error: lessonError } = await supabase
        .from('lessons')
        .select('*', { count: 'exact', head: true })

      if (lessonError) throw lessonError

      // Fetch module completions
      const { data: completions, error: completionError } = await supabase
        .from('activities')
        .select('module_id, child_id')
        .eq('type', 'module_complete')

      if (completionError) throw completionError

      // Calculate completion rate
      const totalPossibleCompletions = publishedModules * (modules?.length || 1)
      const averageCompletionRate = totalPossibleCompletions > 0
        ? ((completions?.length || 0) / totalPossibleCompletions) * 100
        : 0

      // Find popular modules
      const moduleCompletions: Record<string, number> = {}
      completions?.forEach(c => {
        if (c.module_id) {
          moduleCompletions[c.module_id] = (moduleCompletions[c.module_id] || 0) + 1
        }
      })

      const popularModules = Object.entries(moduleCompletions)
        .map(([id, completions]) => ({
          id,
          title: modules?.find(m => m.id === id)?.title || 'Unknown',
          completions,
        }))
        .sort((a, b) => b.completions - a.completions)
        .slice(0, 5)

      const metrics: ContentMetrics = {
        totalModules,
        publishedModules,
        totalLessons: lessonCount || 0,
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
}))

