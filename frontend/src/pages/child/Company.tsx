import { useEffect, useState } from 'react'
import { useChildStore } from '../../store/childStore'
import { Card } from '../../components/common/Card'
import { Button } from '../../components/common/Button'
import { Building2, Sparkles, TrendingUp, Package } from 'lucide-react'
import toast from 'react-hot-toast'

const EMOJI_LOGOS = ['🚀', '🌟', '💡', '🎨', '🎮', '📱', '🏆', '🎯', '💼', '🌈', '⚡', '🔥', '💎', '🎪', '🎭']

export function Company() {
  const { child, company, fetchCompany, createCompany, updateCompany, isLoading } = useChildStore()
  const [isCreating, setIsCreating] = useState(false)
  const [isEditing, setIsEditing] = useState(false)
  const [formData, setFormData] = useState({
    name: '',
    product: '',
    logoUrl: '🚀'
  })

  useEffect(() => {
    fetchCompany()
  }, [fetchCompany])

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!formData.name.trim() || !formData.product.trim()) {
      toast.error('Please fill in all fields')
      return
    }

    try {
      await createCompany({
        name: formData.name,
        product: formData.product,
        logoUrl: formData.logoUrl
      })
      setIsCreating(false)
      toast.success('Company created! 🎉')
    } catch (error) {
      // Error handled in store
    }
  }

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!formData.name.trim() || !formData.product.trim()) {
      toast.error('Please fill in all fields')
      return
    }

    try {
      await updateCompany({
        name: formData.name,
        product: formData.product,
        logo_url: formData.logoUrl
      })
      setIsEditing(false)
      toast.success('Company updated!')
    } catch (error) {
      // Error handled in store
    }
  }

  const startEditing = () => {
    if (company) {
      setFormData({
        name: company.name,
        product: company.product || '',
        logoUrl: company.logo_url || '🚀'
      })
      setIsEditing(true)
    }
  }

  if (!company && !isCreating) {
    return (
      <div className="space-y-6">
        {/* Create Company Banner */}
        <div className="bg-gradient-to-r from-pink-500 to-rose-600 rounded-3xl shadow-2xl p-8 text-white text-center">
          <div className="w-20 h-20 bg-white/20 rounded-2xl flex items-center justify-center mx-auto mb-6">
            <Building2 className="h-10 w-10" />
          </div>
          <h1 className="text-3xl font-bold mb-4">Start Your Dream Company!</h1>
          <p className="text-lg text-white/90 mb-6">
            Create your own virtual company and watch it grow as you learn!
          </p>
          <Button
            onClick={() => setIsCreating(true)}
            className="bg-white text-pink-600 hover:bg-pink-50 font-semibold text-lg px-8 py-4 h-auto"
          >
            <Sparkles className="mr-2 h-6 w-6" />
            Create My Company
          </Button>
        </div>

        {/* Features */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Card className="bg-gradient-to-br from-blue-50 to-indigo-50 border-2 border-blue-200">
            <div className="text-center">
              <div className="w-12 h-12 bg-blue-500 rounded-xl flex items-center justify-center mx-auto mb-3">
                <Building2 className="h-6 w-6 text-white" />
              </div>
              <h3 className="font-bold text-gray-900 mb-2">Name Your Company</h3>
              <p className="text-sm text-gray-600">Choose a cool name that represents your dream!</p>
            </div>
          </Card>

          <Card className="bg-gradient-to-br from-purple-50 to-pink-50 border-2 border-purple-200">
            <div className="text-center">
              <div className="w-12 h-12 bg-purple-500 rounded-xl flex items-center justify-center mx-auto mb-3">
                <Package className="h-6 w-6 text-white" />
              </div>
              <h3 className="font-bold text-gray-900 mb-2">Pick Your Product</h3>
              <p className="text-sm text-gray-600">What will your company create or sell?</p>
            </div>
          </Card>

          <Card className="bg-gradient-to-br from-green-50 to-emerald-50 border-2 border-green-200">
            <div className="text-center">
              <div className="w-12 h-12 bg-green-500 rounded-xl flex items-center justify-center mx-auto mb-3">
                <TrendingUp className="h-6 w-6 text-white" />
              </div>
              <h3 className="font-bold text-gray-900 mb-2">Watch It Grow</h3>
              <p className="text-sm text-gray-600">Earn virtual revenue as you learn!</p>
            </div>
          </Card>
        </div>
      </div>
    )
  }

  if (isCreating || isEditing) {
    return (
      <div className="max-w-2xl mx-auto space-y-6 animate-in fade-in duration-300">
        <div className="bg-gradient-to-r from-purple-500 to-pink-500 rounded-3xl shadow-2xl p-8 text-white">
          <h1 className="text-3xl font-bold mb-2">
            {isCreating ? 'Create Your Company' : 'Update Your Company'}
          </h1>
          <p className="text-lg text-white/90">Fill in the details below</p>
        </div>

        <Card>
          <form onSubmit={isCreating ? handleCreate : handleUpdate} className="space-y-6">
            {/* Company Name */}
            <div>
              <label htmlFor="company-name" className="block text-sm font-semibold text-gray-700 mb-2">
                Company Name *
              </label>
              <input
                id="company-name"
                type="text"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                placeholder="My Awesome Company"
                className={`w-full px-4 py-3 rounded-xl border-2 transition-all ${
                  formData.name.trim() 
                    ? 'border-green-300 focus:border-purple-500' 
                    : 'border-gray-200 focus:border-purple-500'
                } focus:ring-4 focus:ring-purple-100`}
                maxLength={50}
              />
            </div>

            {/* Product/Service */}
            <div>
              <label htmlFor="company-product" className="block text-sm font-semibold text-gray-700 mb-2">
                What does your company do? *
              </label>
              <textarea
                id="company-product"
                value={formData.product}
                onChange={(e) => setFormData({ ...formData, product: e.target.value })}
                placeholder="We make cool gadgets that help people..."
                className={`w-full px-4 py-3 rounded-xl border-2 transition-all resize-none ${
                  formData.product.trim() 
                    ? 'border-green-300 focus:border-purple-500' 
                    : 'border-gray-200 focus:border-purple-500'
                } focus:ring-4 focus:ring-purple-100`}
                rows={4}
                maxLength={200}
              />
            </div>

            {/* Logo Picker */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Choose Your Logo
              </label>
              <div className="grid grid-cols-5 sm:grid-cols-8 gap-3">
                {EMOJI_LOGOS.map(emoji => (
                  <button
                    key={emoji}
                    type="button"
                    onClick={() => setFormData({ ...formData, logoUrl: emoji })}
                    className={`
                      w-full aspect-square rounded-xl text-3xl flex items-center justify-center transition-all transform
                      ${formData.logoUrl === emoji
                        ? 'bg-purple-500 ring-4 ring-purple-300 scale-110 shadow-xl'
                        : 'bg-gray-100 hover:bg-gray-200 hover:scale-105'
                      }
                    `}
                  >
                    {emoji}
                  </button>
                ))}
              </div>
            </div>

            {/* Buttons */}
            <div className="flex gap-4">
              <Button
                type="button"
                variant="outline"
                onClick={() => {
                  const hasChanges = isEditing && company && (
                    formData.name !== company.name ||
                    formData.product !== (company.product || '') ||
                    formData.logoUrl !== (company.logo_url || '🚀')
                  )
                  if (hasChanges && !confirm('Discard changes?')) return
                  setIsCreating(false)
                  setIsEditing(false)
                }}
                className="flex-1 font-bold text-lg py-4 border-3"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={!formData.name.trim() || !formData.product.trim()}
                isLoading={isLoading}
                className="flex-1 bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 font-bold text-lg py-4 shadow-xl"
              >
                {isCreating ? 'Create Company' : 'Save Changes'}
              </Button>
            </div>
          </form>
        </Card>
      </div>
    )
  }

  if (!company) return null

  const virtualRevenue = Math.floor(parseFloat(company.revenue.toString()))

  return (
    <div className="space-y-6">
      {/* Company Header */}
      <div className="bg-gradient-to-r from-pink-500 to-rose-600 rounded-3xl shadow-2xl p-8 text-white">
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="w-20 h-20 bg-white rounded-2xl flex items-center justify-center text-4xl shadow-lg">
              {company.logo_url || '🚀'}
            </div>
            <div>
              <h1 className="text-3xl font-bold mb-2">{company.name}</h1>
              <p className="text-lg text-white/90">{company.product}</p>
            </div>
          </div>
          <Button
            onClick={startEditing}
            variant="outline"
            className="bg-white/20 border-white/30 text-white hover:bg-white/30"
          >
            Edit
          </Button>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Card className="bg-gradient-to-br from-green-400 to-emerald-500 text-white border-none">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-white/80 mb-1">Virtual Revenue</p>
              <p className="text-4xl font-bold">${virtualRevenue.toLocaleString()}</p>
              <p className="text-sm text-white/70 mt-2">Grows as you learn!</p>
            </div>
            <TrendingUp className="h-16 w-16 text-white/30" />
          </div>
        </Card>

        <Card className="bg-gradient-to-br from-blue-400 to-indigo-500 text-white border-none">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-white/80 mb-1">Company Level</p>
              <p className="text-4xl font-bold">{Math.floor(virtualRevenue / 1000) || 1}</p>
              <p className="text-sm text-white/70 mt-2">Keep learning to level up!</p>
            </div>
            <Sparkles className="h-16 w-16 text-white/30" />
          </div>
        </Card>
      </div>

      {/* Company Story */}
      <Card>
        <h2 className="text-2xl font-bold text-gray-900 mb-4">About Your Company</h2>
        <div className="bg-gradient-to-br from-purple-50 to-pink-50 rounded-2xl p-6">
          <p className="text-gray-700 text-lg leading-relaxed">{company.product}</p>
        </div>
      </Card>

      {/* Motivation */}
      <Card className="bg-gradient-to-br from-yellow-50 to-orange-50 border-2 border-yellow-200">
        <div className="flex items-start gap-4">
          <div className="w-12 h-12 bg-yellow-400 rounded-xl flex items-center justify-center flex-shrink-0">
            <Sparkles className="h-6 w-6 text-white" />
          </div>
          <div>
            <h3 className="text-xl font-bold text-gray-900 mb-2">Keep Learning!</h3>
            <p className="text-gray-700">
              Complete more modules to increase your company's virtual revenue and unlock new features!
            </p>
          </div>
        </div>
      </Card>
    </div>
  )
}

