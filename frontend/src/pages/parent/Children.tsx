import { useState, useEffect } from 'react'
import { useParentStore } from '../../store/parentStore'
import { usePaymentStatus } from '../../hooks/usePaymentStatus'
import { canAddChild, getChildLimit, getUpgradeSuggestion, getPlanConfig, getChildLimitDisplay } from '../../utils/planLimits'
import { ChildCard } from '../../components/parent/ChildCard'
import { ChildModal } from '../../components/parent/ChildModal'
import { Button } from '../../components/common/Button'
import { LoadingSpinner } from '../../components/common/LoadingSpinner'
import { UserPlus, Users, CreditCard } from 'lucide-react'
import toast from 'react-hot-toast'

export function Children() {
  const { parent, children, fetchChildren, removeChild, isLoading } = useParentStore()
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [selectedChild, setSelectedChild] = useState<any>(null)
  const [isRemoving, setIsRemoving] = useState(false)
  const paymentStatus = usePaymentStatus()

  useEffect(() => {
    loadData()
  }, [])

  const loadData = async () => {
    await fetchChildren()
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
    setIsModalOpen(true)
  }

  const handleEditChild = (child: any) => {
    setSelectedChild(child)
    setIsModalOpen(true)
  }

  const handleRemoveChild = async (child: any) => {
    if (isRemoving) return
    
    const confirmed = window.confirm(
      `Are you sure you want to remove ${child.name}? They will no longer be able to access their account using their code.`
    )
    
    if (!confirmed) return

    setIsRemoving(true)
    try {
      await removeChild(child.id)
    } catch (error) {
      // Error already handled in store
    } finally {
      setIsRemoving(false)
    }
  }

  const handleCloseModal = () => {
    setIsModalOpen(false)
    setSelectedChild(null)
    // Refresh children list after modal closes
    fetchChildren()
  }

  if (isLoading && children.length === 0) {
    return (
      <div className="flex items-center justify-center h-96">
        <LoadingSpinner size="lg" />
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-3">
            <Users className="h-8 w-8 text-indigo-600" />
            My Children
          </h1>
          <p className="text-gray-600 mt-2">
            Manage your children's accounts and track their learning progress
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
              <CreditCard className="h-5 w-5 mr-2" />
              Payment Required
            </>
          ) : parent && !canAddChild(parent.plan, children.length) ? (
            <>
              <UserPlus className="h-5 w-5 mr-2" />
              Plan Limit Reached
            </>
          ) : (
            <>
              <UserPlus className="h-5 w-5 mr-2" />
              Add Child
            </>
          )}
        </Button>
      </div>

      {/* Children Grid */}
      {children.length === 0 ? (
        <div className="text-center py-12">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-indigo-100 rounded-full mb-4">
            <Users className="h-8 w-8 text-indigo-600" />
          </div>
          <h3 className="text-lg font-semibold text-gray-900 mb-2">
            No children added yet
          </h3>
          <p className="text-gray-600 mb-6">
            {paymentStatus.requiresPayment
              ? 'Update your payment method to add children and start their learning journey.'
              : 'Add your first child to get started with their learning journey!'}
          </p>
          {!paymentStatus.requiresPayment && (!parent || canAddChild(parent.plan, children.length)) && (
            <Button
              onClick={handleAddChild}
              className="bg-indigo-600 hover:bg-indigo-700"
            >
              <UserPlus className="h-5 w-5 mr-2" />
              Add Your First Child
            </Button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {children.map((child) => (
            <ChildCard
              key={child.id}
              child={child}
              onEdit={() => handleEditChild(child)}
              onRemove={() => handleRemoveChild(child)}
            />
          ))}
        </div>
      )}

      {/* Child Modal */}
      <ChildModal
        isOpen={isModalOpen}
        onClose={handleCloseModal}
        child={selectedChild}
      />
    </div>
  )
}

