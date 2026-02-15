import { useAuth } from '../hooks/useAuth'
import { useNavigate } from 'react-router-dom'
import { supabase } from '../services/supabaseClient'

/**
 * Dashboard para Residentes
 * 
 * Esta es una versión placeholder (básica) del dashboard.
 * En FASE 2 agregaremos funcionalidades como:
 * - Información del apartamento
 * - Historial de pagos
 * - Citófono
 * - Reserva de áreas comunes
 */
export default function ResidentDashboard() {
    const { user, logout } = useAuth()
    const navigate = useNavigate()

    const handleLogout = async () => {
        await supabase.auth.signOut()
        logout()
        navigate('/login')
    }

    return (
        <div className="min-h-screen bg-gray-50">
            {/* Header */}
            <header className="bg-white shadow">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex justify-between items-center">
                    <div>
                        <h1 className="text-2xl font-bold text-gray-900">Portal Residente</h1>
                        <p className="text-sm text-gray-600">Bienvenido, {user?.email}</p>
                    </div>
                    <button
                        onClick={handleLogout}
                        className="px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition"
                    >
                        Cerrar Sesión
                    </button>
                </div>
            </header>

            {/* Contenido principal */}
            <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {/* Tarjeta: Mi Unidad */}
                    <div className="bg-white rounded-lg shadow p-6 hover:shadow-lg transition">
                        <div className="flex items-center justify-between mb-4">
                            <h3 className="text-lg font-semibold text-gray-900">Mi Unidad</h3>
                            <svg className="w-8 h-8 text-blue-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
                            </svg>
                        </div>
                        <p className="text-gray-600">Apartamento 101</p>
                        <p className="text-sm text-gray-500">Torre A</p>
                    </div>

                    {/* Tarjeta: Pagos */}
                    <div className="bg-white rounded-lg shadow p-6 hover:shadow-lg transition">
                        <div className="flex items-center justify-between mb-4">
                            <h3 className="text-lg font-semibold text-gray-900">Pagos</h3>
                            <svg className="w-8 h-8 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" />
                            </svg>
                        </div>
                        <p className="text-2xl font-bold text-gray-900">$0.00</p>
                        <p className="text-sm text-green-600">Al día</p>
                    </div>

                    {/* Tarjeta: Reservas */}
                    <div className="bg-white rounded-lg shadow p-6 hover:shadow-lg transition">
                        <div className="flex items-center justify-between mb-4">
                            <h3 className="text-lg font-semibold text-gray-900">Reservas</h3>
                            <svg className="w-8 h-8 text-purple-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                            </svg>
                        </div>
                        <p className="text-gray-600">Sin reservas activas</p>
                        <button className="mt-2 text-sm text-blue-600 hover:underline">Reservar área común</button>
                    </div>
                </div>

                {/* Mensaje informativo */}
                <div className="mt-8 bg-blue-50 border border-blue-200 rounded-lg p-4">
                    <p className="text-blue-800">
                        <strong>🚧 En construcción:</strong> Este es un dashboard básico (FASE 1).
                        Las funcionalidades completas se agregarán en FASE 2.
                    </p>
                </div>
            </main>
        </div>
    )
}
