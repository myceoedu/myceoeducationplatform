import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { Button } from '../../components/common/Button'
import { Card } from '../../components/common/Card'
import { GraduationCap, Users, Shield, Sparkles, ArrowRight } from 'lucide-react'

export function Login() {
  const navigate = useNavigate()

  const userTypes = [
    {
      type: 'child',
      icon: Sparkles,
      title: 'I\'m a Kid!',
      description: 'Learn about money and start your own virtual company',
      color: 'from-purple-400 to-pink-400',
      bgColor: 'bg-gradient-to-br from-purple-50 to-pink-50',
      iconBg: 'bg-gradient-to-br from-purple-400 to-pink-400',
      route: '/child/login'
    },
    {
      type: 'parent',
      icon: Users,
      title: 'I\'m a Parent',
      description: 'Manage your children and track their progress',
      color: 'from-blue-400 to-indigo-500',
      bgColor: 'bg-gradient-to-br from-blue-50 to-indigo-50',
      iconBg: 'bg-gradient-to-br from-blue-400 to-indigo-500',
      route: '/parent/login'
    },
    {
      type: 'admin',
      icon: Shield,
      title: 'I\'m an Admin',
      description: 'Manage content and platform settings',
      color: 'from-gray-400 to-gray-600',
      bgColor: 'bg-gradient-to-br from-gray-50 to-gray-100',
      iconBg: 'bg-gradient-to-br from-gray-400 to-gray-600',
      route: '/admin/login'
    }
  ]

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-purple-50 to-pink-50 flex items-center justify-center p-4">
      <div className="w-full max-w-5xl">
        {/* Logo and Header */}
        <div className="text-center mb-12">
          <div className="inline-flex items-center justify-center w-20 h-20 bg-white rounded-3xl shadow-2xl mb-6">
            <GraduationCap className="h-10 w-10 text-indigo-600" />
          </div>
          <h1 className="text-4xl font-bold text-gray-900 mb-3">Welcome to MoneyKids LMS</h1>
          <p className="text-xl text-gray-600">Choose how you want to sign in</p>
        </div>

        {/* User Type Cards */}
        <div className="grid md:grid-cols-3 gap-6 mb-8">
          {userTypes.map((userType) => {
            const Icon = userType.icon
            return (
              <button
                key={userType.type}
                onClick={() => navigate(userType.route)}
                className={`${userType.bgColor} rounded-2xl shadow-lg p-8 text-center hover:shadow-xl transform hover:scale-105 transition-all duration-200 border-2 border-transparent hover:border-gray-200`}
              >
                <div className={`inline-flex items-center justify-center w-16 h-16 ${userType.iconBg} rounded-2xl mb-4 shadow-lg`}>
                  <Icon className="h-8 w-8 text-white" />
                </div>
                <h2 className="text-2xl font-bold text-gray-900 mb-2">
                  {userType.title}
                </h2>
                <p className="text-gray-600 mb-4">
                  {userType.description}
                </p>
                <div className="inline-flex items-center text-indigo-600 font-semibold">
                  Continue <ArrowRight className="ml-2 h-4 w-4" />
                </div>
              </button>
            )
          })}
        </div>

        {/* Sign Up Link */}
        <Card className="bg-white/80 backdrop-blur-sm text-center shadow-lg">
          <p className="text-gray-700 mb-4">
            <strong>New here?</strong> Parents can create an account and add their children.
          </p>
          <Button
            onClick={() => navigate('/parent/signup')}
            className="bg-indigo-600 hover:bg-indigo-700"
          >
            <Users className="mr-2 h-4 w-4" />
            Create Parent Account
          </Button>
          <p className="text-sm text-gray-500 mt-4">
            30-day free trial • No credit card required
          </p>
        </Card>

        {/* Back to Home */}
        <div className="mt-6 text-center">
          <Link
            to="/"
            className="text-gray-600 hover:text-gray-900 text-sm transition-colors inline-flex items-center"
          >
            ← Back to Home
          </Link>
        </div>
      </div>
    </div>
  )
}

