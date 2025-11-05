import { useEffect } from 'react'
import { useAnalyticsStore } from '../../store/analyticsStore'
import { Card } from '../../components/common/Card'
import { LoadingSpinner } from '../../components/common/LoadingSpinner'
import { TrendingUp, Users, BookOpen, DollarSign } from 'lucide-react'

export function Analytics() {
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

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Analytics</h1>
        <p className="text-gray-600 mt-1">Platform performance and insights</p>
      </div>

      {/* Revenue Analytics */}
      <div>
        <h2 className="text-xl font-semibold text-gray-900 mb-4 flex items-center gap-2">
          <DollarSign className="h-5 w-5" />
          Revenue Metrics
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <Card>
            <div className="text-center">
              <p className="text-3xl font-bold text-green-600">
                ${revenueMetrics?.mrr.toLocaleString() || 0}
              </p>
              <p className="text-sm text-gray-600 mt-1">Monthly Recurring Revenue</p>
            </div>
          </Card>
          <Card>
            <div className="text-center">
              <p className="text-3xl font-bold text-gray-900">
                {revenueMetrics?.activeSubscriptions || 0}
              </p>
              <p className="text-sm text-gray-600 mt-1">Active Subscriptions</p>
            </div>
          </Card>
          <Card>
            <div className="text-center">
              <p className="text-3xl font-bold text-blue-600">
                {revenueMetrics?.trialConversionRate.toFixed(1) || 0}%
              </p>
              <p className="text-sm text-gray-600 mt-1">Trial Conversion</p>
            </div>
          </Card>
          <Card>
            <div className="text-center">
              <p className="text-3xl font-bold text-red-600">
                {revenueMetrics?.churnRate.toFixed(1) || 0}%
              </p>
              <p className="text-sm text-gray-600 mt-1">Churn Rate</p>
            </div>
          </Card>
        </div>
      </div>

      {/* User Engagement */}
      <div>
        <h2 className="text-xl font-semibold text-gray-900 mb-4 flex items-center gap-2">
          <Users className="h-5 w-5" />
          User Engagement
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Card title="Daily Active Users">
            <p className="text-4xl font-bold text-indigo-600">
              {userMetrics?.dailyActiveUsers || 0}
            </p>
            <p className="text-sm text-gray-600 mt-2">
              Children active in last 24 hours
            </p>
          </Card>
          <Card title="Weekly Active Users">
            <p className="text-4xl font-bold text-indigo-600">
              {userMetrics?.weeklyActiveUsers || 0}
            </p>
            <p className="text-sm text-gray-600 mt-2">
              Children active in last 7 days
            </p>
          </Card>
          <Card title="Monthly Active Users">
            <p className="text-4xl font-bold text-indigo-600">
              {userMetrics?.monthlyActiveUsers || 0}
            </p>
            <p className="text-sm text-gray-600 mt-2">
              Children active in last 30 days
            </p>
          </Card>
        </div>
      </div>

      {/* Content Performance */}
      <div>
        <h2 className="text-xl font-semibold text-gray-900 mb-4 flex items-center gap-2">
          <BookOpen className="h-5 w-5" />
          Content Performance
        </h2>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card title="Module Statistics">
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <span className="text-gray-600">Total Modules</span>
                <span className="text-2xl font-bold text-gray-900">
                  {contentMetrics?.totalModules || 0}
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-gray-600">Published Modules</span>
                <span className="text-2xl font-bold text-green-600">
                  {contentMetrics?.publishedModules || 0}
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-gray-600">Total Lessons</span>
                <span className="text-2xl font-bold text-gray-900">
                  {contentMetrics?.totalLessons || 0}
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-gray-600">Avg Completion Rate</span>
                <span className="text-2xl font-bold text-indigo-600">
                  {contentMetrics?.averageCompletionRate.toFixed(1) || 0}%
                </span>
              </div>
            </div>
          </Card>

          <Card title="Top Performing Modules">
            {contentMetrics?.popularModules && contentMetrics.popularModules.length > 0 ? (
              <div className="space-y-3">
                {contentMetrics.popularModules.map((module, index) => (
                  <div
                    key={module.id}
                    className="flex items-center justify-between p-3 bg-gray-50 rounded-lg"
                  >
                    <div className="flex items-center gap-3">
                      <span className="flex items-center justify-center w-8 h-8 bg-indigo-100 text-indigo-600 rounded-full font-semibold text-sm">
                        {index + 1}
                      </span>
                      <span className="font-medium text-gray-900">{module.title}</span>
                    </div>
                    <div className="text-right">
                      <p className="font-semibold text-gray-900">{module.completions}</p>
                      <p className="text-xs text-gray-500">completions</p>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-gray-500 text-center py-8">No data available</p>
            )}
          </Card>
        </div>
      </div>

      {/* Summary Stats */}
      <Card title="Platform Overview">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
          <div className="text-center">
            <p className="text-2xl font-bold text-gray-900">
              {userMetrics?.totalParents || 0}
            </p>
            <p className="text-sm text-gray-600">Total Parents</p>
          </div>
          <div className="text-center">
            <p className="text-2xl font-bold text-gray-900">
              {userMetrics?.totalChildren || 0}
            </p>
            <p className="text-sm text-gray-600">Total Children</p>
          </div>
          <div className="text-center">
            <p className="text-2xl font-bold text-gray-900">
              {userMetrics?.activeChildren || 0}
            </p>
            <p className="text-sm text-gray-600">Active Children</p>
          </div>
          <div className="text-center">
            <p className="text-2xl font-bold text-gray-900">
              {contentMetrics?.publishedModules || 0}
            </p>
            <p className="text-sm text-gray-600">Published Modules</p>
          </div>
        </div>
      </Card>
    </div>
  )
}

