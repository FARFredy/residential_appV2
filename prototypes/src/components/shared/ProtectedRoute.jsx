import { Navigate } from 'react-router-dom'
import { useAuth } from '../../hooks/useAuth'
import PropTypes from 'prop-types'

/**
 * Componente de Ruta Protegida (Higher Order Component)
 * 
 * ¿Qué es un HOC (Higher Order Component)?
 * - Un componente que envuelve a otro componente
 * - Agrega funcionalidad extra (en este caso, protección)
 * - Reutilizable para múltiples rutas
 * 
 * Funcionalidad:
 * 1. Verifica si el usuario está autenticado
 * 2. Verifica si el usuario tiene el rol permitido
 * 3. Redirige a login si no está autenticado
 * 4. Muestra error si no tiene permisos
 * 
 * @param {Object} props
 * @param {React.ReactNode} props.children - Componente hijo a proteger
 * @param {string|string[]} props.allowedRoles - Rol(es) permitido(s) para acceder
 * 
 * @example
 * // En App.jsx:
 * <Route 
 *   path="/admin" 
 *   element={
 *     <ProtectedRoute allowedRoles="admin">
 *       <AdminDashboard />
 *     </ProtectedRoute>
 *   } 
 * />
 */
export default function ProtectedRoute({ children, allowedRoles }) {
    const { isAuthenticated, role } = useAuth()

    // 1. Si no está autenticado, redirigir al login
    if (!isAuthenticated) {
        return <Navigate to="/login" replace />
    }

    // 2. Si tiene rol pero no está en los permitidos, mostrar error
    if (allowedRoles) {
        // Convertir allowedRoles a array si es string
        const rolesArray = Array.isArray(allowedRoles) ? allowedRoles : [allowedRoles]

        if (!rolesArray.includes(role)) {
            return (
                <div className="min-h-screen flex items-center justify-center bg-gray-50 p-4">
                    <div className="max-w-md w-full bg-white rounded-lg shadow-lg p-8 text-center">
                        <div className="mb-4">
                            <svg className="mx-auto h-16 w-16 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                            </svg>
                        </div>
                        <h2 className="text-2xl font-bold text-gray-900 mb-2">
                            Acceso Denegado
                        </h2>
                        <p className="text-gray-600 mb-6">
                            No tienes permisos para acceder a esta página.
                        </p>
                        <p className="text-sm text-gray-500">
                            Tu rol actual: <span className="font-semibold">{role}</span>
                        </p>
                        <p className="text-sm text-gray-500 mb-6">
                            Rol(es) requerido(s): <span className="font-semibold">{rolesArray.join(', ')}</span>
                        </p>
                        <button
                            onClick={() => window.history.back()}
                            className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
                        >
                            Volver
                        </button>
                    </div>
                </div>
            )
        }
    }

    // 3. Si todo está bien, mostrar el componente hijo
    return children
}

// Definir tipos de props para validación
ProtectedRoute.propTypes = {
    children: PropTypes.node.isRequired,
    allowedRoles: PropTypes.oneOfType([
        PropTypes.string,
        PropTypes.arrayOf(PropTypes.string)
    ]),
}
