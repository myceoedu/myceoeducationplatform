import { Card } from '../../components/common/Card'
import { Button } from '../../components/common/Button'
import { ExternalLink, DollarSign, CreditCard, AlertCircle } from 'lucide-react'

export function Billing() {
  const handleOpenStripe = () => {
    window.open('https://dashboard.stripe.com', '_blank')
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Billing & Payments</h1>
        <p className="text-gray-600 mt-1">Manage subscriptions and payment processing</p>
      </div>

      {/* Stripe Dashboard Link */}
      <Card>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-indigo-100 rounded-lg">
              <CreditCard className="h-8 w-8 text-indigo-600" />
            </div>
            <div>
              <h3 className="text-lg font-semibold text-gray-900">Stripe Dashboard</h3>
              <p className="text-sm text-gray-600">
                Manage payments, subscriptions, and billing details in Stripe
              </p>
            </div>
          </div>
          <Button onClick={handleOpenStripe}>
            <ExternalLink className="h-4 w-4 mr-2" />
            Open Stripe
          </Button>
        </div>
      </Card>

      {/* Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card>
          <div className="flex items-center gap-3">
            <div className="p-2 bg-green-100 rounded-lg">
              <DollarSign className="h-6 w-6 text-green-600" />
            </div>
            <div>
              <p className="text-sm text-gray-600">Total Revenue (Sample)</p>
              <p className="text-2xl font-bold text-gray-900">$0</p>
            </div>
          </div>
        </Card>

        <Card>
          <div className="flex items-center gap-3">
            <div className="p-2 bg-blue-100 rounded-lg">
              <CreditCard className="h-6 w-6 text-blue-600" />
            </div>
            <div>
              <p className="text-sm text-gray-600">Active Subscriptions</p>
              <p className="text-2xl font-bold text-gray-900">0</p>
            </div>
          </div>
        </Card>

        <Card>
          <div className="flex items-center gap-3">
            <div className="p-2 bg-red-100 rounded-lg">
              <AlertCircle className="h-6 w-6 text-red-600" />
            </div>
            <div>
              <p className="text-sm text-gray-600">Failed Payments</p>
              <p className="text-2xl font-bold text-gray-900">0</p>
            </div>
          </div>
        </Card>
      </div>

      {/* Setup Instructions */}
      <Card title="Stripe Integration Setup">
        <div className="prose max-w-none">
          <h4 className="font-semibold text-gray-900 mb-2">Getting Started</h4>
          <ol className="space-y-2 text-gray-700">
            <li>Create a Stripe account at <a href="https://stripe.com" target="_blank" rel="noopener noreferrer" className="text-indigo-600 hover:underline">stripe.com</a></li>
            <li>Get your API keys from the Stripe Dashboard</li>
            <li>Add your Stripe publishable key to your <code className="bg-gray-100 px-2 py-1 rounded">.env</code> file</li>
            <li>Set up products and pricing in Stripe</li>
            <li>Configure webhook endpoints for subscription events</li>
          </ol>

          <h4 className="font-semibold text-gray-900 mt-6 mb-2">Required Webhook Events</h4>
          <ul className="space-y-1 text-gray-700">
            <li><code className="bg-gray-100 px-2 py-1 rounded">checkout.session.completed</code></li>
            <li><code className="bg-gray-100 px-2 py-1 rounded">invoice.payment_succeeded</code></li>
            <li><code className="bg-gray-100 px-2 py-1 rounded">invoice.payment_failed</code></li>
            <li><code className="bg-gray-100 px-2 py-1 rounded">customer.subscription.updated</code></li>
            <li><code className="bg-gray-100 px-2 py-1 rounded">customer.subscription.deleted</code></li>
          </ul>
        </div>
      </Card>

      {/* Subscription Plans */}
      <Card title="Subscription Plans">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="p-4 border-2 border-gray-200 rounded-lg">
            <h4 className="font-semibold text-gray-900 mb-2">Basic Plan</h4>
            <p className="text-3xl font-bold text-gray-900 mb-1">$20</p>
            <p className="text-sm text-gray-600 mb-4">per month</p>
            <ul className="space-y-2 text-sm text-gray-700">
              <li>✓ Up to 3 children</li>
              <li>✓ All modules access</li>
              <li>✓ Progress tracking</li>
            </ul>
          </div>

          <div className="p-4 border-2 border-indigo-500 rounded-lg bg-indigo-50">
            <div className="flex items-center justify-between mb-2">
              <h4 className="font-semibold text-gray-900">Standard Plan</h4>
              <span className="text-xs bg-indigo-600 text-white px-2 py-1 rounded">Popular</span>
            </div>
            <p className="text-3xl font-bold text-gray-900 mb-1">$40</p>
            <p className="text-sm text-gray-600 mb-4">per month</p>
            <ul className="space-y-2 text-sm text-gray-700">
              <li>✓ Up to 5 children</li>
              <li>✓ All modules access</li>
              <li>✓ Progress tracking</li>
              <li>✓ Priority support</li>
            </ul>
          </div>

          <div className="p-4 border-2 border-gray-200 rounded-lg">
            <h4 className="font-semibold text-gray-900 mb-2">Premium Plan</h4>
            <p className="text-3xl font-bold text-gray-900 mb-1">$80</p>
            <p className="text-sm text-gray-600 mb-4">per month</p>
            <ul className="space-y-2 text-sm text-gray-700">
              <li>✓ Unlimited children</li>
              <li>✓ All modules access</li>
              <li>✓ Progress tracking</li>
              <li>✓ Priority support</li>
              <li>✓ Custom content</li>
            </ul>
          </div>
        </div>
      </Card>
    </div>
  )
}

