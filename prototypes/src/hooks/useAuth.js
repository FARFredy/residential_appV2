import { useAuthStore } from '../stores/authStore'

/**
 * Hook personalizado para acceder al estado de autenticación
 * 
 * ¿Qué es un Hook?
 * - Una función reutilizable que encapsula lógica de React
 * - Permite compartir lógica entre componentes
 * - Hace el código más limpio y fácil de mantener
 * 
 * ¿Por qué crear este hook si ya tenemos useAuthStore?
 * - Centraliza el acceso al estado de autenticación
 * - Si cambiamos de Zustand a otra librería, solo actualizamos este archivo
 * - Proporciona una API clara y simple para componentes
 * 
 * @returns {Object} Estado y funciones de autenticación
 * @returns {Object|null} user - Información del usuario actual
 * @returns {string|null} role - Rol del usuario (resident, porter, admin)
 * @returns {boolean} isAuthenticated - Si el usuario está logueado
 * @returns {Function} login - Función para iniciar sesión
 * @returns {Function} logout - Función para cerrar sesión
 * @returns {Function} setUser - Función para actualizar datos del usuario
 * @returns {Function} setRole - Función para actualizar el rol
 * 
 * @example
 * // En cualquier componente:
 * import { useAuth } from '../hooks/useAuth'
 * 
 * function MyComponent() {
 *   const { user, role, isAuthenticated, login, logout } = useAuth()
 *   
 *   if (!isAuthenticated) {
 *     return <p>No has iniciado sesión</p>
 *   }
 *   
 *   return (
 *     <div>
 *       <p>Bienvenido, {user.email}</p>
 *       <p>Tu rol: {role}</p>
 *       <button onClick={logout}>Cerrar sesión</button>
 *     </div>
 *   )
 * }
 */
export function useAuth() {
    // Obtener el estado completo del store
    const user = useAuthStore((state) => state.user)
    const role = useAuthStore((state) => state.role)
    const isAuthenticated = useAuthStore((state) => state.isAuthenticated)

    // Obtener las acciones (funciones)
    const login = useAuthStore((state) => state.login)
    const logout = useAuthStore((state) => state.logout)
    const setUser = useAuthStore((state) => state.setUser)
    const setRole = useAuthStore((state) => state.setRole)

    // Retornar todo junto como un objeto
    return {
        user,
        role,
        isAuthenticated,
        login,
        logout,
        setUser,
        setRole,
    }
}
