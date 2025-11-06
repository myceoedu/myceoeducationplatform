import { useEffect, useState } from 'react'
import { useChildStore } from '../../store/childStore'
import { AchievementBadge } from '../../components/child/AchievementBadge'
import { Trophy, Filter } from 'lucide-react'

export function Achievements() {
  const { achievements, earnedAchievements, fetchAchievements } = useChildStore()
  const [selectedCategory, setSelectedCategory] = useState<string>('all')

  useEffect(() => {
    fetchAchievements()
  }, [fetchAchievements])

  const isAchievementEarned = (achievementId: string) => {
    return earnedAchievements.some(ea => ea.achievement_id === achievementId)
  }

  const categories = ['all', 'milestone', 'performance', 'company', 'engagement']

  const filteredAchievements = selectedCategory === 'all'
    ? achievements
    : achievements.filter(a => a.category === selectedCategory)

  const earnedCount = achievements.filter(a => isAchievementEarned(a.id)).length

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-gradient-to-r from-yellow-400 to-orange-500 rounded-3xl shadow-2xl p-8 text-white">
        <div className="flex items-center gap-4 mb-4">
          <div className="w-16 h-16 bg-white/20 rounded-2xl flex items-center justify-center">
            <Trophy className="h-8 w-8" />
          </div>
          <div>
            <h1 className="text-3xl font-bold">Achievement Badges</h1>
            <p className="text-lg text-white/90">Collect them all!</p>
          </div>
        </div>
        
        {/* Progress Stats */}
        <div className="bg-white/20 backdrop-blur-sm rounded-2xl p-6 mt-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-center">
            <div>
              <p className="text-4xl font-bold mb-1">{earnedCount}</p>
              <p className="text-white/90 text-sm">Badges Earned</p>
            </div>
            <div>
              <p className="text-4xl font-bold mb-1">{achievements.length}</p>
              <p className="text-white/90 text-sm">Total Badges</p>
            </div>
            <div>
              <p className="text-4xl font-bold mb-1">
                {achievements.length > 0 ? Math.round((earnedCount / achievements.length) * 100) : 0}%
              </p>
              <p className="text-white/90 text-sm">Completion</p>
            </div>
          </div>
        </div>
      </div>

      {/* Category Filter */}
      <div className="bg-white rounded-2xl shadow-md p-4">
        <div className="flex items-center gap-3 flex-wrap">
          <div className="flex items-center gap-2 text-gray-700">
            <Filter className="h-5 w-5" />
            <span className="font-semibold">Category:</span>
          </div>
          {categories.map(category => (
            <button
              key={category}
              onClick={() => setSelectedCategory(category)}
              className={`px-4 py-2 rounded-xl font-semibold transition-all capitalize ${
                selectedCategory === category
                  ? 'bg-gradient-to-r from-yellow-400 to-orange-500 text-white shadow-lg'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              {category}
            </button>
          ))}
        </div>
      </div>

      {/* Achievements Grid */}
      {filteredAchievements.length === 0 ? (
        <div className="bg-white rounded-2xl shadow-md p-12 text-center">
          <Trophy className="h-16 w-16 text-gray-300 mx-auto mb-4" />
          <h3 className="text-xl font-bold text-gray-900 mb-2">No achievements found</h3>
          <p className="text-gray-600">
            {selectedCategory === 'all'
              ? 'No achievements are available yet.'
              : `No ${selectedCategory} achievements yet.`
            }
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
          {filteredAchievements.map(achievement => (
            <AchievementBadge
              key={achievement.id}
              achievement={achievement}
              isEarned={isAchievementEarned(achievement.id)}
            />
          ))}
        </div>
      )}

      {/* Motivation Section */}
      {earnedCount < achievements.length && (
        <div className="bg-gradient-to-br from-blue-50 to-indigo-50 rounded-2xl p-6 border-2 border-blue-200">
          <h3 className="text-xl font-bold text-gray-900 mb-2">Keep Going! 🚀</h3>
          <p className="text-gray-700">
            You've earned {earnedCount} out of {achievements.length} badges. 
            Complete more modules and activities to unlock the rest!
          </p>
        </div>
      )}

      {earnedCount === achievements.length && achievements.length > 0 && (
        <div className="bg-gradient-to-br from-yellow-50 to-orange-50 rounded-2xl p-6 border-2 border-yellow-300">
          <h3 className="text-xl font-bold text-gray-900 mb-2">🎉 All Badges Collected!</h3>
          <p className="text-gray-700">
            Congratulations! You've earned every single badge! You're a true champion!
          </p>
        </div>
      )}
    </div>
  )
}

