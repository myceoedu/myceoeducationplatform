import { create } from 'zustand'
import { supabase } from '../lib/supabase'
import type { Database } from '../lib/supabase'
import toast from 'react-hot-toast'

type Child = Database['public']['Tables']['children']['Row']
type Company = Database['public']['Tables']['companies']['Row']
type Activity = Database['public']['Tables']['activities']['Row']
type Achievement = Database['public']['Tables']['achievements']['Row']
type ChildAchievement = Database['public']['Tables']['child_achievements']['Row']
type Module = Database['public']['Tables']['modules']['Row']
type Lesson = Database['public']['Tables']['lessons']['Row']

export interface ModuleWithLessons extends Module {
  lessons: Lesson[]
}

interface ChildProgress {
  completedModules: number
  totalModules: number
  percentage: number
}

interface ChildState {
  child: Child | null
  company: Company | null
  progress: ChildProgress
  achievements: Achievement[]
  earnedAchievements: ChildAchievement[]
  currentModule: ModuleWithLessons | null
  isAuthenticated: boolean
  isLoading: boolean
  error: string | null

  // Actions
  loginWithCode: (code: string) => Promise<void>
  logout: () => void
  fetchChildProfile: () => Promise<void>
  fetchProgress: () => Promise<ChildProgress>
  fetchCompany: () => Promise<void>
  createCompany: (data: { name: string; product: string; logoUrl?: string }) => Promise<void>
  updateCompany: (data: Partial<{ name: string; product: string; logoUrl: string }>) => Promise<void>
  fetchAchievements: () => Promise<void>
  fetchModule: (moduleId: string) => Promise<void>
  completeLesson: (lessonId: string, result?: any) => Promise<void>
  completeModule: (moduleId: string, quizScore: number) => Promise<{ xpEarned: number; newAchievements: string[] }>
  getCurrentStreak: () => Promise<number>
  reset: () => void
}

// XP Level thresholds based on context document
const XP_LEVELS = [
  { level: 1, xp: 0, title: 'Beginner Entrepreneur' },
  { level: 2, xp: 500, title: 'Junior Business Owner' },
  { level: 3, xp: 1500, title: 'Business Builder' },
  { level: 4, xp: 3000, title: 'Money Master' },
  { level: 5, xp: 5000, title: 'Young CEO' },
  { level: 6, xp: 10000, title: 'Startup Star' },
  { level: 7, xp: 20000, title: 'Business Expert' },
  { level: 8, xp: 50000, title: 'Entrepreneurship Legend' }
]

export function calculateLevel(totalXP: number): { level: number; title: string; currentLevelXP: number; nextLevelXP: number } {
  for (let i = XP_LEVELS.length - 1; i >= 0; i--) {
    if (totalXP >= XP_LEVELS[i].xp) {
      const nextLevel = XP_LEVELS[i + 1]
      return {
        level: XP_LEVELS[i].level,
        title: XP_LEVELS[i].title,
        currentLevelXP: XP_LEVELS[i].xp,
        nextLevelXP: nextLevel ? nextLevel.xp : XP_LEVELS[i].xp
      }
    }
  }
  return {
    level: 1,
    title: XP_LEVELS[0].title,
    currentLevelXP: 0,
    nextLevelXP: XP_LEVELS[1].xp
  }
}

export const useChildStore = create<ChildState>((set, get) => ({
  child: null,
  company: null,
  progress: { completedModules: 0, totalModules: 0, percentage: 0 },
  achievements: [],
  earnedAchievements: [],
  currentModule: null,
  isAuthenticated: false,
  isLoading: false,
  error: null,

  loginWithCode: async (code: string) => {
    set({ isLoading: true, error: null })
    try {
      // Validate and fetch child by code
      const { data: child, error: childError } = await supabase
        .from('children')
        .select('*')
        .eq('code', code.toUpperCase())
        .eq('active', true)
        .single()

      if (childError || !child) {
        throw new Error('Invalid code. Please check and try again!')
      }

      // Check parent subscription status
      const { data: parent, error: parentError } = await supabase
        .from('parents')
        .select('billing_status, trial_end')
        .eq('id', child.parent_id)
        .single()

      if (parentError || !parent) {
        throw new Error('Unable to verify subscription')
      }

      // Check if subscription is valid
      const isTrialActive = parent.trial_end && new Date(parent.trial_end) > new Date()
      const isSubscriptionActive = parent.billing_status === 'active' || parent.billing_status === 'trialing'

      if (!isTrialActive && !isSubscriptionActive) {
        throw new Error('This code is no longer active. Please ask your parent to renew the subscription.')
      }

      // Store child session
      localStorage.setItem('child_session', JSON.stringify({
        childId: child.id,
        code: child.code
      }))

      set({ child, isAuthenticated: true, isLoading: false })
      
      // Load additional data
      get().fetchProgress()
      get().fetchCompany()
      get().fetchAchievements()

      toast.success(`Welcome back, ${child.name}!`)
    } catch (error: any) {
      console.error('Login error:', error)
      set({ error: error.message, isLoading: false })
      toast.error(error.message || 'Failed to login')
      throw error
    }
  },

  logout: () => {
    localStorage.removeItem('child_session')
    get().reset()
    toast.success('Logged out successfully')
  },

  fetchChildProfile: async () => {
    const session = localStorage.getItem('child_session')
    if (!session) return

    try {
      const { childId } = JSON.parse(session)
      const { data: child, error } = await supabase
        .from('children')
        .select('*')
        .eq('id', childId)
        .single()

      if (error) throw error
      set({ child, isAuthenticated: true })
    } catch (error) {
      console.error('Fetch profile error:', error)
      localStorage.removeItem('child_session')
      set({ isAuthenticated: false })
    }
  },

  fetchProgress: async () => {
    const { child } = get()
    if (!child) return { completedModules: 0, totalModules: 0, percentage: 0 }

    try {
      // Get total published modules
      const { count: totalModules } = await supabase
        .from('modules')
        .select('*', { count: 'exact', head: true })
        .eq('published', true)

      // Get completed modules for this child
      const { data: activities } = await supabase
        .from('activities')
        .select('module_id')
        .eq('child_id', child.id)
        .eq('type', 'module_complete')

      const completedModules = activities?.length || 0
      const percentage = totalModules ? Math.round((completedModules / totalModules) * 100) : 0

      const progress = {
        completedModules,
        totalModules: totalModules || 0,
        percentage
      }

      set({ progress })
      return progress
    } catch (error) {
      console.error('Fetch progress error:', error)
      return { completedModules: 0, totalModules: 0, percentage: 0 }
    }
  },

  fetchCompany: async () => {
    const { child } = get()
    if (!child) return

    try {
      const { data: companies, error } = await supabase
        .from('companies')
        .select('*')
        .eq('child_id', child.id)
        .maybeSingle()

      if (error) {
        console.error('Fetch company error:', error)
        set({ company: null })
        return
      }
      
      set({ company: companies || null })
    } catch (error) {
      console.error('Fetch company error:', error)
      set({ company: null })
    }
  },

  createCompany: async (data) => {
    const { child } = get()
    if (!child) throw new Error('Not authenticated')

    set({ isLoading: true })
    try {
      const { data: company, error } = await supabase
        .from('companies')
        .insert({
          child_id: child.id,
          name: data.name,
          product: data.product,
          logo_url: data.logoUrl || null,
          capital: 1000,
          revenue: 0,
          expenses: 0
        })
        .select()
        .single()

      if (error) throw error
      set({ company, isLoading: false })
      toast.success('Company created!')
    } catch (error: any) {
      console.error('Create company error:', error)
      set({ isLoading: false })
      toast.error('Failed to create company')
      throw error
    }
  },

  updateCompany: async (data) => {
    const { company } = get()
    if (!company) throw new Error('No company found')

    set({ isLoading: true })
    try {
      const { data: updatedCompany, error } = await supabase
        .from('companies')
        .update(data)
        .eq('id', company.id)
        .select()
        .single()

      if (error) throw error
      set({ company: updatedCompany, isLoading: false })
      toast.success('Company updated!')
    } catch (error: any) {
      console.error('Update company error:', error)
      set({ isLoading: false })
      toast.error('Failed to update company')
      throw error
    }
  },

  fetchAchievements: async () => {
    const { child } = get()
    if (!child) return

    try {
      // Fetch all achievements
      const { data: achievements, error: achievementsError } = await supabase
        .from('achievements')
        .select('*')
        .order('rarity')

      if (achievementsError) throw achievementsError

      // Fetch earned achievements for this child
      const { data: earnedAchievements, error: earnedError } = await supabase
        .from('child_achievements')
        .select('*')
        .eq('child_id', child.id)

      if (earnedError) throw earnedError

      set({
        achievements: achievements || [],
        earnedAchievements: earnedAchievements || []
      })
    } catch (error) {
      console.error('Fetch achievements error:', error)
    }
  },

  fetchModule: async (moduleId: string) => {
    set({ isLoading: true })
    try {
      const { data: moduleData, error: moduleError } = await supabase
        .from('modules')
        .select('*')
        .eq('id', moduleId)
        .single()

      if (moduleError) throw moduleError

      const { data: lessonsData, error: lessonsError } = await supabase
        .from('lessons')
        .select('*')
        .eq('module_id', moduleId)
        .order('order', { ascending: true })

      if (lessonsError) throw lessonsError

      const currentModule: ModuleWithLessons = {
        ...moduleData,
        lessons: lessonsData || []
      }

      set({ currentModule, isLoading: false })
    } catch (error) {
      console.error('Fetch module error:', error)
      set({ isLoading: false })
      toast.error('Failed to load module')
    }
  },

  completeLesson: async (lessonId: string, result = null) => {
    const { child, currentModule } = get()
    if (!child || !currentModule) return

    try {
      const { error } = await supabase
        .from('activities')
        .insert({
          child_id: child.id,
          module_id: currentModule.id,
          lesson_id: lessonId,
          type: 'lesson_complete',
          result,
          points: 0
        })

      if (error) throw error
      toast.success('Lesson completed!')
    } catch (error) {
      console.error('Complete lesson error:', error)
      toast.error('Failed to save progress')
    }
  },

  completeModule: async (moduleId: string, quizScore: number) => {
    const { child, currentModule, company } = get()
    if (!child || !currentModule) throw new Error('Not authenticated')

    try {
      // Calculate XP
      let xpEarned = currentModule.xp // Base XP
      
      // Bonus for perfect score
      if (quizScore === 100) {
        xpEarned += 50
      }

      // Bonus for streak
      const streak = await get().getCurrentStreak()
      xpEarned += streak * 10

      // Record module completion
      const { error: activityError } = await supabase
        .from('activities')
        .insert({
          child_id: child.id,
          module_id: moduleId,
          type: 'module_complete',
          result: { quizScore },
          points: xpEarned
        })

      if (activityError) throw activityError

      // Update total XP
      const newTotalXP = child.total_xp + xpEarned
      const { error: updateError } = await supabase
        .from('children')
        .update({ total_xp: newTotalXP })
        .eq('id', child.id)

      if (updateError) throw updateError

      // Update company revenue (fun gamification)
      if (company) {
        const newRevenue = parseFloat(company.revenue.toString()) + (xpEarned * 10)
        await supabase
          .from('companies')
          .update({ revenue: newRevenue })
          .eq('id', company.id)
      }

      // Check and award achievements
      const newAchievements: string[] = []
      
      // Check module count achievements
      const { count: moduleCount } = await supabase
        .from('activities')
        .select('*', { count: 'exact', head: true })
        .eq('child_id', child.id)
        .eq('type', 'module_complete')

      if (moduleCount === 1) {
        await get().awardAchievement('first_steps')
        newAchievements.push('First Steps')
      } else if (moduleCount === 10) {
        await get().awardAchievement('dedicated_learner')
        newAchievements.push('Dedicated Learner')
      }

      // Check perfect score achievement
      if (quizScore === 100) {
        await get().awardAchievement('perfect_score')
        newAchievements.push('Perfect Score')
      }

      // Update local state
      set({ child: { ...child, total_xp: newTotalXP } })
      await get().fetchProgress()
      await get().fetchCompany()

      return { xpEarned, newAchievements }
    } catch (error: any) {
      console.error('Complete module error:', error)
      toast.error('Failed to complete module')
      throw error
    }
  },

  awardAchievement: async (achievementName: string) => {
    const { child, achievements } = get()
    if (!child) return

    try {
      const achievement = achievements.find(a => a.name === achievementName)
      if (!achievement) return

      // Check if already earned
      const { data: existing } = await supabase
        .from('child_achievements')
        .select('*')
        .eq('child_id', child.id)
        .eq('achievement_id', achievement.id)
        .single()

      if (existing) return // Already earned

      // Award achievement
      const { error } = await supabase
        .from('child_achievements')
        .insert({
          child_id: child.id,
          achievement_id: achievement.id
        })

      if (error) throw error

      // Award XP bonus
      if (achievement.xp_bonus > 0) {
        const newTotalXP = child.total_xp + achievement.xp_bonus
        await supabase
          .from('children')
          .update({ total_xp: newTotalXP })
          .eq('id', child.id)
        
        set({ child: { ...child, total_xp: newTotalXP } })
      }

      // Refresh achievements
      await get().fetchAchievements()
    } catch (error) {
      console.error('Award achievement error:', error)
    }
  },

  getCurrentStreak: async () => {
    const { child } = get()
    if (!child) return 0

    try {
      // Get activities from last 60 days
      const sixtyDaysAgo = new Date()
      sixtyDaysAgo.setDate(sixtyDaysAgo.getDate() - 60)

      const { data: activities } = await supabase
        .from('activities')
        .select('completed_at')
        .eq('child_id', child.id)
        .gte('completed_at', sixtyDaysAgo.toISOString())
        .order('completed_at', { ascending: false })

      if (!activities || activities.length === 0) return 0

      // Calculate streak
      let streak = 0
      let currentDate = new Date()
      currentDate.setHours(0, 0, 0, 0)

      const activeDates = new Set(
        activities.map(a => new Date(a.completed_at).toDateString())
      )

      // Check if active today or yesterday
      const today = currentDate.toDateString()
      const yesterday = new Date(currentDate)
      yesterday.setDate(yesterday.getDate() - 1)
      const yesterdayStr = yesterday.toDateString()

      if (!activeDates.has(today) && !activeDates.has(yesterdayStr)) {
        return 0
      }

      // Count consecutive days
      while (activeDates.has(currentDate.toDateString())) {
        streak++
        currentDate.setDate(currentDate.getDate() - 1)
      }

      return streak
    } catch (error) {
      console.error('Get streak error:', error)
      return 0
    }
  },

  reset: () => {
    set({
      child: null,
      company: null,
      progress: { completedModules: 0, totalModules: 0, percentage: 0 },
      achievements: [],
      earnedAchievements: [],
      currentModule: null,
      isAuthenticated: false,
      isLoading: false,
      error: null
    })
  }
}))

