import { create } from 'zustand'
import { persist } from 'zustand/middleware'

/**
 * Estado Global de Autenticación con Zustand
 * 
 * ¿Qué es Zustand?
 * - Gestor de estado simple y rápido para React
 * - Alternativa ligera a Redux o Context API
 * - No requiere providers ni configuración complicada
 * 
 * ¿Qué hace persist?
 * - Guarda el estado en localStorage automáticamente
 * - Al recargar la página, el usuario sigue logueado
 * - Sincroniza el estado entre pestañas del navegador
 * 
 * Estado que guardamos:
 * - user: Información del usuario logueado
 * - role: Rol del usuario (resident, porter, admin)
 * - isAuthenticated: Si el usuario está logueado o no
 * 
 * @example
 * // En cualquier componente:
 * import { useAuthStore } from './stores/authStore'
 * 
 * function MyComponent() {
 *   const user = useAuthStore((state) => state.user)
 *   const login = useAuthStore((state) => state.login)
 *   const logout = useAuthStore((state) => state.logout)
 *   
 *   // Usar login, logout, etc.
 * }
 */
export const useAuthStore = create(
    persist(
        (set) => ({
            // ============================================
            // ESTADO (State)
            // ============================================

            /** Usuario actual logueado (null si no hay sesión) */
            user: null,

            /** Rol del usuario: 'resident' | 'porter' | 'admin' | null */
            role: null,

            /** Indica si el usuario está autenticado */
            isAuthenticated: false,

            // ============================================
            // ACCIONES (Actions)
            // ============================================

            /**
             * Iniciar sesión - Guarda datos del usuario
             * @param {Object} user - Datos del usuario desde Supabase
             * @param {string} role - Rol del usuario
             */
            login: (user, role) => {
                set({
                    user,
                    role,
                    isAuthenticated: true,
                })
            },

            /**
             * Cerrar sesión - Limpia todo el estado
             */
            logout: () => {
                set({
                    user: null,
                    role: null,
                    isAuthenticated: false,
                })
            },

            /**
             * Actualizar solo el usuario (útil para editar perfil)
             * @param {Object} user - Nuevos datos del usuario
             */
            setUser: (user) => {
                set({ user })
            },

            /**
             * Actualizar solo el rol
             * @param {string} role - Nuevo rol
             */
            setRole: (role) => {
                set({ role })
            },

            /**
             * Actualizar el perfil del usuario (nombre, etc)
             */
            updateProfile: (profileData) => {
                set((state) => ({
                    user: { ...state.user, ...profileData }
                }))
            }
        }),
        {
            name: 'auth-storage',

            // Opcional: Puedes encriptar el storage aquí si lo necesitas
            // storage: createJSONStorage(() => sessionStorage), // Usar sessionStorage en vez de localStorage
        }
    )
)
