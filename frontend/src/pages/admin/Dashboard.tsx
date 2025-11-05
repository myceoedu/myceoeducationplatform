import { useEffect } from 'react'
import { Link } from 'react-router-dom'
import { useAnalyticsStore } from '../../store/analyticsStore'
import { Card } from '../../components/common/Card'
import { LoadingSpinner } from '../../components/common/LoadingSpinner'
import { Button } from '../../components/common/Button'
import { Users, BookOpen, DollarSign, TrendingUp, Plus, ArrowUp, ArrowDown, Activity, Eye } from 'lucide-react'

export function Dashboard() {
  const { revenueMetrics, userMetrics, contentMetrics, isLoading, fetchAllMetrics } = useAnalyticsStore()

  useEffect(() => {
    fetchAllMetrics()
  }, [fetchAllMetrics])

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-96">
        <LoadingSpinner size="lg" />
      </div>
    )
  }

  const StatCard = ({ 
    title, 
    value, 
    subtitle, 
    icon: Icon, 
    color,
    trend,
    trendValue
  }: { 
    title: string
    value: string | number
    subtitle?: string
    icon: typeof Users
    color: string
    trend?: 'up' | 'down'
    trendValue?: string
  }) => (
    <Card className="hover:shadow-lg transition-shadow duration-200">
      <div className="flex items-center justify-between">
        <div className="flex-1">
          <div className="flex items-center gap-2">
            <p className="text-sm font-medium text-gray-600">{title}</p>
            {trend && trendValue && (
              <span className={`flex items-center text-xs font-medium ${trend === 'up' ? 'text-green-600' : 'text-red-600'}`}>
                {trend === 'up' ? <ArrowUp className="h-3 w-3" /> : <ArrowDown className="h-3 w-3" />}
                {trendValue}
              </span>
            )}
          </div>
          <p className="text-3xl font-bold text-gray-900 mt-2">{value}</p>
          {subtitle && <p className="text-sm text-gray-500 mt-1">{subtitle}</p>}
        </div>
        <div className={`p-4 rounded-2xl ${color} shadow-lg`}>
          <Icon className="h-7 w-7 text-white" />
        </div>
      </div>
    </Card>
  )

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="bg-gradient-to-r from-indigo-600 to-purple-600 rounded-2xl p-8 text-white shadow-xl">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-4xl font-bold mb-2">Welcome Back! 👋</h1>
            <p className="text-indigo-100 text-lg">Here's what's happening with your learning platform today.</p>
          </div>
          <div className="flex gap-3">
            <Link to="/admin/modules/new">
              <Button className="bg-white text-indigo-600 hover:bg-indigo-50 shadow-lg">
                <Plus className="h-4 w-4 mr-2" />
                Create Module
              </Button>
            </Link>
          </div>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard
          title="Monthly Revenue"
          value={`$${revenueMetrics?.mrr.toLocaleString() || 0}`}
          subtitle={`${revenueMetrics?.activeSubscriptions || 0} active subscriptions`}
          icon={DollarSign}
          color="bg-gradient-to-br from-green-500 to-emerald-600"
          trend="up"
          trendValue="12%"
        />
        <StatCard
          title="Total Parents"
          value={userMetrics?.totalParents || 0}
          subtitle={`${userMetrics?.totalChildren || 0} children`}
          icon={Users}
          color="bg-gradient-to-br from-blue-500 to-cyan-600"
          trend="up"
          trendValue="8%"
        />
        <StatCard
          title="Published Modules"
          value={contentMetrics?.publishedModules || 0}
          subtitle={`${contentMetrics?.totalModules || 0} total`}
          icon={BookOpen}
          color="bg-gradient-to-br from-purple-500 to-pink-600"
          trend="up"
          trendValue="5%"
        />
        <StatCard
          title="Active Learners"
          value={userMetrics?.activeChildren || 0}
          subtitle={`${userMetrics?.dailyActiveUsers || 0} active today`}
          icon={Activity}
          color="bg-gradient-to-br from-indigo-500 to-purple-600"
          trend="up"
          trendValue="15%"
        />
      </div>

      {/* Revenue & User Metrics */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card title="💰 Revenue Metrics" className="border-l-4 border-green-500">
          <div className="space-y-4">
            <div className="flex justify-between items-center p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors">
              <span className="text-gray-700 font-medium">Trial Subscriptions</span>
              <span className="font-bold text-gray-900 text-lg">
                {revenueMetrics?.trialSubscriptions || 0}
              </span>
            </div>
            <div className="flex justify-between items-center p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors">
              <span className="text-gray-700 font-medium">Active Subscriptions</span>
              <span className="font-bold text-green-600 text-lg">
                {revenueMetrics?.activeSubscriptions || 0}
              </span>
            </div>
            <div className="flex justify-between items-center p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors">
              <span className="text-gray-700 font-medium">Trial Conversion Rate</span>
              <span className="font-bold text-blue-600 text-lg">
                {revenueMetrics?.trialConversionRate.toFixed(1) || 0}%
              </span>
            </div>
            <div className="flex justify-between items-center p-3 bg-red-50 rounded-lg hover:bg-red-100 transition-colors">
              <span className="text-gray-700 font-medium">Churn Rate</span>
              <span className="font-bold text-red-600 text-lg">
                {revenueMetrics?.churnRate.toFixed(1) || 0}%
              </span>
            </div>
          </div>
        </Card>

        <Card title="📊 User Engagement" className="border-l-4 border-blue-500">
          <div className="space-y-4">
            <div className="flex justify-between items-center p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors">
              <span className="text-gray-700 font-medium">Daily Active Users</span>
              <span className="font-bold text-indigo-600 text-lg">
                {userMetrics?.dailyActiveUsers || 0}
              </span>
            </div>
            <div className="flex justify-between items-center p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors">
              <span className="text-gray-700 font-medium">Weekly Active Users</span>
              <span className="font-bold text-purple-600 text-lg">
                {userMetrics?.weeklyActiveUsers || 0}
              </span>
            </div>
            <div className="flex justify-between items-center p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors">
              <span className="text-gray-700 font-medium">Monthly Active Users</span>
              <span className="font-bold text-pink-600 text-lg">
                {userMetrics?.monthlyActiveUsers || 0}
              </span>
            </div>
            <div className="flex justify-between items-center p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors">
              <span className="text-gray-700 font-medium">Total Children</span>
              <span className="font-bold text-gray-900 text-lg">
                {userMetrics?.totalChildren || 0}
              </span>
            </div>
          </div>
        </Card>
      </div>

      {/* Popular Modules */}
      <Card title="🏆 Popular Modules" subtitle="Top 5 modules by completions" className="border-l-4 border-yellow-500">
        {contentMetrics?.popularModules && contentMetrics.popularModules.length > 0 ? (
          <div className="space-y-3">
            {contentMetrics.popularModules.map((module, index) => (
              <div
                key={module.id}
                className="flex items-center justify-between p-4 bg-gradient-to-r from-gray-50 to-white rounded-xl hover:shadow-md transition-all duration-200 border border-gray-100"
              >
                <div className="flex items-center gap-4">
                  <span className={`flex items-center justify-center w-10 h-10 rounded-full font-bold text-sm shadow-md ${
                    index === 0 ? 'bg-gradient-to-br from-yellow-400 to-yellow-600 text-white' :
                    index === 1 ? 'bg-gradient-to-br from-gray-300 to-gray-400 text-white' :
                    index === 2 ? 'bg-gradient-to-br from-orange-400 to-orange-600 text-white' :
                    'bg-indigo-100 text-indigo-600'
                  }`}>
                    {index + 1}
                  </span>
                  <div>
                    <span className="font-semibold text-gray-900 block">{module.title}</span>
                    <span className="text-xs text-gray-500">
                      <Eye className="h-3 w-3 inline mr-1" />
                      {module.completions} completions
                    </span>
                  </div>
                </div>
                <div className="text-right">
                  <span className="text-2xl font-bold text-indigo-600">
                    {module.completions}
                  </span>
                  <span className="text-xs text-gray-500 block">views</span>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-12">
            <BookOpen className="h-12 w-12 text-gray-300 mx-auto mb-3" />
            <p className="text-gray-500">No module data available</p>
          </div>
        )}
      </Card>

      {/* Quick Actions */}
      <Card title="⚡ Quick Actions" className="border-l-4 border-indigo-500">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Link to="/admin/modules/new" className="group">
            <div className="p-6 bg-gradient-to-br from-indigo-50 to-purple-50 rounded-xl hover:shadow-lg transition-all duration-200 border-2 border-indigo-100 hover:border-indigo-300">
              <div className="flex items-center gap-3 mb-2">
                <div className="p-2 bg-indigo-600 rounded-lg group-hover:scale-110 transition-transform">
                  <Plus className="h-5 w-5 text-white" />
                </div>
                <span className="font-semibold text-gray-900">Create Module</span>
              </div>
              <p className="text-sm text-gray-600">Add new learning content</p>
            </div>
          </Link>
          <Link to="/admin/users" className="group">
            <div className="p-6 bg-gradient-to-br from-blue-50 to-cyan-50 rounded-xl hover:shadow-lg transition-all duration-200 border-2 border-blue-100 hover:border-blue-300">
              <div className="flex items-center gap-3 mb-2">
                <div className="p-2 bg-blue-600 rounded-lg group-hover:scale-110 transition-transform">
                  <Users className="h-5 w-5 text-white" />
                </div>
                <span className="font-semibold text-gray-900">Manage Users</span>
              </div>
              <p className="text-sm text-gray-600">View all registered users</p>
            </div>
          </Link>
          <Link to="/admin/analytics" className="group">
            <div className="p-6 bg-gradient-to-br from-green-50 to-emerald-50 rounded-xl hover:shadow-lg transition-all duration-200 border-2 border-green-100 hover:border-green-300">
              <div className="flex items-center gap-3 mb-2">
                <div className="p-2 bg-green-600 rounded-lg group-hover:scale-110 transition-transform">
                  <TrendingUp className="h-5 w-5 text-white" />
                </div>
                <span className="font-semibold text-gray-900">Analytics</span>
              </div>
              <p className="text-sm text-gray-600">View detailed insights</p>
            </div>
          </Link>
        </div>
      </Card>
    </div>
  )
}

