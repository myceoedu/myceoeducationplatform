import { create } from 'zustand'
import { supabase } from '../lib/supabase'
import type { User } from '@supabase/supabase-js'
import type { UserRole } from '../lib/supabase'

interface AuthState {
  user: User | null
  role: UserRole | null
  isLoading: boolean
  isAuthenticated: boolean
  
  // Actions
  login: (email: string, password: string) => Promise<void>
  logout: () => Promise<void>
  checkAuth: () => Promise<void>
  updateLastLogin: () => Promise<void>
}

export const useAuthStore = create<AuthState>((set, get) => ({
  user: null,
  role: null,
  isLoading: true,
  isAuthenticated: false,

  login: async (email: string, password: string) => {
    try {
      // Sign in with Supabase Auth
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      })

      if (error) throw error

      if (!data.user) {
        throw new Error('No user returned from login')
      }

      // Fetch user role from users table
      const { data: userData, error: userError } = await supabase
        .from('users')
        .select('role, id')
        .eq('id', data.user.id)
        .single()

      if (userError) throw userError

      set({
        user: data.user,
        role: userData.role,
        isAuthenticated: true,
        isLoading: false,
      })

      // Update last login
      await get().updateLastLogin()
    } catch (error) {
      set({ isLoading: false })
      throw error
    }
  },

  logout: async () => {
    try {
      const { error } = await supabase.auth.signOut()
      if (error) throw error

      set({
        user: null,
        role: null,
        isAuthenticated: false,
        isLoading: false,
      })
    } catch (error) {
      console.error('Logout error:', error)
      throw error
    }
  },

  checkAuth: async () => {
    try {
      set({ isLoading: true })
      
      const { data: { session }, error } = await supabase.auth.getSession()

      if (error) throw error

      if (session?.user) {
        // Fetch user role
        const { data: userData, error: userError } = await supabase
          .from('users')
          .select('role')
          .eq('id', session.user.id)
          .single()

        if (userError) throw userError

        set({
          user: session.user,
          role: userData.role,
          isAuthenticated: true,
          isLoading: false,
        })
      } else {
        set({
          user: null,
          role: null,
          isAuthenticated: false,
          isLoading: false,
        })
      }
    } catch (error) {
      console.error('Check auth error:', error)
      set({
        user: null,
        role: null,
        isAuthenticated: false,
        isLoading: false,
      })
    }
  },

  updateLastLogin: async () => {
    const { user } = get()
    if (!user) return

    try {
      await supabase
        .from('users')
        .update({ last_login: new Date().toISOString() })
        .eq('id', user.id)
    } catch (error) {
      console.error('Update last login error:', error)
    }
  },
}))

// Initialize auth check on app load
useAuthStore.getState().checkAuth()

