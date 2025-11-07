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
      console.log('AuthStore: Starting login for:', email)
      
      // Sign in with Supabase Auth
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      })
      
      console.log('AuthStore: signInWithPassword response:', { data, error })

      if (error) {
        console.error('AuthStore: Login error from Supabase:', error)
        
        // Categorize and provide user-friendly error messages
        if (error.status === 429 || error.message?.includes('429')) {
          throw new Error('Too many login attempts. Please wait 5 minutes and try again.')
        }
        
        if (error.message?.includes('Invalid login credentials') || error.message?.includes('Invalid')) {
          throw new Error('Invalid email or password. Please try again.')
        }
        
        if (error.message?.includes('Email not confirmed')) {
          throw new Error('Please verify your email address before logging in. Check your inbox for the confirmation link.')
        }
        
        if (error.message?.includes('network') || error.name === 'NetworkError') {
          throw new Error('Connection lost. Please check your internet and try again.')
        }
        
        if (error.message?.includes('policy') || error.message?.includes('RLS')) {
          throw new Error('Database permission issue. Please contact support.')
        }
        
        // Generic error with original message
        throw new Error(error.message || 'Login failed. Please try again.')
      }

      if (!data.user) {
        throw new Error('No user returned from login')
      }

      console.log('AuthStore: User authenticated, fetching role...')

      // Fetch user role from users table
      // Note: The handle_new_user() trigger should have auto-created this record
      const { data: userData, error: userError } = await supabase
        .from('users')
        .select('*')
        .eq('id', data.user.id)
        .maybeSingle()

      console.log('AuthStore: User data fetch result:', { userData, userError })

      // If there's an error fetching user data, throw it
      if (userError) {
        console.error('AuthStore: Error fetching user record:', userError)
        throw new Error('Unable to fetch user data. Please try again or contact support.')
      }
      
      let userTyped: UserRow
      
      // If user not found in users table, the trigger might not have fired
      // This shouldn't happen in normal flow, but handle it gracefully
      if (!userData) {
        console.log('AuthStore: User record not found - trigger may not have fired')
        
        // Sign out and ask user to retry or contact support
        await supabase.auth.signOut()
        throw new Error('Your account setup is incomplete. Please try logging in again or contact support if the issue persists.')
      }
      
      userTyped = userData as UserRow
      console.log('AuthStore: User record found with role:', userTyped.role)
      
      // If parent role, ensure parent record exists
      if (userTyped.role === 'parent') {
        const { data: parentData, error: parentCheckError } = await supabase
          .from('parents')
          .select('*')
          .eq('user_id', data.user.id)
          .maybeSingle()
        
        // Create parent record if it doesn't exist
        if (!parentData && !parentCheckError) {
          console.log('AuthStore: Parent record not found, creating it...')
          
          const trialEndDate = new Date()
          trialEndDate.setDate(trialEndDate.getDate() + 14) // 14-day trial
          
          const { error: parentError } = await supabase
            .from('parents')
            .insert({
              user_id: data.user.id,
              plan: 'standard',
              billing_status: 'trialing',
              trial_end: trialEndDate.toISOString()
            })
          
          if (parentError) {
            console.error('AuthStore: Error creating parent record:', parentError)
            // Don't throw - user record exists, parent record can be created later
          } else {
            console.log('AuthStore: Parent record created with trial')
          }
        }
      }

      set({
        user: data.user,
        role: userTyped.role,
        isAuthenticated: true,
        isLoading: false,
      })

      console.log('AuthStore: Login complete, role:', userTyped.role)

      // Update last login
      await get().updateLastLogin()
    } catch (error) {
      console.error('AuthStore: Login failed:', error)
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

      // Clear all role-specific store data
      const { useParentStore } = await import('./parentStore')
      const { useChildStore } = await import('./childStore')
      const { useAnalyticsStore } = await import('./analyticsStore')
      
      useParentStore.getState().reset()
      useChildStore.getState().reset()
      useAnalyticsStore.getState().reset()
      
      // Clear child localStorage session
      localStorage.removeItem('child_session')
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
          .maybeSingle()

        // If user not found in users table, they might be using child login
        if (userError || !userData) {
          // Silently sign out invalid session to prevent repeated checks
          await supabase.auth.signOut()
          set({
            user: null,
            role: null,
            isAuthenticated: false,
            isLoading: false,
          })
          return
        }
        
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

// Note: checkAuth is NOT called automatically to avoid navigation chain warnings
// ProtectedRoute will handle auth checking when needed

