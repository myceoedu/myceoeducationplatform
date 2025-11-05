import { useEffect, useState } from 'react'
import { useUserStore } from '../../store/userStore'
import { Card } from '../../components/common/Card'
import { Badge } from '../../components/common/Badge'
import { LoadingSpinner } from '../../components/common/LoadingSpinner'
import { Input } from '../../components/common/Input'
import { Users as UsersIcon, Search, Check, Clock } from 'lucide-react'
import { EmptyState } from '../../components/common/EmptyState'

export function Users() {
  const { parents, isLoading, fetchParents } = useUserStore()
  const [searchTerm, setSearchTerm] = useState('')
  const [filterStatus, setFilterStatus] = useState<string>('all')

  useEffect(() => {
    fetchParents()
  }, [fetchParents])

  const filteredParents = parents.filter(parent => {
    const matchesSearch = parent.user?.email?.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesStatus = filterStatus === 'all' || parent.billing_status === filterStatus
    return matchesSearch && matchesStatus
  })

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-96">
        <LoadingSpinner size="lg" />
      </div>
    )
  }

  const getBillingBadge = (status: string) => {
    switch (status) {
      case 'active':
        return <Badge variant="success">Active</Badge>
      case 'trial':
        return <Badge variant="info">Trial</Badge>
      case 'past_due':
        return <Badge variant="warning">Past Due</Badge>
      case 'canceled':
        return <Badge variant="danger">Canceled</Badge>
      default:
        return <Badge>{status}</Badge>
    }
  }

  const getPlanBadge = (plan: string) => {
    const colors: Record<string, 'success' | 'info' | 'warning'> = {
      basic: 'info',
      standard: 'success',
      premium: 'warning',
    }
    return <Badge variant={colors[plan] || 'default'}>{plan.toUpperCase()}</Badge>
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-gradient-to-r from-blue-600 to-cyan-600 rounded-2xl p-8 text-white shadow-xl">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-4xl font-bold mb-2">👥 User Management</h1>
            <p className="text-blue-100 text-lg">Monitor and manage parent accounts and subscriptions</p>
          </div>
        </div>
      </div>

      {/* Filters */}
      <Card>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-5 w-5" />
            <Input
              placeholder="Search by email..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>
          <select
            className="px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
          >
            <option value="all">All Status</option>
            <option value="active">Active</option>
            <option value="trial">Trial</option>
            <option value="past_due">Past Due</option>
            <option value="canceled">Canceled</option>
          </select>
        </div>
      </Card>

      {/* Users Table */}
      {filteredParents.length === 0 ? (
        <EmptyState
          icon={<UsersIcon className="h-16 w-16" />}
          title="No users found"
          description={parents.length === 0 
            ? "No parent accounts yet" 
            : "Try adjusting your search or filters"}
        />
      ) : (
        <Card className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="bg-gradient-to-r from-gray-50 to-gray-100 border-b-2 border-indigo-200">
                  <th className="text-left py-4 px-6 font-bold text-gray-900">Email</th>
                  <th className="text-left py-4 px-6 font-bold text-gray-900">Plan</th>
                  <th className="text-left py-4 px-6 font-bold text-gray-900">Status</th>
                  <th className="text-left py-4 px-6 font-bold text-gray-900">Children</th>
                  <th className="text-left py-4 px-6 font-bold text-gray-900">Created</th>
                </tr>
              </thead>
              <tbody>
                {filteredParents.map((parent, index) => (
                  <tr
                    key={parent.id}
                    className={`border-b border-gray-100 hover:bg-indigo-50 transition-colors ${
                      index % 2 === 0 ? 'bg-white' : 'bg-gray-50/50'
                    }`}
                  >
                    <td className="py-4 px-6">
                      <div>
                        <p className="font-semibold text-gray-900">{parent.user?.email}</p>
                        <p className="text-xs text-gray-500 font-mono">{parent.id.substring(0, 8)}...</p>
                      </div>
                    </td>
                    <td className="py-4 px-6">
                      {getPlanBadge(parent.plan)}
                    </td>
                    <td className="py-4 px-6">
                      {getBillingBadge(parent.billing_status)}
                    </td>
                    <td className="py-4 px-6">
                      <span className="inline-flex items-center justify-center w-8 h-8 bg-indigo-100 text-indigo-700 font-bold rounded-full">
                        {parent.children?.length || 0}
                      </span>
                    </td>
                    <td className="py-4 px-6 text-gray-600 text-sm">
                      {new Date(parent.created_at).toLocaleDateString('en-US', { 
                        year: 'numeric', 
                        month: 'short', 
                        day: 'numeric' 
                      })}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      {/* Summary Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card className="border-l-4 border-indigo-500">
          <div className="text-center">
            <div className="w-12 h-12 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-xl flex items-center justify-center mx-auto mb-3 shadow-lg">
              <UsersIcon className="h-6 w-6 text-white" />
            </div>
            <p className="text-3xl font-bold text-gray-900">{parents.length}</p>
            <p className="text-sm text-gray-600 font-medium">Total Parents</p>
          </div>
        </Card>
        <Card className="border-l-4 border-green-500">
          <div className="text-center">
            <div className="w-12 h-12 bg-gradient-to-br from-green-500 to-emerald-600 rounded-xl flex items-center justify-center mx-auto mb-3 shadow-lg">
              <Check className="h-6 w-6 text-white" />
            </div>
            <p className="text-3xl font-bold text-green-600">
              {parents.filter(p => p.billing_status === 'active').length}
            </p>
            <p className="text-sm text-gray-600 font-medium">Active</p>
          </div>
        </Card>
        <Card className="border-l-4 border-blue-500">
          <div className="text-center">
            <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-cyan-600 rounded-xl flex items-center justify-center mx-auto mb-3 shadow-lg">
              <Clock className="h-6 w-6 text-white" />
            </div>
            <p className="text-3xl font-bold text-blue-600">
              {parents.filter(p => p.billing_status === 'trial').length}
            </p>
            <p className="text-sm text-gray-600 font-medium">In Trial</p>
          </div>
        </Card>
        <Card className="border-l-4 border-purple-500">
          <div className="text-center">
            <div className="w-12 h-12 bg-gradient-to-br from-purple-500 to-pink-600 rounded-xl flex items-center justify-center mx-auto mb-3 shadow-lg">
              <UsersIcon className="h-6 w-6 text-white" />
            </div>
            <p className="text-3xl font-bold text-purple-600">
              {parents.reduce((sum, p) => sum + (p.children?.length || 0), 0)}
            </p>
            <p className="text-sm text-gray-600 font-medium">Total Children</p>
          </div>
        </Card>
      </div>
    </div>
  )
}

