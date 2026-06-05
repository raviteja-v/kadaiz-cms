import { Routes, Route, Navigate } from 'react-router-dom'
import DashboardLayout from './layout/DashboardLayout'
import Dashboard from './pages/Dashboard'
import Placeholder from './pages/Placeholder'
import BannerConfig from './pages/BannerConfig'
import BannerCmsConfig from './pages/BannerCmsConfig'
import Login from './pages/Login'
import ProtectedRoute from './auth/ProtectedRoute'
import { useAuth } from './auth/AuthContext'

function LoginRoute() {
  const { isAuthenticated } = useAuth()
  if (isAuthenticated) return <Navigate to="/" replace />
  return <Login />
}

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<LoginRoute />} />

      <Route
        element={
          <ProtectedRoute>
            <DashboardLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<Dashboard />} />
        <Route path="wallet" element={<Placeholder title="Wallet" />} />
        <Route path="transactions" element={<Placeholder title="Transactions" />} />
        <Route path="banner-config" element={<BannerConfig />} />
        <Route path="banner-config/cms/:domainCode/:type" element={<BannerCmsConfig />} />
        <Route path="reports" element={<Placeholder title="Reports" />} />
        <Route path="analytics" element={<Placeholder title="Analytics" />} />
        <Route path="settings" element={<Placeholder title="Settings" />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  )
}
