import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useChildStore, calculateLevel } from '../../store/childStore'
import { Card } from '../../components/common/Card'
import { ProgressBar } from '../../components/child/ProgressBar'
import { StreakDisplay } from '../../components/child/StreakDisplay'
import { LevelBadge } from '../../components/child/LevelBadge'
import { Sparkles, BookOpen, Trophy, Building2, ArrowRight } from 'lucide-react'

export function Dashboard() {
  const { child, company, progress, earnedAchievements, fetchProgress, fetchCompany, fetchAchievements, getCurrentStreak } = useChildStore()
  const [streak, setStreak] = useState(0)
  const [nextModule, setNextModule] = useState<any>(null)

  useEffect(() => {
    loadDashboardData()
  }, [])

  const loadDashboardData = async () => {
    // Load all dashboard data in parallel for faster loading
    try {
      await Promise.all([
        fetchProgress(),
        fetchCompany(),
        fetchAchievements(),
        loadStreak(),
        loadNextModule()
      ])
    } catch (error) {
      console.error('Dashboard load error:', error)
    }
  }

  const loadStreak = async () => {
    const currentStreak = await getCurrentStreak()
    setStreak(currentStreak)
  }

  const loadNextModule = async () => {
    // TODO: Implement logic to get next recommended module
    // For now, just get first published module
    const { data } = await import('../../lib/supabase').then(m => m.supabase
      .from('modules')
      .select('*')
      .eq('published', true)
      .order('order', { ascending: true })
      .limit(1)
      .single()
    )
    setNextModule(data)
  }

  if (!child) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="animate-spin rounded-full h-12 w-12 border-4 border-purple-500 border-t-transparent" />
      </div>
    )
  }

  const levelInfo = calculateLevel(child.total_xp)
  const xpProgress = levelInfo.nextLevelXP > levelInfo.currentLevelXP
    ? ((child.total_xp - levelInfo.currentLevelXP) / (levelInfo.nextLevelXP - levelInfo.currentLevelXP)) * 100
    : 100

  return (
    <div className="space-y-6">
      {/* Welcome Banner */}
      <div className="bg-gradient-to-r from-purple-500 to-pink-500 rounded-3xl shadow-2xl p-8 text-white">
        <div className="flex items-center justify-between flex-wrap gap-4">
          <div>
            <h1 className="text-3xl font-bold mb-2">Welcome back, {child.name}! 🎉</h1>
            <p className="text-lg text-white/90">Ready to learn something awesome today?</p>
          </div>
          <LevelBadge level={levelInfo.level} title={levelInfo.title} size="lg" />
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Total XP */}
        <Card className="bg-gradient-to-br from-yellow-400 to-orange-500 text-white border-none">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-white/80 mb-1">Total XP</p>
              <p className="text-3xl font-bold">{child.total_xp}</p>
            </div>
            <Sparkles className="h-12 w-12 text-white/50" />
          </div>
        </Card>

        {/* Modules Completed */}
        <Card className="bg-gradient-to-br from-green-400 to-emerald-500 text-white border-none">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-white/80 mb-1">Modules Done</p>
              <p className="text-3xl font-bold">{progress.completedModules}</p>
            </div>
            <BookOpen className="h-12 w-12 text-white/50" />
          </div>
        </Card>

        {/* Achievements */}
        <Card className="bg-gradient-to-br from-blue-400 to-indigo-500 text-white border-none">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-white/80 mb-1">Badges Earned</p>
              <p className="text-3xl font-bold">{earnedAchievements.length}</p>
            </div>
            <Trophy className="h-12 w-12 text-white/50" />
          </div>
        </Card>

        {/* Company Revenue */}
        <Card className="bg-gradient-to-br from-pink-400 to-rose-500 text-white border-none">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-white/80 mb-1">Company Value</p>
              <p className="text-3xl font-bold">
                ${company ? Math.floor(parseFloat(company.revenue.toString())) : 0}
              </p>
            </div>
            <Building2 className="h-12 w-12 text-white/50" />
          </div>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Level Progress */}
        <Card className="lg:col-span-2">
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-2xl font-bold text-gray-900">Level Progress</h2>
              <div className="text-right">
                <p className="text-sm text-gray-600">Level {levelInfo.level}</p>
                <p className="text-xs text-gray-500">{levelInfo.title}</p>
              </div>
            </div>
            
            <div className="bg-gradient-to-br from-purple-50 to-pink-50 rounded-2xl p-6">
              <ProgressBar
                current={child.total_xp - levelInfo.currentLevelXP}
                max={levelInfo.nextLevelXP - levelInfo.currentLevelXP}
                label={`${child.total_xp} / ${levelInfo.nextLevelXP} XP`}
                color="purple"
                size="lg"
              />
              <p className="text-sm text-gray-600 mt-3">
                {levelInfo.nextLevelXP - child.total_xp} XP until Level {levelInfo.level + 1}!
              </p>
            </div>

            {/* Streak Display */}
            <div className="bg-gradient-to-br from-orange-50 to-red-50 rounded-2xl p-6">
              <h3 className="text-lg font-bold text-gray-900 mb-3">Current Streak</h3>
              <StreakDisplay days={streak} size="lg" />
              {streak > 0 && (
                <p className="text-sm text-gray-600 mt-2">
                  Amazing! Keep it up! 🎯
                </p>
              )}
            </div>
          </div>
        </Card>

        {/* Continue Learning */}
        <div className="space-y-6">
          {nextModule && (
            <Card className="bg-gradient-to-br from-indigo-500 to-purple-600 text-white border-none">
              <h2 className="text-xl font-bold mb-4">Continue Learning</h2>
              <div className="bg-white/20 backdrop-blur-sm rounded-xl p-4 mb-4">
                <h3 className="font-bold text-lg mb-2">{nextModule.title}</h3>
                <p className="text-sm text-white/80 mb-3">{nextModule.description}</p>
                <div className="flex items-center gap-2">
                  <Sparkles className="h-4 w-4" />
                  <span className="text-sm font-semibold">{nextModule.xp} XP</span>
                </div>
              </div>
              <Link to={`/child/modules/${nextModule.id}`}>
                <button className="w-full bg-white text-purple-600 font-semibold py-3 px-4 rounded-xl hover:bg-purple-50 transition-all flex items-center justify-center gap-2">
                  Start Learning <ArrowRight className="h-5 w-5" />
                </button>
              </Link>
            </Card>
          )}

          {/* Overall Progress */}
          <Card>
            <h2 className="text-xl font-bold mb-4 text-gray-900">Overall Progress</h2>
            <div className="space-y-4">
              <div className="text-center">
                <div className="relative inline-flex items-center justify-center w-32 h-32">
                  <svg className="w-full h-full transform -rotate-90">
                    <circle
                      className="text-gray-200"
                      strokeWidth="8"
                      stroke="currentColor"
                      fill="transparent"
                      r="58"
                      cx="64"
                      cy="64"
                    />
                    <circle
                      className="text-purple-500 transition-all duration-500"
                      strokeWidth="8"
                      strokeDasharray={`${progress.percentage * 3.64} 364`}
                      strokeLinecap="round"
                      stroke="currentColor"
                      fill="transparent"
                      r="58"
                      cx="64"
                      cy="64"
                    />
                  </svg>
                  <span className="absolute text-3xl font-bold text-gray-900">
                    {progress.percentage}%
                  </span>
                </div>
              </div>
              <div className="text-center">
                <p className="text-lg font-semibold text-gray-900">
                  {progress.completedModules} of {progress.totalModules} modules
                </p>
                <p className="text-sm text-gray-600">
                  {progress.totalModules - progress.completedModules} modules to go!
                </p>
              </div>
            </div>
          </Card>
        </div>
      </div>

      {/* Recent Achievements */}
      {earnedAchievements.length > 0 && (
        <Card>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-2xl font-bold text-gray-900">Recent Badges 🏆</h2>
            <Link to="/child/achievements" className="text-purple-600 hover:text-purple-700 font-semibold text-sm">
              View All
            </Link>
          </div>
          <div className="flex gap-4 overflow-x-auto pb-2">
            {earnedAchievements.slice(0, 5).map((achievement) => (
              <div key={achievement.id} className="flex-shrink-0 w-24">
                <div className="bg-gradient-to-br from-yellow-400 to-orange-500 rounded-2xl p-4 shadow-lg">
                  <Trophy className="h-8 w-8 text-white mx-auto" />
                </div>
                <p className="text-xs text-center mt-2 text-gray-600 truncate">Badge</p>
              </div>
            ))}
          </div>
        </Card>
      )}

      {/* Quick Actions */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Link to="/child/modules">
          <Card className="hover:shadow-xl transition-all cursor-pointer bg-gradient-to-br from-blue-50 to-indigo-50 border-2 border-blue-200">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-blue-500 rounded-xl flex items-center justify-center">
                <BookOpen className="h-6 w-6 text-white" />
              </div>
              <div>
                <h3 className="font-bold text-gray-900">Browse Modules</h3>
                <p className="text-sm text-gray-600">Start learning</p>
              </div>
            </div>
          </Card>
        </Link>

        <Link to="/child/achievements">
          <Card className="hover:shadow-xl transition-all cursor-pointer bg-gradient-to-br from-yellow-50 to-orange-50 border-2 border-yellow-200">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-yellow-500 rounded-xl flex items-center justify-center">
                <Trophy className="h-6 w-6 text-white" />
              </div>
              <div>
                <h3 className="font-bold text-gray-900">View Badges</h3>
                <p className="text-sm text-gray-600">See achievements</p>
              </div>
            </div>
          </Card>
        </Link>

        <Link to="/child/company">
          <Card className="hover:shadow-xl transition-all cursor-pointer bg-gradient-to-br from-pink-50 to-rose-50 border-2 border-pink-200">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-pink-500 rounded-xl flex items-center justify-center">
                <Building2 className="h-6 w-6 text-white" />
              </div>
              <div>
                <h3 className="font-bold text-gray-900">My Company</h3>
                <p className="text-sm text-gray-600">Build your dream</p>
              </div>
            </div>
          </Card>
        </Link>
      </div>
    </div>
  )
}

