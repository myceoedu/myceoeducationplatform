import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { supabase } from '../../lib/supabase'
import { useChildStore } from '../../store/childStore'
import { ModuleCard } from '../../components/child/ModuleCard'
import { BookOpen, Filter } from 'lucide-react'
import type { Database } from '../../lib/supabase'

type Module = Database['public']['Tables']['modules']['Row']

export function Modules() {
  const { child } = useChildStore()
  const navigate = useNavigate()
  const [modules, setModules] = useState<Module[]>([])
  const [completedModuleIds, setCompletedModuleIds] = useState<Set<string>>(new Set())
  const [isLoading, setIsLoading] = useState(true)
  const [selectedTrack, setSelectedTrack] = useState<string>('all')
  const [tracks, setTracks] = useState<string[]>([])

  useEffect(() => {
    loadModules()
  }, [child])

  const loadModules = async () => {
    if (!child) return

    setIsLoading(true)
    try {
      // Execute queries in parallel for better performance
      const [modulesResult, activitiesResult] = await Promise.all([
        // Fetch all published modules
        supabase
          .from('modules')
          .select('*')
          .eq('published', true)
          .order('order', { ascending: true }),
        
        // Fetch completed modules for this child (optimized query)
        supabase
          .from('activities')
          .select('module_id')
          .eq('child_id', child.id)
          .eq('type', 'module_complete')
      ])

      const { data: modulesData, error: modulesError } = modulesResult
      const { data: activities, error: activitiesError } = activitiesResult

      if (modulesError) throw modulesError
      if (activitiesError) throw activitiesError

      setModules(modulesData || [])

      // Get unique tracks
      const uniqueTracks = [...new Set(modulesData?.map(m => m.track) || [])]
      setTracks(uniqueTracks)

      // Create set of completed module IDs
      const completed = new Set(activities?.map(a => a.module_id).filter(Boolean) as string[])
      setCompletedModuleIds(completed)
    } catch (error) {
      console.error('Load modules error:', error)
    } finally {
      setIsLoading(false)
    }
  }

  const isModuleLocked = (module: Module) => {
    if (!module.prerequisites || module.prerequisites.length === 0) return false
    
    // Check if all prerequisites are completed
    return !module.prerequisites.every(prereqId => completedModuleIds.has(prereqId))
  }

  const filteredModules = selectedTrack === 'all'
    ? modules
    : modules.filter(m => m.track === selectedTrack)

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="animate-spin rounded-full h-12 w-12 border-4 border-purple-500 border-t-transparent" />
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-gradient-to-r from-blue-500 to-indigo-600 rounded-3xl shadow-2xl p-8 text-white">
        <div className="flex items-center gap-4 mb-2">
          <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center">
            <BookOpen className="h-6 w-6" />
          </div>
          <h1 className="text-3xl font-bold">Learning Modules</h1>
        </div>
        <p className="text-lg text-white/90">Choose a module and start your learning journey!</p>
      </div>

      {/* Track Filter */}
      <div className="bg-white rounded-2xl shadow-md p-4">
        <div className="flex items-center gap-3 flex-wrap">
          <div className="flex items-center gap-2 text-gray-700">
            <Filter className="h-5 w-5" />
            <span className="font-semibold">Filter by Track:</span>
          </div>
          <button
            onClick={() => setSelectedTrack('all')}
            className={`px-4 py-2 rounded-xl font-semibold transition-all ${
              selectedTrack === 'all'
                ? 'bg-gradient-to-r from-purple-500 to-pink-500 text-white shadow-lg'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            All Modules
          </button>
          {tracks.map(track => (
            <button
              key={track}
              onClick={() => setSelectedTrack(track)}
              className={`px-4 py-2 rounded-xl font-semibold transition-all ${
                selectedTrack === track
                  ? 'bg-gradient-to-r from-purple-500 to-pink-500 text-white shadow-lg'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              {track}
            </button>
          ))}
        </div>
      </div>

      {/* Modules Grid */}
      {filteredModules.length === 0 ? (
        <div className="bg-white rounded-2xl shadow-md p-12 text-center">
          <BookOpen className="h-16 w-16 text-gray-300 mx-auto mb-4" />
          <h3 className="text-xl font-bold text-gray-900 mb-2">No modules found</h3>
          <p className="text-gray-600">
            {selectedTrack === 'all' 
              ? 'No modules are available yet. Check back soon!'
              : `No modules in the "${selectedTrack}" track yet.`
            }
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredModules.map(module => (
            <ModuleCard
              key={module.id}
              module={module}
              isLocked={isModuleLocked(module)}
              isCompleted={completedModuleIds.has(module.id)}
              onClick={() => !isModuleLocked(module) && navigate(`/child/modules/${module.id}`)}
            />
          ))}
        </div>
      )}

      {/* Stats Footer */}
      <div className="bg-white rounded-2xl shadow-md p-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-center">
          <div>
            <p className="text-3xl font-bold text-purple-600">{modules.length}</p>
            <p className="text-gray-600">Total Modules</p>
          </div>
          <div>
            <p className="text-3xl font-bold text-green-600">{completedModuleIds.size}</p>
            <p className="text-gray-600">Completed</p>
          </div>
          <div>
            <p className="text-3xl font-bold text-blue-600">{modules.length - completedModuleIds.size}</p>
            <p className="text-gray-600">Remaining</p>
          </div>
        </div>
      </div>
    </div>
  )
}

