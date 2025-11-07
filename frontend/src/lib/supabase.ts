import { createClient } from '@supabase/supabase-js'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY

if (!supabaseUrl || !supabaseAnonKey) {
  console.error('Missing Supabase environment variables:', {
    url: supabaseUrl ? 'SET' : 'MISSING',
    key: supabaseAnonKey ? 'SET' : 'MISSING'
  })
  throw new Error('Missing Supabase environment variables. Please ensure VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY are set in your .env.local file.')
}

// Database Types
export type UserRole = 'parent' | 'admin'
export type PlanType = 'basic' | 'standard' | 'premium'
export type BillingStatus = 'trialing' | 'active' | 'past_due' | 'canceled' | 'incomplete'
export type GenderType = 'male' | 'female' | 'other' | 'prefer_not_to_say'
export type DifficultyLevel = 'beginner' | 'intermediate' | 'advanced'
export type LessonType = 'video' | 'text' | 'quiz' | 'activity'
export type ActivityType = 'module_start' | 'lesson_complete' | 'quiz_attempt' | 'module_complete'
export type AchievementCategory = 'milestone' | 'performance' | 'company' | 'engagement'
export type RarityLevel = 'common' | 'rare' | 'epic' | 'legendary'
export type SubscriptionStatus = 'trialing' | 'active' | 'past_due' | 'canceled' | 'incomplete'

export interface Database {
  public: {
    Tables: {
      users: {
        Row: {
          id: string
          email: string
          password_hash: string
          role: UserRole
          email_verified: boolean
          created_at: string
          last_login: string | null
        }
        Insert: {
          id?: string
          email: string
          password_hash: string
          role?: UserRole
          email_verified?: boolean
          created_at?: string
          last_login?: string | null
        }
        Update: {
          id?: string
          email?: string
          password_hash?: string
          role?: UserRole
          email_verified?: boolean
          created_at?: string
          last_login?: string | null
        }
      }
      parents: {
        Row: {
          id: string
          user_id: string
          stripe_customer_id: string | null
          stripe_subscription_id: string | null
          plan: PlanType
          billing_status: BillingStatus
          trial_end: string | null
          subscription_end: string | null
          created_at: string
          updated_at: string | null
        }
        Insert: {
          id?: string
          user_id: string
          stripe_customer_id?: string | null
          stripe_subscription_id?: string | null
          plan?: PlanType
          billing_status?: BillingStatus
          trial_end?: string | null
          subscription_end?: string | null
          created_at?: string
          updated_at?: string | null
        }
        Update: {
          id?: string
          user_id?: string
          stripe_customer_id?: string | null
          stripe_subscription_id?: string | null
          plan?: PlanType
          billing_status?: BillingStatus
          trial_end?: string | null
          subscription_end?: string | null
          created_at?: string
          updated_at?: string | null
        }
      }
      children: {
        Row: {
          id: string
          parent_id: string
          name: string
          age: number
          gender: GenderType | null
          profile_pic_url: string | null
          code: string
          active: boolean
          total_xp: number
          created_at: string
        }
        Insert: {
          id?: string
          parent_id: string
          name: string
          age: number
          gender?: GenderType | null
          profile_pic_url?: string | null
          code: string
          active?: boolean
          total_xp?: number
          created_at?: string
        }
        Update: {
          id?: string
          parent_id?: string
          name?: string
          age?: number
          gender?: GenderType | null
          profile_pic_url?: string | null
          code?: string
          active?: boolean
          total_xp?: number
          created_at?: string
        }
      }
      modules: {
        Row: {
          id: string
          title: string
          description: string | null
          track: string
          order: number
          xp: number
          difficulty: DifficultyLevel
          prerequisites: string[]
          published: boolean
          published_at: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          title: string
          description?: string | null
          track: string
          order: number
          xp?: number
          difficulty?: DifficultyLevel
          prerequisites?: string[]
          published?: boolean
          published_at?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          title?: string
          description?: string | null
          track?: string
          order?: number
          xp?: number
          difficulty?: DifficultyLevel
          prerequisites?: string[]
          published?: boolean
          published_at?: string | null
          created_at?: string
          updated_at?: string
        }
      }
      lessons: {
        Row: {
          id: string
          module_id: string
          title: string
          type: LessonType
          content_url: string | null
          content: string | null
          duration: number | null
          order: number
          created_at: string
        }
        Insert: {
          id?: string
          module_id: string
          title: string
          type: LessonType
          content_url?: string | null
          content?: string | null
          duration?: number | null
          order: number
          created_at?: string
        }
        Update: {
          id?: string
          module_id?: string
          title?: string
          type?: LessonType
          content_url?: string | null
          content?: string | null
          duration?: number | null
          order?: number
          created_at?: string
        }
      }
      activities: {
        Row: {
          id: string
          child_id: string
          module_id: string | null
          lesson_id: string | null
          type: ActivityType
          payload: Record<string, unknown> | null
          result: Record<string, unknown> | null
          points: number
          completed_at: string
        }
        Insert: {
          id?: string
          child_id: string
          module_id?: string | null
          lesson_id?: string | null
          type: ActivityType
          payload?: Record<string, unknown> | null
          result?: Record<string, unknown> | null
          points?: number
          completed_at?: string
        }
        Update: {
          id?: string
          child_id?: string
          module_id?: string | null
          lesson_id?: string | null
          type?: ActivityType
          payload?: Record<string, unknown> | null
          result?: Record<string, unknown> | null
          points?: number
          completed_at?: string
        }
      }
      achievements: {
        Row: {
          id: string
          name: string
          description: string
          category: AchievementCategory
          criteria: Record<string, unknown>
          icon_url: string | null
          rarity: RarityLevel
          xp_bonus: number
          created_at: string
        }
        Insert: {
          id?: string
          name: string
          description: string
          category: AchievementCategory
          criteria: Record<string, unknown>
          icon_url?: string | null
          rarity?: RarityLevel
          xp_bonus?: number
          created_at?: string
        }
        Update: {
          id?: string
          name?: string
          description?: string
          category?: AchievementCategory
          criteria?: Record<string, unknown>
          icon_url?: string | null
          rarity?: RarityLevel
          xp_bonus?: number
          created_at?: string
        }
      }
      child_achievements: {
        Row: {
          id: string
          child_id: string
          achievement_id: string
          awarded_at: string
        }
        Insert: {
          id?: string
          child_id: string
          achievement_id: string
          awarded_at?: string
        }
        Update: {
          id?: string
          child_id?: string
          achievement_id?: string
          awarded_at?: string
        }
      }
      companies: {
        Row: {
          id: string
          child_id: string
          name: string
          product: string | null
          logo_url: string | null
          capital: number
          revenue: number
          expenses: number
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          child_id: string
          name: string
          product?: string | null
          logo_url?: string | null
          capital?: number
          revenue?: number
          expenses?: number
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          child_id?: string
          name?: string
          product?: string | null
          logo_url?: string | null
          capital?: number
          revenue?: number
          expenses?: number
          created_at?: string
          updated_at?: string
        }
      }
      subscriptions: {
        Row: {
          id: string
          parent_id: string
          plan: PlanType
          stripe_subscription_id: string
          status: SubscriptionStatus
          current_period_start: string
          current_period_end: string
          cancel_at_period_end: boolean
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          parent_id: string
          plan: PlanType
          stripe_subscription_id: string
          status: SubscriptionStatus
          current_period_start: string
          current_period_end: string
          cancel_at_period_end?: boolean
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          parent_id?: string
          plan?: PlanType
          stripe_subscription_id?: string
          status?: SubscriptionStatus
          current_period_start?: string
          current_period_end?: string
          cancel_at_period_end?: boolean
          created_at?: string
          updated_at?: string
        }
      }
    }
  }
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
    storage: window.localStorage,
    storageKey: 'supabase.auth.token',
    detectSessionInUrl: true,
    flowType: 'pkce',
    // Prevent automatic background auth checks that trigger navigation warnings
    debug: false,
  },
  global: {
    headers: {
      'apikey': supabaseAnonKey,
      'Authorization': `Bearer ${supabaseAnonKey}`,
    }
  },
  // Reduce real-time subscriptions that might trigger background requests
  realtime: {
    params: {
      eventsPerSecond: 2
    }
  }
})