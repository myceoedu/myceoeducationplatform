import { useState, useEffect } from 'react'
import { useParentStore } from '../../store/parentStore'
import { Card } from '../../components/common/Card'
import { Button } from '../../components/common/Button'
import { Input } from '../../components/common/Input'
import { LoadingSpinner } from '../../components/common/LoadingSpinner'
import { supabase } from '../../lib/supabase'
import toast from 'react-hot-toast'
import { User, Mail, Lock, Bell, Shield } from 'lucide-react'

export function Settings() {
  const { parent, fetchParentProfile, isLoading } = useParentStore()
  const [email, setEmail] = useState('')
  const [notifications, setNotifications] = useState({
    childAchievements: true,
    weeklyDigest: true,
    productUpdates: false
  })

  useEffect(() => {
    loadData()
  }, [])

  const loadData = async () => {
    await fetchParentProfile()
    // Load user email
    const { data: { user } } = await supabase.auth.getUser()
    if (user) {
      setEmail(user.email || '')
    }
  }

  const handleSaveProfile = () => {
    toast.success('Profile settings saved!')
  }

  const handleSaveNotifications = () => {
    toast.success('Notification preferences saved!')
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
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Settings</h1>
        <p className="text-gray-600 mt-2">Manage your account settings and preferences</p>
      </div>

      {/* Account Information */}
      <Card title="Account Information">
        <div className="space-y-6">
          <div>
            <label htmlFor="settings-email" className="block text-sm font-medium text-gray-700 mb-2">
              Email Address
            </label>
            <div className="relative">
              <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
              <Input
                id="settings-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="pl-10"
                disabled
              />
            </div>
            <p className="text-xs text-gray-500 mt-1">
              Contact support to change your email address
            </p>
          </div>

          <div>
            <label htmlFor="settings-plan" className="block text-sm font-medium text-gray-700 mb-2">
              Current Plan
            </label>
            <div className="flex items-center gap-3">
              <Input
                id="settings-plan"
                value={parent?.plan.charAt(0).toUpperCase() + parent?.plan.slice(1)}
                disabled
              />
              <Button variant="outline" size="sm">
                Change Plan
              </Button>
            </div>
          </div>

          <Button onClick={handleSaveProfile} className="bg-indigo-600 hover:bg-indigo-700">
            Save Changes
          </Button>
        </div>
      </Card>

      {/* Password */}
      <Card title="Password & Security">
        <div className="space-y-4">
          <p className="text-sm text-gray-600">
            Keep your account secure by using a strong password
          </p>
          <Button variant="outline">
            <Lock className="h-4 w-4 mr-2" />
            Change Password
          </Button>
        </div>
      </Card>

      {/* Notification Preferences */}
      <Card title="Notification Preferences">
        <div className="space-y-4">
          <p className="text-sm text-gray-600 mb-4">
            Choose what updates you'd like to receive
          </p>

          <label className="flex items-center justify-between p-4 bg-gray-50 rounded-lg cursor-pointer hover:bg-gray-100">
            <div className="flex items-start gap-3">
              <Bell className="h-5 w-5 text-indigo-600 mt-0.5" />
              <div>
                <p className="font-medium text-gray-900">Child Achievements</p>
                <p className="text-sm text-gray-600">Get notified when your children earn badges and complete modules</p>
              </div>
            </div>
            <input
              type="checkbox"
              checked={notifications.childAchievements}
              onChange={(e) => setNotifications({ ...notifications, childAchievements: e.target.checked })}
              className="h-5 w-5 text-indigo-600 rounded"
            />
          </label>

          <label className="flex items-center justify-between p-4 bg-gray-50 rounded-lg cursor-pointer hover:bg-gray-100">
            <div className="flex items-start gap-3">
              <Mail className="h-5 w-5 text-indigo-600 mt-0.5" />
              <div>
                <p className="font-medium text-gray-900">Weekly Progress Digest</p>
                <p className="text-sm text-gray-600">Receive a weekly summary of your children's progress</p>
              </div>
            </div>
            <input
              type="checkbox"
              checked={notifications.weeklyDigest}
              onChange={(e) => setNotifications({ ...notifications, weeklyDigest: e.target.checked })}
              className="h-5 w-5 text-indigo-600 rounded"
            />
          </label>

          <label className="flex items-center justify-between p-4 bg-gray-50 rounded-lg cursor-pointer hover:bg-gray-100">
            <div className="flex items-start gap-3">
              <Shield className="h-5 w-5 text-indigo-600 mt-0.5" />
              <div>
                <p className="font-medium text-gray-900">Product Updates</p>
                <p className="text-sm text-gray-600">News about new features and platform updates</p>
              </div>
            </div>
            <input
              type="checkbox"
              checked={notifications.productUpdates}
              onChange={(e) => setNotifications({ ...notifications, productUpdates: e.target.checked })}
              className="h-5 w-5 text-indigo-600 rounded"
            />
          </label>

          <Button onClick={handleSaveNotifications} className="bg-indigo-600 hover:bg-indigo-700">
            Save Preferences
          </Button>
        </div>
      </Card>

      {/* Danger Zone */}
      <Card title="Danger Zone">
        <div className="space-y-4">
          <div className="p-4 bg-red-50 border border-red-200 rounded-lg">
            <h4 className="font-semibold text-red-900 text-sm mb-2">Delete Account</h4>
            <p className="text-sm text-red-800 mb-3">
              Permanently delete your account and all associated data. This action cannot be undone.
            </p>
            <Button variant="outline" className="text-red-600 hover:bg-red-50 border-red-300">
              Delete Account
            </Button>
          </div>
        </div>
      </Card>
    </div>
  )
}

