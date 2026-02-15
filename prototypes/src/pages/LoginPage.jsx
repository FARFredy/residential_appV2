import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { supabase } from '../services/supabaseClient'
import { useAuth } from '../hooks/useAuth'

/**
 * Página de Login - Punto de entrada para usuarios
 * 
 * Funcionalidad:
 * 1. Formulario con email y contraseña
 * 2. Autenticación con Supabase
 * 3. Redirección automática según el rol del usuario
 * 4. Manejo de errores con mensajes claros
 */
export default function LoginPage() {
    const navigate = useNavigate()
    const { login } = useAuth()

    // Estados del formulario
    const [email, setEmail] = useState('')
    const [password, setPassword] = useState('')
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState(null)

    /**
     * Maneja el envío del formulario de login
     */
    const handleLogin = async (e) => {
        e.preventDefault() // Evita que el formulario recargue la página
        setError(null) // Limpia errores anteriores
        setLoading(true)

        try {
            // 1. Autenticar con Supabase
            const { data, error: authError } = await supabase.auth.signInWithPassword({
                email,
                password,
            })

            if (authError) throw authError

            // 2. Obtener el rol del usuario desde la base de datos
            // NOTA: Necesitarás crear una tabla 'users' en Supabase con columna 'role'
            const { data: userData, error: userError } = await supabase
                .from('users')
                .select('role')
                .eq('id', data.user.id)
                .single()

            if (userError) {
                // Si no existe la tabla users aún, usar rol por defecto
                console.warn('Tabla users no encontrada, usando rol "resident" por defecto')
                login(data.user, 'resident')
                navigate('/resident')
                return
            }

            // 3. Guardar usuario en el estado global
            login(data.user, userData.role)

            // 4. Redirigir según el rol
            switch (userData.role) {
                case 'admin':
                    navigate('/admin')
                    break
                case 'porter':
                    navigate('/porter')
                    break
                case 'resident':
                default:
                    navigate('/resident')
                    break
            }
        } catch (err) {
            console.error('Error en login:', err)
            setError(err.message || 'Error al iniciar sesión. Verifica tus credenciales.')
        } finally {
            setLoading(false)
        }
    }

    return (
        <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 p-4">
            <div className="w-full max-w-md">
                {/* Card principal */}
                <div className="bg-white rounded-2xl shadow-xl p-8 space-y-6">
                    {/* Logo y título */}
                    <div className="text-center">
                        <div className="mx-auto w-16 h-16 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-full flex items-center justify-center mb-4">
                            <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
                            </svg>
                        </div>
                        <h1 className="text-3xl font-bold text-gray-900">ResidentialApp</h1>
                        <p className="text-gray-600 mt-2">Gestión de Unidades Residenciales</p>
                    </div>

                    {/* Formulario */}
                    <form onSubmit={handleLogin} className="space-y-4">
                        {/* Campo Email */}
                        <div>
                            <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-1">
                                Correo Electrónico
                            </label>
                            <input
                                id="email"
                                type="email"
                                required
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition"
                                placeholder="tu@email.com"
                                disabled={loading}
                            />
                        </div>

                        {/* Campo Contraseña */}
                        <div>
                            <label htmlFor="password" className="block text-sm font-medium text-gray-700 mb-1">
                                Contraseña
                            </label>
                            <input
                                id="password"
                                type="password"
                                required
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition"
                                placeholder="••••••••"
                                disabled={loading}
                            />
                        </div>

                        {/* Mensaje de error */}
                        {error && (
                            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm">
                                {error}
                            </div>
                        )}

                        {/* Botón de submit */}
                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full bg-gradient-to-r from-blue-500 to-indigo-600 text-white py-3 px-4 rounded-lg font-semibold hover:from-blue-600 hover:to-indigo-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 transition disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            {loading ? (
                                <span className="flex items-center justify-center">
                                    <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" fill="none" viewBox="0 0 24 24">
                                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                                    </svg>
                                    Iniciando sesión...
                                </span>
                            ) : (
                                'Iniciar Sesión'
                            )}
                        </button>
                    </form>

                    {/* Links adicionales */}
                    <div className="text-center text-sm text-gray-600">
                        <p>¿Olvidaste tu contraseña? <a href="#" className="text-blue-600 hover:underline">Recupérala aquí</a></p>
                    </div>
                </div>

                {/* Nota para desarrolladores */}
                <div className="mt-4 p-4 bg-yellow-50 border border-yellow-200 rounded-lg text-sm text-yellow-800">
                    <p className="font-semibold">⚠️ Nota para desarrollo:</p>
                    <p className="mt-1">
                        Para probar el login, primero crea usuarios en Supabase Authentication y una tabla <code className="bg-yellow-100 px-1 rounded">users</code> con columna <code className="bg-yellow-100 px-1 rounded">role</code>.
                    </p>
                </div>
            </div>
        </div>
    )
}
