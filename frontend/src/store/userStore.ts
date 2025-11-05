import { create } from 'zustand'
import { supabase } from '../lib/supabase'
import type { Database } from '../lib/supabase'

type Parent = Database['public']['Tables']['parents']['Row']
type Child = Database['public']['Tables']['children']['Row']
type User = Database['public']['Tables']['users']['Row']

export interface ParentWithUser extends Parent {
  user: User
  children?: Child[]
  subscription?: {
    plan: string
    status: string
    current_period_end: string
  }
}

interface UserState {
  parents: ParentWithUser[]
  children: Child[]
  currentParent: ParentWithUser | null
  isLoading: boolean
  error: string | null

  // Actions
  fetchParents: (filters?: {
    plan?: string
    billing_status?: string
    search?: string
  }) => Promise<void>
  fetchParent: (id: string) => Promise<void>
  fetchChildren: (parentId?: string) => Promise<void>
  updateParent: (id: string, data: Partial<Parent>) => Promise<void>
  deactivateUser: (userId: string) => Promise<void>
  extendTrial: (parentId: string, days: number) => Promise<void>
}

export const useUserStore = create<UserState>((set, get) => ({
  parents: [],
  children: [],
  currentParent: null,
  isLoading: false,
  error: null,

  fetchParents: async (filters = {}) => {
    set({ isLoading: true, error: null })
    try {
      let query = supabase
        .from('parents')
        .select(`
          *,
          user:users(*),
          children:children(count)
        `)

      // Apply filters
      if (filters.plan) {
        query = query.eq('plan', filters.plan)
      }
      if (filters.billing_status) {
        query = query.eq('billing_status', filters.billing_status)
      }

      const { data, error } = await query.order('created_at', { ascending: false })

      if (error) throw error

      // Filter by search if provided
      let filteredData = data || []
      if (filters.search && data) {
        const searchLower = filters.search.toLowerCase()
        filteredData = data.filter((parent: ParentWithUser) => 
          parent.user?.email?.toLowerCase().includes(searchLower)
        )
      }

      set({ parents: filteredData as ParentWithUser[], isLoading: false })
    } catch (error) {
      console.error('Fetch parents error:', error)
      set({ 
        error: error instanceof Error ? error.message : 'Failed to fetch parents',
        isLoading: false 
      })
    }
  },

  fetchParent: async (id: string) => {
    set({ isLoading: true, error: null })
    try {
      const { data: parentData, error: parentError } = await supabase
        .from('parents')
        .select(`
          *,
          user:users(*)
        `)
        .eq('id', id)
        .single()

      if (parentError) throw parentError

      // Fetch children
      const { data: childrenData, error: childrenError } = await supabase
        .from('children')
        .select('*')
        .eq('parent_id', id)

      if (childrenError) throw childrenError

      // Fetch active subscription
      const { data: subscriptionData } = await supabase
        .from('subscriptions')
        .select('plan, status, current_period_end')
        .eq('parent_id', id)
        .eq('status', 'active')
        .order('created_at', { ascending: false })
        .limit(1)
        .single()

      const parentWithDetails: ParentWithUser = {
        ...parentData,
        children: childrenData || [],
        subscription: subscriptionData || undefined,
      }

      set({ currentParent: parentWithDetails, isLoading: false })
    } catch (error) {
      console.error('Fetch parent error:', error)
      set({ 
        error: error instanceof Error ? error.message : 'Failed to fetch parent',
        isLoading: false 
      })
    }
  },

  fetchChildren: async (parentId?: string) => {
    set({ isLoading: true, error: null })
    try {
      let query = supabase
        .from('children')
        .select('*')

      if (parentId) {
        query = query.eq('parent_id', parentId)
      }

      const { data, error } = await query.order('created_at', { ascending: false })

      if (error) throw error

      set({ children: data || [], isLoading: false })
    } catch (error) {
      console.error('Fetch children error:', error)
      set({ 
        error: error instanceof Error ? error.message : 'Failed to fetch children',
        isLoading: false 
      })
    }
  },

  updateParent: async (id: string, data: Partial<Parent>) => {
    set({ isLoading: true, error: null })
    try {
      const { error } = await supabase
        .from('parents')
        .update(data)
        .eq('id', id)

      if (error) throw error

      // Refresh parent data
      await get().fetchParent(id)
      await get().fetchParents()

      set({ isLoading: false })
    } catch (error) {
      console.error('Update parent error:', error)
      set({ 
        error: error instanceof Error ? error.message : 'Failed to update parent',
        isLoading: false 
      })
      throw error
    }
  },

  deactivateUser: async (userId: string) => {
    set({ isLoading: true, error: null })
    try {
      // Find parent by user_id
      const { data: parentData, error: parentError } = await supabase
        .from('parents')
        .select('id')
        .eq('user_id', userId)
        .single()

      if (parentError) throw parentError

      // Deactivate all children
      const { error: childrenError } = await supabase
        .from('children')
        .update({ active: false })
        .eq('parent_id', parentData.id)

      if (childrenError) throw childrenError

      // Update parent billing status
      await get().updateParent(parentData.id, {
        billing_status: 'canceled',
      })

      set({ isLoading: false })
    } catch (error) {
      console.error('Deactivate user error:', error)
      set({ 
        error: error instanceof Error ? error.message : 'Failed to deactivate user',
        isLoading: false 
      })
      throw error
    }
  },

  extendTrial: async (parentId: string, days: number) => {
    set({ isLoading: true, error: null })
    try {
      const { data: parentData, error: parentError } = await supabase
        .from('parents')
        .select('trial_end')
        .eq('id', parentId)
        .single()

      if (parentError) throw parentError

      // Calculate new trial end date
      const currentTrialEnd = parentData.trial_end 
        ? new Date(parentData.trial_end) 
        : new Date()
      
      const newTrialEnd = new Date(currentTrialEnd)
      newTrialEnd.setDate(newTrialEnd.getDate() + days)

      await get().updateParent(parentId, {
        trial_end: newTrialEnd.toISOString(),
      })

      set({ isLoading: false })
    } catch (error) {
      console.error('Extend trial error:', error)
      set({ 
        error: error instanceof Error ? error.message : 'Failed to extend trial',
        isLoading: false 
      })
      throw error
    }
  },
}))

