import { useState, useEffect } from 'react'
import { useAuth } from '../hooks/useAuth'
import { useNavigate } from 'react-router-dom'
import { supabase } from '../services/supabaseClient'

export default function AdminDashboard() {
    const { user, logout } = useAuth()
    const navigate = useNavigate()
    const [stats, setStats] = useState({
        totalUnits: 0,
        pendingPayments: 0,
        activeUsers: 0,
        announcements: 0,
    })
    const [loading, setLoading] = useState(true)

    // Cargar estadísticas al montar el componente
    useEffect(() => {
        loadStats()
    }, [user?.id])

    const loadStats = async () => {
        try {
            // Obtener el building_id del admin
            const { data: adminData } = await supabase
                .from('users')
                .select('building_id')
                .eq('id', user.id)
                .single()

            if (!adminData?.building_id) {
                console.error('No building assigned')
                setLoading(false)
                return
            }

            const buildingId = adminData.building_id

            // Total de unidades
            const { count: unitsCount } = await supabase
                .from('units')
                .select('*', { count: 'exact' })
                .eq('building_id', buildingId)

            // Pagos pendientes
            const { data: pendingPaymentsData } = await supabase
                .from('payments')
                .select('amount')
                .eq('status', 'pending')

            const totalPending = pendingPaymentsData?.reduce((sum, p) => sum + parseFloat(p.amount), 0) || 0

            // Usuarios activos
            const { count: usersCount } = await supabase
                .from('users')
                .select('*', { count: 'exact' })
                .eq('building_id', buildingId)

            // Anuncios
            const { count: announcementsCount } = await supabase
                .from('announcements')
                .select('*', { count: 'exact' })
                .eq('building_id', buildingId)

            setStats({
                totalUnits: unitsCount || 0,
                pendingPayments: totalPending,
                activeUsers: usersCount || 0,
                announcements: announcementsCount || 0,
            })
        } catch (error) {
            console.error('Error loading stats:', error)
        } finally {
            setLoading(false)
        }
    }

    const handleLogout = async () => {
        await supabase.auth.signOut()
        logout()
        navigate('/login')
    }

    if (loading) {
        return (
            <div className="flex justify-center items-center h-screen">
                <p className="text-xl">Cargando datos...</p>
            </div>
        )
    }

    return (
        <div className="min-h-screen bg-gray-100">
            {/* Header */}
            <header className="bg-white shadow">
                <div className="container mx-auto px-4 py-4 flex justify-between items-center">
                    <div>
                        <h1 className="text-2xl font-bold text-gray-800">Panel Administrador</h1>
                        <p className="text-sm text-gray-600">Bienvenido, {user?.name}</p>
                    </div>
                    <div className="flex items-center gap-4">
                        <span className="text-gray-700">{user?.email}</span>
                        <button
                            onClick={handleLogout}
                            className="bg-red-500 text-white px-4 py-2 rounded hover:bg-red-600 transition"
                        >
                            Salir
                        </button>
                    </div>
                </div>
            </header>

            {/* Contenido Principal */}
            <main className="container mx-auto p-4">
                {/* Estadísticas */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
                    {[
                        { title: 'Total Unidades', value: stats.totalUnits, icon: '🏢', color: 'blue' },
                        { title: 'Cobros Pendientes', value: `$${stats.pendingPayments.toFixed(2)}`, icon: '💰', color: 'orange' },
                        { title: 'Usuarios Activos', value: stats.activeUsers, icon: '👥', color: 'green' },
                        { title: 'Comunicados', value: stats.announcements, icon: '📢', color: 'purple' },
                    ].map((stat) => (
                        <div
                            key={stat.title}
                            className={`bg-white rounded-lg shadow p-6 border-l-4 border-${stat.color}-500`}
                        >
                            <div className="flex justify-between items-start">
                                <div>
                                    <p className="text-gray-600 text-sm">{stat.title}</p>
                                    <p className="text-3xl font-bold text-gray-800 mt-2">{stat.value}</p>
                                </div>
                                <span className="text-3xl">{stat.icon}</span>
                            </div>
                        </div>
                    ))}
                </div>

                {/* Acciones Rápidas */}
                <div className="bg-white rounded-lg shadow p-6 mb-8">
                    <h2 className="text-2xl font-bold mb-4">Acciones Rápidas</h2>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        {[
                            {
                                title: 'Crear Comunicado',
                                desc: 'Enviar anuncio a residentes',
                                action: () => navigate('/admin/announcements'),
                                icon: '📢',
                                color: 'blue'
                            },
                            {
                                title: 'Gestionar Usuarios',
                                desc: 'Agregar o editar usuarios',
                                action: () => navigate('/admin/users'),
                                icon: '👥',
                                color: 'green'
                            },
                            {
                                title: 'Ver Reportes',
                                desc: 'Análisis y estadísticas',
                                action: () => navigate('/admin/reports'),
                                icon: '📊',
                                color: 'purple'
                            },
                            {
                                title: 'Gestionar Pagos',
                                desc: 'Control de cobranzas',
                                action: () => navigate('/admin/payments'),
                                icon: '💳',
                                color: 'orange'
                            },
                            {
                                title: 'Áreas Comunes',
                                desc: 'Gestionar espacios',
                                action: () => navigate('/admin/areas'),
                                icon: '🏛️',
                                color: 'indigo'
                            },
                            {
                                title: 'Configuración',
                                desc: 'Ajustes del edificio',
                                action: () => navigate('/admin/settings'),
                                icon: '⚙️',
                                color: 'gray'
                            },
                        ].map((action) => (
                            <button
                                key={action.title}
                                onClick={action.action}
                                className={`text-left p-4 rounded-lg border-2 border-gray-200 hover:border-${action.color}-500 hover:bg-${action.color}-50 transition`}
                            >
                                <div className="text-3xl mb-2">{action.icon}</div>
                                <h3 className="font-bold text-gray-800">{action.title}</h3>
                                <p className="text-sm text-gray-600">{action.desc}</p>
                            </button>
                        ))}
                    </div>
                </div>
            </main>
        </div>
    )
}