import { useEffect } from 'react'
import { Link, Outlet, useLocation, useNavigate } from 'react-router-dom'
import { useParentStore } from '../../store/parentStore'
import { supabase } from '../../lib/supabase'
import { Button } from '../common/Button'
import { Badge } from '../common/Badge'
import { usePaymentStatus } from '../../hooks/usePaymentStatus'
import { PaymentRequiredBanner } from '../parent/PaymentRequiredBanner'
import { canAddChild, getChildLimitDisplay } from '../../utils/planLimits'
import toast from 'react-hot-toast'
import { LayoutDashboard, Users, CreditCard, Settings, LogOut, GraduationCap, UserPlus } from 'lucide-react'

export function ParentLayout() {
  const { parent, children, fetchParentProfile, fetchChildren, fetchSubscription } = useParentStore()
  const navigate = useNavigate()
  const location = useLocation()
  const paymentStatus = usePaymentStatus()

  useEffect(() => {
    fetchParentProfile()
    fetchChildren()
    fetchSubscription()
  }, [fetchParentProfile, fetchChildren, fetchSubscription])

  const handleLogout = async () => {
    try {
      await supabase.auth.signOut()
      toast.success('Logged out successfully')
      navigate('/parent/login')
    } catch (error: any) {
      toast.error('Failed to logout')
    }
  }

  const navLinks = [
    { to: '/parent/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { to: '/parent/children', label: 'Children', icon: Users },
    { to: '/parent/subscription', label: 'Subscription', icon: CreditCard },
    { to: '/parent/settings', label: 'Settings', icon: Settings },
  ]

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-50 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            {/* Logo */}
            <Link to="/parent/dashboard" className="flex items-center gap-2">
              <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center">
                <GraduationCap className="h-5 w-5 text-white" />
              </div>
              <span className="text-xl font-bold text-gray-900 hidden sm:block">Parent Portal</span>
            </Link>

            {/* Navigation */}
            <nav className="hidden md:flex items-center gap-6">
              {navLinks.map((link) => {
                const Icon = link.icon
                const isActive = location.pathname === link.to || location.pathname.startsWith(link.to + '/')
                return (
                  <Link
                    key={link.to}
                    to={link.to}
                    className={`flex items-center gap-2 px-3 py-2 rounded-lg transition-colors ${
                      isActive
                        ? 'bg-indigo-50 text-indigo-600'
                        : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                    }`}
                  >
                    <Icon className="h-4 w-4" />
                    <span className="font-medium text-sm">{link.label}</span>
                  </Link>
                )
              })}
            </nav>

            {/* Right section */}
            <div className="flex items-center gap-4">
              {/* Billing Status */}
              {parent && (
                <Badge 
                  variant={
                    paymentStatus.requiresPayment ? 'danger' : 
                    paymentStatus.isTrialing ? 'warning' : 
                    'success'
                  }
                  className="hidden sm:flex"
                >
                  {paymentStatus.requiresPayment ? 'Payment Required' :
                   paymentStatus.isTrialing ? 'Trial' :
                   parent.plan.charAt(0).toUpperCase() + parent.plan.slice(1)}
                </Badge>
              )}

              {/* Add Child Button */}
              <Button
                onClick={() => navigate('/parent/dashboard?action=add-child')}
                size="sm"
                disabled={paymentStatus.requiresPayment || (parent ? !canAddChild(parent.plan, children.length) : true)}
                className={
                  paymentStatus.requiresPayment || (parent && !canAddChild(parent.plan, children.length))
                    ? 'hidden lg:flex bg-gray-400 cursor-not-allowed'
                    : 'hidden lg:flex bg-indigo-600 hover:bg-indigo-700'
                }
                title={
                  paymentStatus.requiresPayment 
                    ? 'Please update your payment method' 
                    : parent && !canAddChild(parent.plan, children.length)
                    ? `You've reached your ${parent.plan} plan limit of ${getChildLimitDisplay(parent.plan)} children. Upgrade to add more.`
                    : 'Add a new child account'
                }
              >
                <UserPlus className="h-4 w-4 mr-2" />
                Add Child
              </Button>

              {/* User Info */}
              {parent && (
                <div className="hidden sm:flex items-center gap-2 text-sm">
                  <div className="w-8 h-8 bg-indigo-100 rounded-full flex items-center justify-center">
                    <span className="text-indigo-600 font-semibold">
                      {parent.user?.email?.charAt(0).toUpperCase() || 'P'}
                    </span>
                  </div>
                  <span className="text-gray-700 max-w-[150px] truncate hidden lg:block">
                    {parent.user?.email}
                  </span>
                </div>
              )}

              {/* Logout Button */}
              <Button
                onClick={handleLogout}
                variant="outline"
                size="sm"
                className="text-gray-600"
              >
                <LogOut className="h-4 w-4 mr-2" />
                <span className="hidden sm:inline">Logout</span>
              </Button>
            </div>
          </div>
        </div>
      </header>

      {/* Payment Required Banner */}
      <PaymentRequiredBanner paymentStatus={paymentStatus} />

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Outlet />
      </main>
    </div>
  )
}

