import { useState, useEffect } from 'react'
import { Modal } from '../common/Modal'
import { Button } from '../common/Button'
import { Input } from '../common/Input'
import { Select } from '../common/Select'
import { useParentStore } from '../../store/parentStore'
import { formatChildCode } from '../../utils/childCodeGenerator'
import toast from 'react-hot-toast'
import { Copy, Check, QrCode } from 'lucide-react'

interface ChildModalProps {
  isOpen: boolean
  onClose: () => void
  child?: any // Existing child for editing
}

export function ChildModal({ isOpen, onClose, child }: ChildModalProps) {
  const { addChild, updateChild, isLoading } = useParentStore()
  const [name, setName] = useState('')
  const [age, setAge] = useState(6)
  const [gender, setGender] = useState<'male' | 'female' | ''>('')
  const [showSuccess, setShowSuccess] = useState(false)
  const [generatedCode, setGeneratedCode] = useState('')
  const [copied, setCopied] = useState(false)

  const isEditing = !!child

  useEffect(() => {
    if (child) {
      setName(child.name)
      setAge(child.age)
      setGender(child.gender || '')
    } else {
      // Reset form
      setName('')
      setAge(6)
      setGender('')
      setShowSuccess(false)
      setGeneratedCode('')
    }
  }, [child, isOpen])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    try {
      if (isEditing) {
        await updateChild(child.id, {
          name,
          age,
          gender: gender || null
        })
        toast.success('Child updated successfully!')
        onClose()
      } else {
        const newChild = await addChild({
          name,
          age,
          gender: gender || null
        })
        setGeneratedCode(newChild.code)
        setShowSuccess(true)
      }
    } catch (error) {
      // Error already handled in store
    }
  }

  const handleCopyCode = () => {
    navigator.clipboard.writeText(generatedCode)
    setCopied(true)
    toast.success('Code copied to clipboard!')
    setTimeout(() => setCopied(false), 2000)
  }

  const handleClose = () => {
    setShowSuccess(false)
    setGeneratedCode('')
    setCopied(false)
    onClose()
  }

  return (
    <Modal
      isOpen={isOpen}
      onClose={handleClose}
      title={isEditing ? 'Edit Child' : 'Add New Child'}
    >
      {!showSuccess ? (
        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label htmlFor="child-name" className="block text-sm font-medium text-gray-700 mb-2">
              Child's Name *
            </label>
            <Input
              id="child-name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Enter child's name"
              required
              minLength={2}
              maxLength={50}
            />
          </div>

          <div>
            <label htmlFor="child-age" className="block text-sm font-medium text-gray-700 mb-2">
              Age *
            </label>
            <Select
              id="child-age"
              value={age?.toString() || '6'}
              onChange={(e) => {
                const parsedAge = parseInt(e.target.value, 10)
                if (!isNaN(parsedAge)) {
                  setAge(parsedAge)
                }
              }}
              required
            >
              {Array.from({ length: 11 }, (_, i) => i + 6).map((ageOption) => (
                <option key={ageOption} value={ageOption}>
                  {ageOption} years old
                </option>
              ))}
            </Select>
            <p className="mt-1 text-xs text-gray-500">Ages 6-16 supported</p>
          </div>

          <div>
            <label htmlFor="child-gender" className="block text-sm font-medium text-gray-700 mb-2">
              Gender (Optional)
            </label>
            <Select
              id="child-gender"
              value={gender}
              onChange={(e) => setGender(e.target.value as any)}
            >
              <option value="">Select gender (Optional)</option>
              <option value="male">Male</option>
              <option value="female">Female</option>
            </Select>
          </div>

          <div className="flex gap-3 pt-4">
            <Button
              type="button"
              variant="outline"
              onClick={handleClose}
              className="flex-1"
              disabled={isLoading}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              isLoading={isLoading}
              className="flex-1 bg-indigo-600 hover:bg-indigo-700"
            >
              {isEditing ? 'Save Changes' : 'Add Child'}
            </Button>
          </div>
        </form>
      ) : (
        <div className="text-center space-y-6">
          {/* Success Message */}
          <div className="inline-flex items-center justify-center w-16 h-16 bg-green-100 rounded-full">
            <Check className="h-8 w-8 text-green-600" />
          </div>
          
          <div>
            <h3 className="text-lg font-semibold text-gray-900 mb-2">
              Child Added Successfully!
            </h3>
            <p className="text-sm text-gray-600">
              Here's {name}'s unique access code. They'll need this to log in.
            </p>
          </div>

          {/* Access Code Display */}
          <div className="bg-gradient-to-br from-indigo-50 to-purple-50 rounded-2xl p-6 border-2 border-indigo-200">
            <div className="text-xs font-medium text-indigo-600 uppercase tracking-wider mb-2">
              Access Code
            </div>
            <div className="text-4xl font-bold text-gray-900 tracking-widest mb-4 font-mono">
              {formatChildCode(generatedCode)}
            </div>
            <Button
              onClick={handleCopyCode}
              variant="outline"
              className={`w-full ${copied ? 'bg-green-50 border-green-300' : ''}`}
            >
              {copied ? (
                <>
                  <Check className="h-4 w-4 mr-2 text-green-600" />
                  <span className="text-green-600">Copied!</span>
                </>
              ) : (
                <>
                  <Copy className="h-4 w-4 mr-2" />
                  Copy Code
                </>
              )}
            </Button>
          </div>

          {/* QR Code Placeholder */}
          <div className="bg-white border-2 border-dashed border-gray-300 rounded-xl p-8">
            <QrCode className="h-12 w-12 text-gray-400 mx-auto mb-2" />
            <p className="text-xs text-gray-500">QR code generation coming soon</p>
          </div>

          {/* Instructions */}
          <div className="bg-blue-50 rounded-xl p-4 text-left">
            <h4 className="font-semibold text-blue-900 text-sm mb-2">
              Next Steps:
            </h4>
            <ol className="text-sm text-blue-800 space-y-1 list-decimal list-inside">
              <li>Share this code with {name}</li>
              <li>Have them visit the child login page</li>
              <li>They'll enter the code to access their learning dashboard</li>
            </ol>
          </div>

          <Button
            onClick={handleClose}
            className="w-full bg-indigo-600 hover:bg-indigo-700"
          >
            Done
          </Button>
        </div>
      )}
    </Modal>
  )
}

