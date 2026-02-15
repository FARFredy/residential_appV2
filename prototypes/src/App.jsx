import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom'
import { useEffect, useState } from 'react'
import { supabase } from './services/supabaseClient'
import { useAuthStore } from './stores/authStore'
import ProtectedRoute from './components/shared/ProtectedRoute'

// Páginas
import LoginPage from './pages/LoginPage'
import ResidentDashboard from './pages/ResidentDashboard'
import PorterDashboard from './pages/PorterDashboard'
import AdminDashboard from './pages/AdminDashboard'
import NotFound from './pages/NotFound'

/**
 * Componente principal de la aplicación
 * 
 * Responsabilidades:
 * 1. Configurar React Router para navegación
 * 2. Definir todas las rutas de la aplicación
 * 3. Proteger rutas según roles
 * 4. Verificar sesión activa al cargar la app
 * 
 * Flujo de autenticación:
 * - Usuario no logueado → redirige a /login
 * - Usuario logueado como resident → accede a /resident
 * - Usuario logueado como porter → accede a /porter
 * - Usuario logueado como admin → accede a /admin
 */
function App() {
  const { login, isAuthenticated } = useAuthStore()
  const [loading, setLoading] = useState(true)

  /**
   * Verificar si hay una sesión activa al cargar la app
   * 
   * ¿Por qué useEffect?
   * - Se ejecuta una sola vez cuando carga la app
   * - Verifica si el usuario ya estaba logueado anteriormente
   * - Restaura la sesión automáticamente
   */
  useEffect(() => {
    const checkSession = async () => {
      try {
        // 1. Obtener sesión actual de Supabase
        const { data: { session } } = await supabase.auth.getSession()

        if (session?.user) {
          // 2. Obtener el rol del usuario desde la BD
          const { data: userData, error } = await supabase
            .from('users')
            .select('role')
            .eq('id', session.user.id)
            .single()

          if (error) {
            console.warn('No se pudo obtener el rol del usuario, usando "resident" por defecto')
            login(session.user, 'resident')
          } else {
            login(session.user, userData.role)
          }
        }
      } catch (error) {
        console.error('Error al verificar sesión:', error)
      } finally {
        setLoading(false)
      }
    }

    checkSession()

    // 3. Escuchar cambios en el estado de autenticación
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      if (session?.user) {
        // Usuario inició sesión en otra pestaña
        supabase
          .from('users')
          .select('role')
          .eq('id', session.user.id)
          .single()
          .then(({ data }) => {
            login(session.user, data?.role || 'resident')
          })
      }
    })

    // Cleanup: cancelar suscripción al desmontar
    return () => {
      subscription?.unsubscribe()
    }
  }, [login])

  // Mostrar pantalla de carga mientras verifica la sesión
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-50">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-b-4 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Cargando...</p>
        </div>
      </div>
    )
  }

  return (
    <Router>
      <Routes>
        {/* RUTA RAÍZ - Redirige según autenticación */}
        <Route
          path="/"
          element={
            isAuthenticated
              ? <Navigate to={`/${useAuthStore.getState().role}`} replace />
              : <Navigate to="/login" replace />
          }
        />

        {/* RUTA PÚBLICA - Login */}
        <Route path="/login" element={<LoginPage />} />

        {/* RUTAS PROTEGIDAS - Residente */}
        <Route
          path="/resident"
          element={
            <ProtectedRoute allowedRoles="resident">
              <ResidentDashboard />
            </ProtectedRoute>
          }
        />

        {/* RUTAS PROTEGIDAS - Portero */}
        <Route
          path="/porter"
          element={
            <ProtectedRoute allowedRoles="porter">
              <PorterDashboard />
            </ProtectedRoute>
          }
        />

        {/* RUTAS PROTEGIDAS - Administrador */}
        <Route
          path="/admin"
          element={
            <ProtectedRoute allowedRoles="admin">
              <AdminDashboard />
            </ProtectedRoute>
          }
        />

        {/* RUTA 404 - Página no encontrada */}
        <Route path="*" element={<NotFound />} />
      </Routes>
    </Router>
  )
}

export default App

