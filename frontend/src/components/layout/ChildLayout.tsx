import { useEffect } from 'react'
import { Link, Outlet, useLocation, useNavigate } from 'react-router-dom'
import { useChildStore, calculateLevel } from '../../store/childStore'
import { Home, BookOpen, Building2, Trophy, User, LogOut } from 'lucide-react'
import { LevelBadge } from '../child/LevelBadge'
import toast from 'react-hot-toast'

export function ChildLayout() {
  const { child, fetchChildProfile, logout } = useChildStore()
  const navigate = useNavigate()
  const location = useLocation()

  useEffect(() => {
    fetchChildProfile()
  }, [fetchChildProfile])

  const handleLogout = () => {
    logout()
    toast.success('See you next time!')
    navigate('/child/login')
  }

  const navLinks = [
    { to: '/child/dashboard', label: 'Home', icon: Home },
    { to: '/child/modules', label: 'Learn', icon: BookOpen },
    { to: '/child/company', label: 'Company', icon: Building2 },
    { to: '/child/achievements', label: 'Badges', icon: Trophy },
    { to: '/child/profile', label: 'Profile', icon: User },
  ]

  const levelInfo = child ? calculateLevel(child.total_xp) : null

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-pink-50 to-blue-50">
      {/* Header */}
      <header className="bg-white border-b border-purple-200 sticky top-0 z-50 shadow-lg">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-20">
            {/* Logo and Name */}
            <Link to="/child/dashboard" className="flex items-center gap-4">
              <div className="w-12 h-12 bg-gradient-to-br from-purple-500 to-pink-500 rounded-2xl flex items-center justify-center shadow-lg transform hover:scale-110 transition-transform">
                <BookOpen className="h-6 w-6 text-white" />
              </div>
              {child && (
                <div>
                  <h1 className="text-xl font-bold text-gray-900">Hi, {child.name}! 👋</h1>
                  {levelInfo && (
                    <p className="text-sm text-gray-600">{levelInfo.title}</p>
                  )}
                </div>
              )}
            </Link>

            {/* Level and Logout */}
            <div className="flex items-center gap-4">
              {child && levelInfo && (
                <LevelBadge level={levelInfo.level} />
              )}
              <button
                onClick={handleLogout}
                className="flex items-center gap-2 px-4 py-2 text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-xl transition-all"
              >
                <LogOut className="h-5 w-5" />
                <span className="hidden sm:inline">Logout</span>
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Navigation Bar - Mobile Bottom, Desktop Side */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="flex flex-col lg:flex-row gap-6">
          {/* Desktop Sidebar Navigation */}
          <nav className="hidden lg:block w-64 flex-shrink-0">
            <div className="bg-white rounded-3xl shadow-lg p-4 space-y-2 sticky top-28">
              {navLinks.map((link) => {
                const Icon = link.icon
                const isActive = location.pathname === link.to || location.pathname.startsWith(link.to + '/')
                return (
                  <Link
                    key={link.to}
                    to={link.to}
                    className={`
                      flex items-center gap-3 px-4 py-3 rounded-2xl transition-all font-semibold
                      ${isActive
                        ? 'bg-gradient-to-r from-purple-500 to-pink-500 text-white shadow-lg transform scale-105'
                        : 'text-gray-600 hover:bg-purple-50 hover:text-purple-600'
                      }
                    `}
                  >
                    <Icon className="h-6 w-6" />
                    <span>{link.label}</span>
                  </Link>
                )
              })}
            </div>
          </nav>

          {/* Main Content */}
          <main className="flex-1 pb-24 lg:pb-6">
            <Outlet />
          </main>
        </div>
      </div>

      {/* Mobile Bottom Navigation */}
      <nav className="lg:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-purple-200 shadow-2xl z-50">
        <div className="flex justify-around items-center h-20 px-2">
          {navLinks.map((link) => {
            const Icon = link.icon
            const isActive = location.pathname === link.to || location.pathname.startsWith(link.to + '/')
            return (
              <Link
                key={link.to}
                to={link.to}
                className={`
                  flex flex-col items-center gap-1 px-3 py-2 rounded-2xl transition-all min-w-[60px]
                  ${isActive
                    ? 'text-purple-600'
                    : 'text-gray-400 hover:text-gray-600'
                  }
                `}
              >
                <div className={`
                  p-2 rounded-xl transition-all
                  ${isActive ? 'bg-purple-100' : ''}
                `}>
                  <Icon className={`h-6 w-6 ${isActive ? 'scale-110' : ''}`} />
                </div>
                <span className="text-xs font-semibold">{link.label}</span>
              </Link>
            )
          })}
        </div>
      </nav>
    </div>
  )
}

