import { create } from 'zustand'
import { supabase } from '../lib/supabase'
import type { Database } from '../lib/supabase'

type Module = Database['public']['Tables']['modules']['Row']
type Lesson = Database['public']['Tables']['lessons']['Row']
type ModuleInsert = Database['public']['Tables']['modules']['Insert']
type ModuleUpdate = Database['public']['Tables']['modules']['Update']
type LessonInsert = Database['public']['Tables']['lessons']['Insert']
type LessonUpdate = Database['public']['Tables']['lessons']['Update']

export interface ModuleWithLessons extends Module {
  lessons: Lesson[]
}

interface ModuleState {
  modules: Module[]
  currentModule: ModuleWithLessons | null
  isLoading: boolean
  error: string | null

  // Actions
  fetchModules: () => Promise<void>
  fetchModule: (id: string) => Promise<void>
  createModule: (module: ModuleInsert) => Promise<Module>
  updateModule: (id: string, module: ModuleUpdate) => Promise<Module>
  deleteModule: (id: string) => Promise<void>
  publishModule: (id: string) => Promise<void>
  unpublishModule: (id: string) => Promise<void>
  
  // Lesson actions
  createLesson: (lesson: LessonInsert) => Promise<Lesson>
  updateLesson: (id: string, lesson: LessonUpdate) => Promise<Lesson>
  deleteLesson: (id: string) => Promise<void>
  reorderLessons: (moduleId: string, lessonIds: string[]) => Promise<void>
}

export const useModuleStore = create<ModuleState>((set, get) => ({
  modules: [],
  currentModule: null,
  isLoading: false,
  error: null,

  fetchModules: async () => {
    set({ isLoading: true, error: null })
    try {
      const { data, error } = await supabase
        .from('modules')
        .select('*')
        .order('order', { ascending: true })

      if (error) throw error

      set({ modules: data || [], isLoading: false })
    } catch (error) {
      console.error('Fetch modules error:', error)
      set({ 
        error: error instanceof Error ? error.message : 'Failed to fetch modules',
        isLoading: false 
      })
    }
  },

  fetchModule: async (id: string) => {
    set({ isLoading: true, error: null })
    try {
      const { data: moduleData, error: moduleError } = await supabase
        .from('modules')
        .select('*')
        .eq('id', id)
        .single()

      if (moduleError) throw moduleError

      const { data: lessonsData, error: lessonsError } = await supabase
        .from('lessons')
        .select('*')
        .eq('module_id', id)
        .order('order', { ascending: true })

      if (lessonsError) throw lessonsError
      
      const moduleTyped = moduleData as Module
      const lessonsTyped = lessonsData as Lesson[] | null

      const moduleWithLessons: ModuleWithLessons = {
        ...moduleTyped,
        lessons: lessonsTyped || [],
      }

      set({ currentModule: moduleWithLessons, isLoading: false })
    } catch (error) {
      console.error('Fetch module error:', error)
      set({ 
        error: error instanceof Error ? error.message : 'Failed to fetch module',
        isLoading: false 
      })
    }
  },

  createModule: async (module: ModuleInsert) => {
    set({ isLoading: true, error: null })
    try {
      const { data, error } = await supabase
        .from('modules')
        .insert(module as any)
        .select()
        .single()

      if (error) throw error
      
      const moduleTyped = data as Module

      // Refresh modules list
      await get().fetchModules()

      set({ isLoading: false })
      return moduleTyped
    } catch (error) {
      console.error('Create module error:', error)
      set({ 
        error: error instanceof Error ? error.message : 'Failed to create module',
        isLoading: false 
      })
      throw error
    }
  },

  updateModule: async (id: string, module: ModuleUpdate) => {
    set({ isLoading: true, error: null })
    try {
      // @ts-ignore - Supabase type inference issue
      const { data, error } = await supabase
        .from('modules')
        .update(module)
        .eq('id', id)
        .select()
        .single()

      if (error) throw error
      
      const moduleTyped = data as Module

      // Refresh modules list
      await get().fetchModules()

      set({ isLoading: false })
      return moduleTyped
    } catch (error) {
      console.error('Update module error:', error)
      set({ 
        error: error instanceof Error ? error.message : 'Failed to update module',
        isLoading: false 
      })
      throw error
    }
  },

  deleteModule: async (id: string) => {
    set({ isLoading: true, error: null })
    try {
      const { error } = await supabase
        .from('modules')
        .delete()
        .eq('id', id)

      if (error) throw error

      // Refresh modules list
      await get().fetchModules()

      set({ isLoading: false })
    } catch (error) {
      console.error('Delete module error:', error)
      set({ 
        error: error instanceof Error ? error.message : 'Failed to delete module',
        isLoading: false 
      })
      throw error
    }
  },

  publishModule: async (id: string) => {
    await get().updateModule(id, {
      published: true,
      published_at: new Date().toISOString(),
    })
  },

  unpublishModule: async (id: string) => {
    await get().updateModule(id, {
      published: false,
      published_at: null,
    })
  },

  createLesson: async (lesson: LessonInsert) => {
    set({ isLoading: true, error: null })
    try {
      const { data, error } = await supabase
        .from('lessons')
        .insert(lesson as any)
        .select()
        .single()

      if (error) throw error
      
      const lessonTyped = data as Lesson

      // Refresh current module if it's the same one
      if (get().currentModule?.id === lesson.module_id) {
        await get().fetchModule(lesson.module_id)
      }

      set({ isLoading: false })
      return lessonTyped
    } catch (error) {
      console.error('Create lesson error:', error)
      set({ 
        error: error instanceof Error ? error.message : 'Failed to create lesson',
        isLoading: false 
      })
      throw error
    }
  },

  updateLesson: async (id: string, lesson: LessonUpdate) => {
    set({ isLoading: true, error: null })
    try {
      // @ts-ignore - Supabase type inference issue
      const { data, error } = await supabase
        .from('lessons')
        .update(lesson)
        .eq('id', id)
        .select()
        .single()

      if (error) throw error
      
      const lessonTyped = data as Lesson

      // Refresh current module if needed
      if (get().currentModule) {
        await get().fetchModule(get().currentModule!.id)
      }

      set({ isLoading: false })
      return lessonTyped
    } catch (error) {
      console.error('Update lesson error:', error)
      set({ 
        error: error instanceof Error ? error.message : 'Failed to update lesson',
        isLoading: false 
      })
      throw error
    }
  },

  deleteLesson: async (id: string) => {
    set({ isLoading: true, error: null })
    try {
      const { error } = await supabase
        .from('lessons')
        .delete()
        .eq('id', id)

      if (error) throw error

      // Refresh current module if needed
      if (get().currentModule) {
        await get().fetchModule(get().currentModule!.id)
      }

      set({ isLoading: false })
    } catch (error) {
      console.error('Delete lesson error:', error)
      set({ 
        error: error instanceof Error ? error.message : 'Failed to delete lesson',
        isLoading: false 
      })
      throw error
    }
  },

  reorderLessons: async (moduleId: string, lessonIds: string[]) => {
    set({ isLoading: true, error: null })
    try {
      // Update each lesson's order
      const updates = lessonIds.map((lessonId, index) => {
        // @ts-ignore - Supabase type inference issue
        return supabase
          .from('lessons')
          .update({ order: index + 1 })
          .eq('id', lessonId)
      })

      await Promise.all(updates)

      // Refresh current module
      await get().fetchModule(moduleId)

      set({ isLoading: false })
    } catch (error) {
      console.error('Reorder lessons error:', error)
      set({ 
        error: error instanceof Error ? error.message : 'Failed to reorder lessons',
        isLoading: false 
      })
      throw error
    }
  },
}))

