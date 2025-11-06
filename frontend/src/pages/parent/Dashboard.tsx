import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { useParentStore } from '../../store/parentStore'
import { usePaymentStatus } from '../../hooks/usePaymentStatus'
import { SubscriptionSummary } from '../../components/parent/SubscriptionSummary'
import { ChildCard } from '../../components/parent/ChildCard'
import { ChildModal } from '../../components/parent/ChildModal'
import { Button } from '../../components/common/Button'
import { EmptyState } from '../../components/common/EmptyState'
import { LoadingSpinner } from '../../components/common/LoadingSpinner'
import { Modal } from '../../components/common/Modal'
import { Badge } from '../../components/common/Badge'
import { canAddChild, getChildLimit, getChildLimitDisplay, getRemainingSlots, getUpgradeSuggestion, getPlanConfig } from '../../utils/planLimits'
import toast from 'react-hot-toast'
import { UserPlus, Users, AlertTriangle, CreditCard } from 'lucide-react'

export function Dashboard() {
  const {
    parent,
    children,
    subscription,
    fetchParentProfile,
    fetchChildren,
    fetchSubscription,
    removeChild,
    isLoading
  } = useParentStore()

  const [searchParams, setSearchParams] = useSearchParams()
  const [isChildModalOpen, setIsChildModalOpen] = useState(false)
  const [selectedChild, setSelectedChild] = useState<any>(null)
  const [deleteConfirmChild, setDeleteConfirmChild] = useState<any>(null)
  const paymentStatus = usePaymentStatus()

  useEffect(() => {
    loadData()
  }, [])

  useEffect(() => {
    // Check for action param (e.g., ?action=add-child)
    if (searchParams.get('action') === 'add-child') {
      setIsChildModalOpen(true)
      searchParams.delete('action')
      setSearchParams(searchParams)
    }
  }, [searchParams, setSearchParams])

  const loadData = async () => {
    await Promise.all([
      fetchParentProfile(),
      fetchChildren(),
      fetchSubscription()
    ])
  }

  const handleAddChild = () => {
    if (!parent) return
    
    // Check payment status first
    if (paymentStatus.requiresPayment) {
      toast.error('Please update your payment method to add children', { duration: 5000 })
      return
    }
    
    // Check if user can add more children based on plan limit
    if (!canAddChild(parent.plan, children.length)) {
      const limit = getChildLimit(parent.plan)
      const upgradePlan = getUpgradeSuggestion(parent.plan)
      
      if (upgradePlan) {
        const upgradeConfig = getPlanConfig(upgradePlan)
        toast.error(
          `You've reached your ${parent.plan.charAt(0).toUpperCase() + parent.plan.slice(1)} plan limit of ${limit} ${limit === 1 ? 'child' : 'children'}. Upgrade to ${upgradePlan.charAt(0).toUpperCase() + upgradePlan.slice(1)} (${upgradeConfig.childLimit === 99 ? 'unlimited' : upgradeConfig.childLimit} children) to add more!`,
          { duration: 6000 }
        )
      } else {
        toast.error(
          `You've reached the maximum limit of ${limit === 99 ? 'unlimited' : limit} children for your Premium plan.`,
          { duration: 5000 }
        )
      }
      return
    }
    
    setSelectedChild(null)
    setIsChildModalOpen(true)
  }

  const handleEditChild = (child: any) => {
    setSelectedChild(child)
    setIsChildModalOpen(true)
  }

  const handleRemoveClick = (child: any) => {
    setDeleteConfirmChild(child)
  }

  const handleConfirmRemove = async () => {
    if (deleteConfirmChild) {
      try {
        await removeChild(deleteConfirmChild.id)
        setDeleteConfirmChild(null)
      } catch (error) {
        // Error already handled in store
      }
    }
  }

  if (isLoading && !parent) {
    return (
      <div className="flex items-center justify-center h-96">
        <LoadingSpinner size="lg" />
      </div>
    )
  }

  return (
    <div className="space-y-8">
      {/* Welcome Header */}
      <div className="bg-linear-to-r from-indigo-600 to-purple-600 rounded-2xl p-8 text-white shadow-xl">
        <h1 className="text-3xl font-bold mb-2">
          Welcome Back! 👋
        </h1>
        <p className="text-indigo-100 text-lg">
          Manage your children's learning journey and track their progress
        </p>
      </div>

      {/* Subscription Summary */}
      <SubscriptionSummary
        parent={parent}
        subscription={subscription}
        childrenCount={children.length}
      />

      {/* Children Section */}
      <div>
        <div className="flex items-center justify-between mb-6">
          <div className="flex-1">
            <div className="flex items-center gap-3">
              <h2 className="text-2xl font-bold text-gray-900">My Children</h2>
              {parent && (
                <Badge variant={getRemainingSlots(parent.plan, children.length) > 0 ? 'success' : 'warning'}>
                  {children.length} / {getChildLimitDisplay(parent.plan)} {parent.plan === 'premium' ? '' : getChildLimit(parent.plan) === 1 ? 'child' : 'children'}
                </Badge>
              )}
            </div>
            <p className="text-gray-600 mt-1">
              {children.length === 0
                ? 'Add your first child to get started'
                : parent && parent.plan === 'premium'
                ? `Unlimited children on your Premium plan`
                : parent && getRemainingSlots(parent.plan, children.length) > 0
                ? `${getRemainingSlots(parent.plan, children.length)} ${getRemainingSlots(parent.plan, children.length) === 1 ? 'slot' : 'slots'} remaining on your ${parent.plan.charAt(0).toUpperCase() + parent.plan.slice(1)} plan`
                : `Plan limit reached - Upgrade to add more children`
              }
            </p>
          </div>
          <Button
            onClick={handleAddChild}
            disabled={paymentStatus.requiresPayment || (parent ? !canAddChild(parent.plan, children.length) : true)}
            className={
              paymentStatus.requiresPayment || (parent && !canAddChild(parent.plan, children.length))
                ? 'bg-gray-400 cursor-not-allowed'
                : 'bg-indigo-600 hover:bg-indigo-700'
            }
            title={
              paymentStatus.requiresPayment 
                ? 'Please update your payment method' 
                : parent && !canAddChild(parent.plan, children.length)
                ? `You've reached your ${parent.plan} plan limit of ${getChildLimitDisplay(parent.plan)} children. ${getUpgradeSuggestion(parent.plan) ? 'Upgrade to add more.' : ''}`
                : 'Add a new child account'
            }
          >
            {paymentStatus.requiresPayment ? (
              <>
                <CreditCard className="h-4 w-4 mr-2" />
                Payment Required
              </>
            ) : parent && !canAddChild(parent.plan, children.length) ? (
              <>
                <UserPlus className="h-4 w-4 mr-2" />
                Plan Limit Reached
              </>
            ) : (
              <>
                <UserPlus className="h-4 w-4 mr-2" />
                Add Child
              </>
            )}
          </Button>
        </div>

        {/* Children Grid */}
        {children.length === 0 ? (
          <EmptyState
            icon={<Users className="h-16 w-16" />}
            title="No children added yet"
            description={
              paymentStatus.requiresPayment
                ? "Update your payment method to add children and start their learning journey."
                : "Add your first child to start their learning journey. They'll get a unique access code to log in and access learning modules."
            }
            action={
              paymentStatus.requiresPayment
                ? undefined
                : {
                    label: 'Add Your First Child',
                    onClick: handleAddChild
                  }
            }
          />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {children.map((child) => (
              <ChildCard
                key={child.id}
                child={child}
                onEdit={() => handleEditChild(child)}
                onRemove={() => handleRemoveClick(child)}
              />
            ))}
          </div>
        )}
      </div>

      {/* Child Modal */}
      <ChildModal
        isOpen={isChildModalOpen}
        onClose={() => {
          setIsChildModalOpen(false)
          setSelectedChild(null)
        }}
        child={selectedChild}
      />

      {/* Delete Confirmation Modal */}
      <Modal
        isOpen={!!deleteConfirmChild}
        onClose={() => setDeleteConfirmChild(null)}
        title="Remove Child"
      >
        <div className="space-y-4">
            <div className="flex items-start gap-3 p-4 bg-red-50 rounded-lg border border-red-200">
            <AlertTriangle className="h-5 w-5 text-red-600 shrink-0 mt-0.5" />
            <div>
              <h4 className="font-semibold text-red-900 text-sm mb-1">
                Are you sure?
              </h4>
              <p className="text-sm text-red-800">
                This will deactivate {deleteConfirmChild?.name}'s account. Their access code will no longer work.
                You can restore access within 30 days by contacting support.
              </p>
            </div>
          </div>

          <div className="flex gap-3">
            <Button
              onClick={() => setDeleteConfirmChild(null)}
              variant="outline"
              className="flex-1"
            >
              Cancel
            </Button>
            <Button
              onClick={handleConfirmRemove}
              className="flex-1 bg-red-600 hover:bg-red-700 text-white"
            >
              Remove Child
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  )
}

