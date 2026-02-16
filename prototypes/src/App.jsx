import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom'
import { useEffect, useState } from 'react'
import { supabase } from './services/supabaseClient'
import { useAuthStore } from './stores/authStore'
import ProtectedRoute from './components/shared/ProtectedRoute'

// Páginas Base
import LoginPage from './pages/LoginPage'
import ResidentDashboard from './pages/ResidentDashboard'
import PorterDashboard from './pages/PorterDashboard'
import AdminDashboard from './pages/AdminDashboard'
import NotFound from './pages/NotFound'

function App() {
  const { login, isAuthenticated } = useAuthStore()
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const checkSession = async () => {
      try {
        const { data: { session }, error } = await supabase.auth.getSession()
        if (error) {
          console.error('Error al verificar sesión:', error)
          setLoading(false)
          return
        }

        if (session?.user) {
          // Obtener rol y nombre del usuario desde la tabla users
          const { data: userData } = await supabase
            .from('users')
            .select('role, full_name')
            .eq('id', session.user.id)
            .single()

          if (userData) {
            const enrichedUser = {
              ...session.user,
              name: userData.full_name || 'Usuario'
            }
            login(enrichedUser, userData.role || 'resident')
          }
        }
      } catch (error) {
        console.error('Error en checkSession:', error)
      } finally {
        setLoading(false)
      }
    }

    checkSession()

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

        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<Navigate to="/login" replace />} />

        {/* Dashboards con Rutas Anidadas */}
        <Route
          path="/resident/*"
          element={
            <ProtectedRoute allowedRoles="resident">
              <ResidentDashboard />
            </ProtectedRoute>
          }
        />

        <Route
          path="/porter/*"
          element={
            <ProtectedRoute allowedRoles="porter">
              <PorterDashboard />
            </ProtectedRoute>
          }
        />

        <Route
          path="/admin/*"
          element={
            <ProtectedRoute allowedRoles="admin">
              <AdminDashboard />
            </ProtectedRoute>
          }
        />

        <Route path="*" element={<NotFound />} />
      </Routes>
    </Router>
  )
}

export default App
