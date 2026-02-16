import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { supabase } from '../services/supabaseClient'
import { useAuth } from '../hooks/useAuth'

/**
 * Página Unificada de Login y Registro
 */
export default function LoginPage() {
    const navigate = useNavigate()
    const { login } = useAuth()

    // Estados principales
    const [isRegistering, setIsRegistering] = useState(false)
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState(null)

    // Estados del formulario
    const [email, setEmail] = useState('')
    const [password, setPassword] = useState('')
    const [fullName, setFullName] = useState('')
    const [role, setRole] = useState('resident')
    const [confirmPassword, setConfirmPassword] = useState('')

    // --- Lógica de Login ---
    const handleLogin = async (e) => {
        e.preventDefault()
        setError(null)
        setLoading(true)

        try {
            // 1. Iniciar sesión Auth
            const { data: authData, error: authError } = await supabase.auth.signInWithPassword({
                email,
                password,
            })

            if (authError) throw authError

            // 2. Intentar obtener perfil, con Auto-Reparación si falta
            let userData = null

            const { data: existingProfile, error: userError } = await supabase
                .from('users')
                .select('role, full_name')
                .eq('id', authData.user.id)
                .single()

            if (userError || !existingProfile) {
                console.warn('Perfil no encontrado, intentando auto-reparación...', userError)

                // Intentar recuperar metadatos del usuario Auth
                const meta = authData.user.user_metadata || {}
                const fallbackRole = meta.role || 'resident'
                const fallbackName = meta.full_name || email.split('@')[0]

                // Insertar perfil manualmente
                const { error: insertError } = await supabase
                    .from('users')
                    .upsert({
                        id: authData.user.id,
                        email: authData.user.email,
                        full_name: fallbackName,
                        role: fallbackRole
                    })

                if (insertError) {
                    console.error('Fallo auto-reparación:', insertError)
                    throw new Error('No pudimos recuperar tu perfil. Contacta soporte con error: ' + insertError.message)
                }

                // Usar datos recuperados
                userData = { role: fallbackRole, full_name: fallbackName }
            } else {
                userData = existingProfile
            }

            // 3. Login exitoso
            const enrichedUser = {
                ...authData.user,
                name: userData.full_name || 'Usuario'
            }

            login(enrichedUser, userData.role || 'resident')

            const targetRole = userData.role || 'resident'
            navigate(targetRole === 'admin' ? '/admin' : targetRole === 'porter' ? '/porter' : '/resident')
        } catch (err) {
            console.error(err)
            setError(err.message || 'Error al iniciar sesión')
        } finally {
            setLoading(false)
        }
    }

    // --- Lógica de Registro ---
    const handleRegister = async (e) => {
        e.preventDefault()
        setError(null)

        if (password !== confirmPassword) {
            setError('Las contraseñas no coinciden')
            return
        }

        setLoading(true)

        try {
            // 1. Crear usuario en Auth (Supabase)
            const { data: authData, error: signUpError } = await supabase.auth.signUp({
                email,
                password,
                options: {
                    data: { full_name: fullName, role: role },
                },
            })

            if (signUpError) throw signUpError

            if (!authData.user) {
                throw new Error('El registro requiere confirmación por email antes de continuar.')
            }

            // 2. Insertar MANUALMENTE en public.users (Backup por si falla el Trigger)
            // Intentamos insertar, si ya existe (por el trigger), no pasa nada gracias a ON CONFLICT o lo ignoramos
            const { error: insertError } = await supabase
                .from('users')
                .upsert([
                    {
                        id: authData.user.id,
                        email: email,
                        full_name: fullName,
                        role: role,
                    }
                ], { onConflict: 'id' })

            if (insertError) {
                console.warn('Error al insertar usuario manualmente (posiblemente ya lo hizo el trigger):', insertError)
            }

            // 3. Iniciar sesión en la app
            login(authData.user, role)
            navigate(role === 'admin' ? '/admin' : role === 'porter' ? '/porter' : '/resident')

        } catch (err) {
            console.error(err)
            setError(err.message || 'Error en el registro')
        } finally {
            setLoading(false)
        }
    }

    return (
        <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-indigo-100 via-purple-50 to-pink-100 p-4">
            <div className="bg-white rounded-2xl shadow-2xl p-8 w-full max-w-md border border-white/20">
                {/* Header */}
                <div className="text-center mb-8">
                    <h1 className="text-4xl font-black bg-gradient-to-r from-purple-600 to-indigo-600 bg-clip-text text-transparent mb-2">
                        ResidentialApp
                    </h1>
                    <p className="text-gray-500 font-medium">
                        {isRegistering ? 'Crea tu cuenta personalizada' : 'Binvenido de nuevo'}
                    </p>
                </div>

                <form onSubmit={isRegistering ? handleRegister : handleLogin} className="space-y-4">
                    {/* Error Box */}
                    {error && (
                        <div className="bg-red-50 border-l-4 border-red-500 text-red-700 p-3 rounded text-sm mb-4">
                            {error}
                        </div>
                    )}

                    {/* Campos de Registro solamente */}
                    {isRegistering && (
                        <>
                            <div>
                                <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-1">Nombre Completo</label>
                                <input
                                    type="text"
                                    required
                                    value={fullName}
                                    onChange={(e) => setFullName(e.target.value)}
                                    placeholder="Juan Pérez"
                                    className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none transition"
                                />
                            </div>
                            <div>
                                <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-1">Tu Rol</label>
                                <select
                                    value={role}
                                    onChange={(e) => setRole(e.target.value)}
                                    className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-purple-500 outline-none transition bg-white"
                                >
                                    <option value="resident">Residente (Dueño/Inquilino)</option>
                                    <option value="porter">Portero / Seguridad</option>
                                    <option value="admin">Administrador del Edificio</option>
                                </select>
                            </div>
                        </>
                    )}

                    {/* Email y Password (comunes) */}
                    <div>
                        <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-1">Email</label>
                        <input
                            type="email"
                            required
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            placeholder="correo@ejemplo.com"
                            className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-purple-500 outline-none transition"
                        />
                    </div>

                    <div>
                        <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-1">Contraseña</label>
                        <input
                            type="password"
                            required
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            placeholder="••••••••"
                            className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-purple-500 outline-none transition"
                        />
                    </div>

                    {/* Confirmación (solo registro) */}
                    {isRegistering && (
                        <div>
                            <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-1">Confirmar Contraseña</label>
                            <input
                                type="password"
                                required
                                value={confirmPassword}
                                onChange={(e) => setConfirmPassword(e.target.value)}
                                placeholder="••••••••"
                                className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-purple-500 outline-none transition"
                            />
                        </div>
                    )}

                    <button
                        type="submit"
                        disabled={loading}
                        className="w-full py-3 bg-gradient-to-r from-purple-600 to-indigo-600 text-white font-bold rounded-lg shadow-lg hover:shadow-xl transform transition hover:-translate-y-0.5 active:scale-95 disabled:opacity-50"
                    >
                        {loading ? (
                            <div className="flex items-center justify-center">
                                <span className="animate-spin border-2 border-white border-t-transparent rounded-full h-4 w-4 mr-2"></span>
                                Procesando...
                            </div>
                        ) : (isRegistering ? 'Crear Cuenta' : 'Iniciar Sesión')}
                    </button>
                </form>

                <div className="mt-6 text-center">
                    <button
                        onClick={() => {
                            setIsRegistering(!isRegistering)
                            setError(null)
                        }}
                        className="text-sm font-semibold text-purple-600 hover:text-purple-800 transition"
                    >
                        {isRegistering ? '¿Ya tienes cuenta? Ingresa aquí' : '¿No tienes cuenta? Regístrate gratis'}
                    </button>
                </div>
            </div>
        </div>
    )
}