import { create } from 'zustand'
import { supabase } from '../lib/supabase'
import type { User } from '@supabase/supabase-js'
import type { UserRole, Database } from '../lib/supabase'

type UserRow = Database['public']['Tables']['users']['Row']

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

      if (error) {
        // Handle rate limit error
        if (error.status === 429) {
          throw new Error('Too many login attempts. Please wait a few minutes and try again.')
        }
        // Handle invalid credentials
        if (error.message.includes('Invalid login credentials')) {
          throw new Error('Invalid email or password. Please try again.')
        }
        throw error
      }

      if (!data.user) {
        throw new Error('No user returned from login')
      }

      // Fetch user role from users table
      const { data: userData, error: userError } = await supabase
        .from('users')
        .select('*')
        .eq('id', data.user.id)
        .single()

      if (userError) throw userError
      
      const userTyped = userData as UserRow

      set({
        user: data.user,
        role: userTyped.role,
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
          .select('*')
          .eq('id', session.user.id)
          .single()

        if (userError) throw userError
        
        const userTyped = userData as UserRow

        // Check if this is a new OAuth user (Google sign-in)
        if (userTyped.role === 'parent') {
          const { error: parentError } = await supabase
            .from('parents')
            .select('*')
            .eq('user_id', session.user.id)
            .single()

          // If parent record doesn't exist, create it
          if (parentError && parentError.code === 'PGRST116') {
            console.log('Creating parent record for OAuth user')
            
            // Check if this is from Google signup flow
            const isSignupFlow = localStorage.getItem('google_signup_flow') === 'true'
            const selectedPlan = localStorage.getItem('selected_plan') || 'standard'
            
            // Calculate trial end date (14 days from now)
            const trialEndDate = new Date()
            trialEndDate.setDate(trialEndDate.getDate() + 14)

            const { error: insertError } = await supabase
              .from('parents')
              .insert({
                user_id: session.user.id,
                plan: selectedPlan as 'basic' | 'standard' | 'premium',
                billing_status: 'trialing',
                trial_end: trialEndDate.toISOString()
              })

            if (insertError) {
              console.error('Error creating parent record:', insertError)
            } else if (isSignupFlow) {
              // Clear signup flow flags
              localStorage.removeItem('google_signup_flow')
              localStorage.removeItem('selected_plan')
              
              // Redirect to Stripe checkout if configured
              const { createCheckoutSession, isStripeConfigured } = await import('../lib/stripe')
              
              if (isStripeConfigured()) {
                try {
                  const checkoutUrl = await createCheckoutSession(
                    selectedPlan as 'basic' | 'standard' | 'premium',
                    session.user.id
                  )
                  window.location.href = checkoutUrl
                  return
                } catch (stripeError) {
                  console.error('Stripe checkout error:', stripeError)
                  // Continue to dashboard if Stripe fails
                }
              }
            }
          } else if (parentError) {
            throw parentError
          }
        }

        set({
          user: session.user,
          role: userTyped.role,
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
      // @ts-ignore - Supabase type inference issue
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

