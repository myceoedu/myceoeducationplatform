import { Link, useNavigate } from 'react-router-dom'
import { Button } from '../components/common/Button'
import { 
  GraduationCap, 
  Users, 
  Trophy, 
  TrendingUp, 
  CheckCircle, 
  ArrowRight,
  Sparkles,
  Building2,
  BarChart3
} from 'lucide-react'

export function Landing() {
  const navigate = useNavigate()

  const plans = [
    {
      name: 'Basic',
      price: '$9.99',
      annualPrice: '$99.99',
      childLimit: '1 child',
      features: [
        'Access to all learning modules',
        'Progress tracking',
        'Achievement system',
        'Virtual company builder',
        'Parent dashboard',
        'Email support'
      ],
      cta: 'Start Free Trial',
      popular: false
    },
    {
      name: 'Standard',
      price: '$19.99',
      annualPrice: '$199.99',
      childLimit: 'Up to 5 children',
      features: [
        'Everything in Basic',
        'Up to 5 children',
        'Advanced analytics',
        'Weekly progress reports',
        'Priority email support',
        'Export progress reports'
      ],
      cta: 'Start Free Trial',
      popular: true
    },
    {
      name: 'Premium',
      price: '$29.99',
      annualPrice: '$299.99',
      childLimit: 'Unlimited children',
      features: [
        'Everything in Standard',
        'Unlimited children',
        'Premium content access',
        'Dedicated support',
        'Custom learning paths',
        'Early access to new features'
      ],
      cta: 'Start Free Trial',
      popular: false
    }
  ]

  const features = [
    {
      icon: GraduationCap,
      title: 'Structured Learning Path',
      description: 'Progressive modules teaching money management and entrepreneurship skills'
    },
    {
      icon: Building2,
      title: 'Company Builder',
      description: 'Virtual business simulator where kids create and manage their own company'
    },
    {
      icon: Trophy,
      title: 'Achievements & Badges',
      description: 'Gamified learning with XP, levels, and achievement badges to keep kids engaged'
    },
    {
      icon: BarChart3,
      title: 'Progress Tracking',
      description: 'Detailed insights into your child\'s learning journey and accomplishments'
    }
  ]

  return (
    <div className="min-h-screen bg-white">
      {/* Header */}
      <header className="border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center">
              <GraduationCap className="h-8 w-8 text-indigo-600" />
              <span className="ml-2 text-xl font-bold text-gray-900">MoneyKids LMS</span>
            </div>
            <nav className="hidden md:flex space-x-8">
              <a href="#features" className="text-gray-700 hover:text-indigo-600 transition-colors">
                Features
              </a>
              <a href="#pricing" className="text-gray-700 hover:text-indigo-600 transition-colors">
                Pricing
              </a>
              <a href="#faq" className="text-gray-700 hover:text-indigo-600 transition-colors">
                FAQ
              </a>
            </nav>
            <div className="flex items-center space-x-4">
              <Link 
                to="/auth/login" 
                className="text-gray-700 hover:text-indigo-600 transition-colors"
              >
                Login
              </Link>
              <Button onClick={() => navigate('/parent/signup')}>
                Start Free Trial
              </Button>
            </div>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 bg-gradient-to-br from-indigo-50 via-purple-50 to-pink-50">
        <div className="max-w-7xl mx-auto">
          <div className="text-center">
            <h1 className="text-5xl md:text-6xl font-bold text-gray-900 mb-6">
              Teach Your Kids About
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-600 to-purple-600">
                {' '}Money & Business
              </span>
            </h1>
            <p className="text-xl text-gray-600 mb-8 max-w-3xl mx-auto">
              An engaging learning platform where children ages 6-16 learn financial literacy 
              and entrepreneurship through interactive modules, games, and a virtual company builder.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button 
                size="lg" 
                onClick={() => navigate('/parent/signup')}
                className="text-lg px-8 py-3"
              >
                Start Free 30-Day Trial <ArrowRight className="ml-2 h-5 w-5" />
              </Button>
              <Button 
                size="lg" 
                variant="secondary"
                onClick={() => navigate('/child/login')}
                className="text-lg px-8 py-3"
              >
                <Sparkles className="mr-2 h-5 w-5" />
                Child Login
              </Button>
            </div>
            <p className="mt-4 text-sm text-gray-500">
              No credit card required • Cancel anytime
            </p>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="py-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-gray-900 mb-4">
              Everything Your Child Needs to Learn
            </h2>
            <p className="text-xl text-gray-600">
              Comprehensive tools and features designed for effective learning
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            {features.map((feature, index) => {
              const Icon = feature.icon
              return (
                <div key={index} className="text-center">
                  <div className="inline-flex items-center justify-center w-16 h-16 bg-indigo-100 rounded-2xl mb-4">
                    <Icon className="h-8 w-8 text-indigo-600" />
                  </div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">
                    {feature.title}
                  </h3>
                  <p className="text-gray-600">
                    {feature.description}
                  </p>
                </div>
              )
            })}
          </div>
        </div>
      </section>

      {/* Pricing Section */}
      <section id="pricing" className="py-20 px-4 sm:px-6 lg:px-8 bg-gray-50">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-gray-900 mb-4">
              Simple, Transparent Pricing
            </h2>
            <p className="text-xl text-gray-600 mb-8">
              Choose the perfect plan for your family
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8 max-w-6xl mx-auto">
            {plans.map((plan, index) => (
              <div
                key={index}
                className={`bg-white rounded-2xl shadow-lg p-8 relative ${
                  plan.popular ? 'ring-2 ring-indigo-600 transform scale-105' : ''
                }`}
              >
                {plan.popular && (
                  <div className="absolute top-0 left-1/2 transform -translate-x-1/2 -translate-y-1/2">
                    <span className="bg-indigo-600 text-white px-4 py-1 rounded-full text-sm font-medium">
                      Most Popular
                    </span>
                  </div>
                )}

                <div className="text-center mb-6">
                  <h3 className="text-2xl font-bold text-gray-900 mb-2">{plan.name}</h3>
                  <div className="flex items-baseline justify-center mb-2">
                    <span className="text-4xl font-bold text-gray-900">{plan.price}</span>
                    <span className="text-gray-600 ml-2">/month</span>
                  </div>
                  <p className="text-sm text-gray-500">or {plan.annualPrice}/year</p>
                  <p className="text-indigo-600 font-medium mt-2">{plan.childLimit}</p>
                </div>

                <ul className="space-y-3 mb-8">
                  {plan.features.map((feature, idx) => (
                    <li key={idx} className="flex items-start">
                      <CheckCircle className="h-5 w-5 text-green-500 mr-2 flex-shrink-0 mt-0.5" />
                      <span className="text-gray-600">{feature}</span>
                    </li>
                  ))}
                </ul>

                <Button
                  className="w-full"
                  variant={plan.popular ? 'primary' : 'secondary'}
                  onClick={() => navigate('/parent/signup')}
                >
                  {plan.cta}
                </Button>
              </div>
            ))}
          </div>

          <p className="text-center text-gray-600 mt-8">
            All plans include a 30-day free trial. No credit card required to start.
          </p>
        </div>
      </section>

      {/* FAQ Section */}
      <section id="faq" className="py-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-gray-900 mb-4">
              Frequently Asked Questions
            </h2>
          </div>

          <div className="space-y-6">
            {[
              {
                q: 'How does the free trial work?',
                a: 'Start with a 30-day free trial. No credit card required. Cancel anytime before the trial ends without any charges.'
              },
              {
                q: 'What age group is this for?',
                a: 'Our platform is designed for children ages 6-16, with content adapted to different skill levels.'
              },
              {
                q: 'How do children log in?',
                a: 'Each child gets a unique 6-character access code. They simply enter the code to access their personalized learning dashboard.'
              },
              {
                q: 'Can I add more children later?',
                a: 'Yes! You can add or remove children at any time. Just make sure your plan supports the number of children you want.'
              },
              {
                q: 'What payment methods do you accept?',
                a: 'We accept all major credit cards, debit cards, and digital payment methods through our secure payment partner Stripe.'
              }
            ].map((faq, index) => (
              <div key={index} className="bg-white rounded-lg shadow p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-2">{faq.q}</h3>
                <p className="text-gray-600">{faq.a}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 bg-gradient-to-r from-indigo-600 to-purple-600">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-4xl font-bold text-white mb-4">
            Ready to Start Your Child's Financial Journey?
          </h2>
          <p className="text-xl text-indigo-100 mb-8">
            Join thousands of parents helping their children learn essential money skills.
          </p>
          <Button 
            size="lg" 
            className="bg-white text-indigo-600 hover:bg-gray-100 text-lg px-8 py-3"
            onClick={() => navigate('/parent/signup')}
          >
            Start Free 30-Day Trial <ArrowRight className="ml-2 h-5 w-5" />
          </Button>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-gray-400 py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="grid md:grid-cols-4 gap-8">
            <div>
              <div className="flex items-center mb-4">
                <GraduationCap className="h-6 w-6 text-indigo-400" />
                <span className="ml-2 text-lg font-bold text-white">MoneyKids LMS</span>
              </div>
              <p className="text-sm">
                Empowering the next generation with financial literacy and entrepreneurial skills.
              </p>
            </div>
            <div>
              <h4 className="text-white font-semibold mb-4">Product</h4>
              <ul className="space-y-2 text-sm">
                <li><a href="#features" className="hover:text-white transition-colors">Features</a></li>
                <li><a href="#pricing" className="hover:text-white transition-colors">Pricing</a></li>
                <li><Link to="/parent/signup" className="hover:text-white transition-colors">Sign Up</Link></li>
              </ul>
            </div>
            <div>
              <h4 className="text-white font-semibold mb-4">Support</h4>
              <ul className="space-y-2 text-sm">
                <li><a href="#faq" className="hover:text-white transition-colors">FAQ</a></li>
                <li><a href="mailto:support@moneykidslms.com" className="hover:text-white transition-colors">Contact</a></li>
              </ul>
            </div>
            <div>
              <h4 className="text-white font-semibold mb-4">Legal</h4>
              <ul className="space-y-2 text-sm">
                <li><a href="#" className="hover:text-white transition-colors">Privacy Policy</a></li>
                <li><a href="#" className="hover:text-white transition-colors">Terms of Service</a></li>
              </ul>
            </div>
          </div>
          <div className="border-t border-gray-800 mt-8 pt-8 text-sm text-center">
            <p>&copy; 2025 MoneyKids LMS. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  )
}

