import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom'
import { useEffect, useState } from 'react'
import { supabase } from './services/supabaseClient'
import { useAuthStore } from './stores/authStore'
import ProtectedRoute from './components/shared/ProtectedRoute'

// Páginas
import LoginPage from './pages/LoginPage'
import RegisterPage from './pages/RegisterPage'
import ResidentDashboard from './pages/ResidentDashboard'
import PorterDashboard from './pages/PorterDashboard'
import AdminDashboard from './pages/AdminDashboard'
import NotFound from './pages/NotFound'

// Nuevas Páginas FASE 3
// Portero
import PorterVisitors from './pages/PorterVisitors'
import PorterPackages from './pages/PorterPackages'
// Residente
import ResidentPayments from './pages/ResidentPayments'
import ResidentAreas from './pages/ResidentAreas'
// Admin
import AdminUsers from './pages/AdminUsers'
import AdminAnnouncements from './pages/AdminAnnouncements'

/**
 * Componente principal de la aplicación
 */
function App() {
  const { login, isAuthenticated } = useAuthStore()
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    // Verificar si hay una sesión activa al cargar la app
    const checkSession = async () => {
      try {
        const { data: { session }, error } = await supabase.auth.getSession()

        if (error) {
          console.error('Error al verificar sesión:', error)
          setLoading(false)
          return
        }

        if (session?.user) {
          // Obtener rol del usuario desde la tabla users
          const { data: userData } = await supabase
            .from('users')
            .select('role')
            .eq('id', session.user.id)
            .single()

          if (userData) {
            login(session.user, userData.role || 'resident')
          }
        }
      } catch (error) {
        console.error('Error en checkSession:', error)
      } finally {
        setLoading(false)
      }
    }

    checkSession()

    // Escuchar cambios en la autenticación
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!session) {
        useAuthStore.getState().logout()
      }
    })

    return () => subscription.unsubscribe()
  }, [login])

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-indigo-100 via-purple-50 to-pink-100">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-4 border-purple-500 border-t-transparent"></div>
          <p className="mt-4 text-gray-600 font-medium">Cargando...</p>
        </div>
      </div>
    )
  }

  return (
    <Router>
      <Routes>
        {/* Root Route - Redirect based on auth */}
        <Route
          path="/"
          element={
            isAuthenticated ? (
              <Navigate to={`/${useAuthStore.getState().role}`} replace />
            ) : (
              <Navigate to="/login" replace />
            )
          }
        />

        {/* Public Routes */}
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />

        {/* Protected Routes */}
        {/* Residente */}
        <Route
          path="/resident"
          element={
            <ProtectedRoute allowedRoles="resident">
              <ResidentDashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="/resident/payments"
          element={
            <ProtectedRoute allowedRoles="resident">
              <ResidentPayments />
            </ProtectedRoute>
          }
        />
        <Route
          path="/resident/areas"
          element={
            <ProtectedRoute allowedRoles="resident">
              <ResidentAreas />
            </ProtectedRoute>
          }
        />

        {/* Portero */}
        <Route
          path="/porter"
          element={
            <ProtectedRoute allowedRoles="porter">
              <PorterDashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="/porter/visitors"
          element={
            <ProtectedRoute allowedRoles="porter">
              <PorterVisitors />
            </ProtectedRoute>
          }
        />
        <Route
          path="/porter/packages"
          element={
            <ProtectedRoute allowedRoles="porter">
              <PorterPackages />
            </ProtectedRoute>
          }
        />

        {/* Administrador */}
        <Route
          path="/admin"
          element={
            <ProtectedRoute allowedRoles="admin">
              <AdminDashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/users"
          element={
            <ProtectedRoute allowedRoles="admin">
              <AdminUsers />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/announcements"
          element={
            <ProtectedRoute allowedRoles="admin">
              <AdminAnnouncements />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/payments"
          element={
            <ProtectedRoute allowedRoles="admin">
              <AdminDashboard />
            </ProtectedRoute>
          }
        />

        {/* 404 Route */}
        <Route path="*" element={<NotFound />} />
      </Routes>
    </Router>
  )
}

export default App
