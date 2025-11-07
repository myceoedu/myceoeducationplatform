import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'

// Public pages
import { Landing } from './pages/Landing'
import { Login } from './pages/auth/Login'
import { AdminLogin } from './pages/auth/AdminLogin'
import { ParentLogin } from './pages/auth/ParentLogin'
import { ParentSignup } from './pages/auth/ParentSignup'
import { ForgotPassword } from './pages/auth/ForgotPassword'
import { ResetPassword } from './pages/auth/ResetPassword'
import { ChildLogin } from './pages/auth/ChildLogin'

// Layouts
import { AdminLayout } from './components/layout/AdminLayout'
import { ParentLayout } from './components/layout/ParentLayout'
import { ChildLayout } from './components/layout/ChildLayout'
import { ProtectedRoute } from './components/auth/ProtectedRoute'
import { ChildProtectedRoute } from './components/auth/ChildProtectedRoute'

// Admin pages
import { Dashboard } from './pages/admin/Dashboard'
import { Modules } from './pages/admin/Modules'
import { ModuleEditor } from './pages/admin/ModuleEditor'
import { Users } from './pages/admin/Users'
import { Analytics } from './pages/admin/Analytics'
import { Billing } from './pages/admin/Billing'

// Parent pages
import { Dashboard as ParentDashboard } from './pages/parent/Dashboard'
import { Children } from './pages/parent/Children'
import { ChildDetail } from './pages/parent/ChildDetail'
import { Subscription } from './pages/parent/Subscription'
import { Settings } from './pages/parent/Settings'

// Child pages
import { Dashboard as ChildDashboard } from './pages/child/Dashboard'
import { Modules as ChildModules } from './pages/child/Modules'
import { ModuleViewer } from './pages/child/ModuleViewer'
import { Achievements } from './pages/child/Achievements'
import { Company } from './pages/child/Company'
import { Profile } from './pages/child/Profile'

function App() {
  return (
    <BrowserRouter>
      <Toaster position="top-right" />
      <Routes>
        {/* Landing page */}
        <Route path="/" element={<Landing />} />

        {/* Public auth routes */}
        <Route path="/auth/login" element={<Login />} />
        <Route path="/admin/login" element={<AdminLogin />} />
        <Route path="/parent/login" element={<ParentLogin />} />
        <Route path="/parent/signup" element={<ParentSignup />} />
        <Route path="/parent/forgot-password" element={<ForgotPassword />} />
        <Route path="/parent/reset-password" element={<ResetPassword />} />
        <Route path="/child/login" element={<ChildLogin />} />

        {/* Protected admin routes */}
        <Route
          path="/admin"
          element={
            <ProtectedRoute requiredRole="admin">
              <AdminLayout />
            </ProtectedRoute>
          }
        >
          <Route index element={<Navigate to="/admin/dashboard" replace />} />
          <Route path="dashboard" element={<Dashboard />} />
          <Route path="modules" element={<Modules />} />
          <Route path="modules/new" element={<ModuleEditor />} />
          <Route path="modules/:id/edit" element={<ModuleEditor />} />
          <Route path="users" element={<Users />} />
          <Route path="analytics" element={<Analytics />} />
          <Route path="billing" element={<Billing />} />
        </Route>

        {/* Protected parent routes */}
        <Route
          path="/parent"
          element={
            <ProtectedRoute requiredRole="parent">
              <ParentLayout />
            </ProtectedRoute>
          }
        >
          <Route index element={<Navigate to="/parent/dashboard" replace />} />
          <Route path="dashboard" element={<ParentDashboard />} />
          <Route path="children" element={<Children />} />
          <Route path="children/:id" element={<ChildDetail />} />
          <Route path="subscription" element={<Subscription />} />
          <Route path="settings" element={<Settings />} />
        </Route>

        {/* Protected child routes */}
        <Route
          path="/child"
          element={
            <ChildProtectedRoute>
              <ChildLayout />
            </ChildProtectedRoute>
          }
        >
          <Route index element={<Navigate to="/child/dashboard" replace />} />
          <Route path="dashboard" element={<ChildDashboard />} />
          <Route path="modules" element={<ChildModules />} />
          <Route path="modules/:moduleId" element={<ModuleViewer />} />
          <Route path="achievements" element={<Achievements />} />
          <Route path="company" element={<Company />} />
          <Route path="profile" element={<Profile />} />
        </Route>

        {/* Fallback redirects */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  )
}

export default App