import { useEffect, useState } from 'react'
import { useChildStore, calculateLevel } from '../../store/childStore'
import { Card } from '../../components/common/Card'
import { Button } from '../../components/common/Button'
import { LevelBadge } from '../../components/child/LevelBadge'
import { ProgressBar } from '../../components/child/ProgressBar'
import { User, Calendar, Trophy, BookOpen, Target, TrendingUp } from 'lucide-react'
import toast from 'react-hot-toast'
import { supabase } from '../../lib/supabase'

export function Profile() {
  const { child, progress, earnedAchievements, fetchProgress, fetchAchievements } = useChildStore()
  const [isEditing, setIsEditing] = useState(false)
  const [nickname, setNickname] = useState('')

  useEffect(() => {
    fetchProgress()
    fetchAchievements()
  }, [fetchProgress, fetchAchievements])

  useEffect(() => {
    if (child) {
      setNickname(child.name)
    }
  }, [child])

  const handleUpdateNickname = async () => {
    if (!child || !nickname.trim()) {
      toast.error('Please enter a valid nickname')
      return
    }

    try {
      const { error } = await supabase
        .from('children')
        .update({ name: nickname.trim() })
        .eq('id', child.id)

      if (error) throw error

      // Update local state
      const session = localStorage.getItem('child_session')
      if (session) {
        const parsedSession = JSON.parse(session)
        localStorage.setItem('child_session', JSON.stringify({
          ...parsedSession
        }))
      }

      toast.success('Nickname updated!')
      setIsEditing(false)
      
      // Refresh the page to get updated child data
      window.location.reload()
    } catch (error) {
      console.error('Update nickname error:', error)
      toast.error('Failed to update nickname')
    }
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

  const memberSince = new Date(child.created_at).toLocaleDateString('en-US', {
    month: 'long',
    year: 'numeric'
  })

  return (
    <div className="space-y-6">
      {/* Profile Header */}
      <div className="bg-gradient-to-r from-purple-500 to-pink-500 rounded-3xl shadow-2xl p-8 text-white">
        <div className="flex items-start gap-6 flex-wrap">
          {/* Avatar */}
          <div className="w-24 h-24 bg-white/20 rounded-2xl flex items-center justify-center text-5xl backdrop-blur-sm">
            {child.profile_pic_url ? (
              <img
                src={child.profile_pic_url}
                alt={child.name}
                className="w-full h-full rounded-2xl object-cover"
              />
            ) : (
              <User className="h-12 w-12 text-white" />
            )}
          </div>

          {/* Info */}
          <div className="flex-1">
            {isEditing ? (
              <div className="flex items-center gap-3 mb-2">
                <input
                  type="text"
                  value={nickname}
                  onChange={(e) => setNickname(e.target.value)}
                  className="px-4 py-2 rounded-xl border-2 border-white/30 bg-white/20 text-white placeholder-white/60 focus:border-white focus:ring-4 focus:ring-white/20"
                  maxLength={50}
                  autoFocus
                />
                <Button
                  onClick={handleUpdateNickname}
                  className="bg-white text-purple-600 hover:bg-purple-50"
                >
                  Save
                </Button>
                <Button
                  onClick={() => {
                    setNickname(child.name)
                    setIsEditing(false)
                  }}
                  variant="outline"
                  className="border-white/30 text-white hover:bg-white/20"
                >
                  Cancel
                </Button>
              </div>
            ) : (
              <div className="flex items-center gap-3 mb-2">
                <h1 className="text-3xl font-bold">{child.name}</h1>
                <button
                  onClick={() => setIsEditing(true)}
                  className="px-3 py-1 text-sm bg-white/20 hover:bg-white/30 rounded-lg transition-all"
                >
                  Edit
                </button>
              </div>
            )}
            <div className="flex items-center gap-4 text-white/90">
              <span className="flex items-center gap-2">
                <Calendar className="h-4 w-4" />
                Age {child.age}
              </span>
              <span className="flex items-center gap-2">
                <Calendar className="h-4 w-4" />
                Member since {memberSince}
              </span>
            </div>
          </div>

          {/* Level Badge */}
          <LevelBadge level={levelInfo.level} title={levelInfo.title} size="lg" />
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card className="bg-gradient-to-br from-yellow-400 to-orange-500 text-white border-none">
          <div className="text-center">
            <Target className="h-8 w-8 mx-auto mb-2 text-white/80" />
            <p className="text-3xl font-bold">{child.total_xp}</p>
            <p className="text-sm text-white/80">Total XP</p>
          </div>
        </Card>

        <Card className="bg-gradient-to-br from-green-400 to-emerald-500 text-white border-none">
          <div className="text-center">
            <BookOpen className="h-8 w-8 mx-auto mb-2 text-white/80" />
            <p className="text-3xl font-bold">{progress.completedModules}</p>
            <p className="text-sm text-white/80">Modules Done</p>
          </div>
        </Card>

        <Card className="bg-gradient-to-br from-blue-400 to-indigo-500 text-white border-none">
          <div className="text-center">
            <Trophy className="h-8 w-8 mx-auto mb-2 text-white/80" />
            <p className="text-3xl font-bold">{earnedAchievements.length}</p>
            <p className="text-sm text-white/80">Badges</p>
          </div>
        </Card>

        <Card className="bg-gradient-to-br from-purple-400 to-pink-500 text-white border-none">
          <div className="text-center">
            <TrendingUp className="h-8 w-8 mx-auto mb-2 text-white/80" />
            <p className="text-3xl font-bold">{levelInfo.level}</p>
            <p className="text-sm text-white/80">Level</p>
          </div>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Level Progress */}
        <Card>
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Level Progress</h2>
          <div className="space-y-4">
            <div className="text-center">
              <p className="text-sm text-gray-600 mb-2">Level {levelInfo.level}</p>
              <p className="text-lg font-bold text-gray-900 mb-4">{levelInfo.title}</p>
              <LevelBadge level={levelInfo.level} size="lg" />
            </div>

            <div className="bg-gradient-to-br from-purple-50 to-pink-50 rounded-2xl p-6">
              <ProgressBar
                current={child.total_xp - levelInfo.currentLevelXP}
                max={levelInfo.nextLevelXP - levelInfo.currentLevelXP}
                label="XP Progress"
                color="purple"
                size="lg"
                showPercentage
              />
              <p className="text-sm text-gray-600 mt-3 text-center">
                {levelInfo.nextLevelXP - child.total_xp} XP until Level {levelInfo.level + 1}
              </p>
            </div>
          </div>
        </Card>

        {/* Learning Progress */}
        <Card>
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Learning Progress</h2>
          <div className="space-y-6">
            {/* Overall Progress */}
            <div>
              <div className="flex justify-between items-center mb-2">
                <span className="text-sm font-semibold text-gray-700">Overall Progress</span>
                <span className="text-sm font-bold text-purple-600">{progress.percentage}%</span>
              </div>
              <ProgressBar
                current={progress.completedModules}
                max={progress.totalModules}
                color="purple"
                size="md"
              />
            </div>

            {/* Stats */}
            <div className="grid grid-cols-2 gap-4">
              <div className="bg-green-50 rounded-xl p-4 text-center">
                <p className="text-2xl font-bold text-green-600">{progress.completedModules}</p>
                <p className="text-xs text-gray-600">Completed</p>
              </div>
              <div className="bg-blue-50 rounded-xl p-4 text-center">
                <p className="text-2xl font-bold text-blue-600">{progress.totalModules - progress.completedModules}</p>
                <p className="text-xs text-gray-600">Remaining</p>
              </div>
            </div>

            {/* Motivation */}
            <div className="bg-gradient-to-br from-yellow-50 to-orange-50 rounded-xl p-4 border border-yellow-200">
              <p className="text-sm text-gray-700 text-center">
                <strong>Keep it up!</strong> You're doing amazing! 🌟
              </p>
            </div>
          </div>
        </Card>
      </div>

      {/* Recent Achievements */}
      {earnedAchievements.length > 0 && (
        <Card>
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Recent Badges</h2>
          <div className="flex gap-4 overflow-x-auto pb-2">
            {earnedAchievements.slice(0, 10).map((achievement) => (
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

      {/* Account Info */}
      <Card className="bg-gradient-to-br from-gray-50 to-gray-100">
        <h2 className="text-xl font-bold text-gray-900 mb-4">Account Information</h2>
        <div className="space-y-3 text-sm">
          <div className="flex justify-between">
            <span className="text-gray-600">Age:</span>
            <span className="font-semibold text-gray-900">{child.age} years old</span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-600">Member Since:</span>
            <span className="font-semibold text-gray-900">{memberSince}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-600">Account Status:</span>
            <span className="font-semibold text-green-600">Active</span>
          </div>
        </div>
      </Card>
    </div>
  )
}

