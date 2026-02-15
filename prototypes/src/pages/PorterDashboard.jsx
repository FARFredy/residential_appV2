import { useState, useEffect } from 'react'
import { useAuth } from '../hooks/useAuth'
import { useNavigate } from 'react-router-dom'
import { supabase } from '../services/supabaseClient'

export default function PorterDashboard() {
    const { user, logout } = useAuth()
    const navigate = useNavigate()
    const [stats, setStats] = useState({
        todayVisitors: 0,
        todayPackages: 0,
    })
    const [recentVisitors, setRecentVisitors] = useState([])
    const [recentPackages, setRecentPackages] = useState([])
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        loadPorterData()
    }, [user?.id])

    const loadPorterData = async () => {
        try {
            const { data: userData } = await supabase
                .from('users')
                .select('building_id')
                .eq('id', user.id)
                .single()

            if (!userData?.building_id) {
                setLoading(false)
                return
            }

            const buildingId = userData.building_id

            // Obtener unidades del edificio
            const { data: unitsData } = await supabase
                .from('units')
                .select('id')
                .eq('building_id', buildingId)

            const unitIds = unitsData?.map(u => u.id) || []

            // Visitantes de hoy
            const today = new Date().toISOString().split('T')[0]
            const { data: visitorsData, count: visitorsCount } = await supabase
                .from('visitors')
                .select('*, units(number, tower)', { count: 'exact' })
                .in('unit_id', unitIds)
                .eq('visit_date', today)

            setRecentVisitors(visitorsData || [])
            setStats(prev => ({ ...prev, todayVisitors: visitorsCount || 0 }))

            // Paquetes de hoy
            const { data: packagesData, count: packagesCount } = await supabase
                .from('packages')
                .select('*, units(number, tower)', { count: 'exact' })
                .in('unit_id', unitIds)
                .eq('received_date', today)

            setRecentPackages(packagesData || [])
            setStats(prev => ({ ...prev, todayPackages: packagesCount || 0 }))
        } catch (error) {
            console.error('Error loading data:', error)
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
                        <h1 className="text-2xl font-bold text-gray-800">Panel Portero</h1>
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

            {/* Contenido */}
            <main className="container mx-auto p-4">
                {/* Estadísticas de hoy */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
                    {[
                        { title: 'Visitantes Hoy', value: stats.todayVisitors, icon: '👥', color: 'blue' },
                        { title: 'Paquetes Hoy', value: stats.todayPackages, icon: '📦', color: 'orange' },
                    ].map((stat) => (
                        <div key={stat.title} className="bg-white rounded-lg shadow p-6">
                            <div className="flex justify-between items-start">
                                <div>
                                    <p className="text-gray-600">{stat.title}</p>
                                    <p className="text-4xl font-bold text-gray-800 mt-2">{stat.value}</p>
                                </div>
                                <span className="text-4xl">{stat.icon}</span>
                            </div>
                        </div>
                    ))}
                </div>

                {/* Visitantes Recientes */}
                <div className="bg-white rounded-lg shadow p-6 mb-8">
                    <h2 className="text-2xl font-bold mb-4">👥 Visitantes Hoy</h2>
                    {recentVisitors.length > 0 ? (
                        <div className="space-y-3">
                            {recentVisitors.map((visitor) => (
                                <div key={visitor.id} className="flex justify-between items-center p-3 bg-gray-50 rounded">
                                    <div>
                                        <p className="font-bold">{visitor.visitor_name}</p>
                                        <p className="text-sm text-gray-600">
                                            Apt. {visitor.units?.number} - Torre {visitor.units?.tower}
                                        </p>
                                    </div>
                                    <span className="text-sm text-gray-500">{visitor.visit_time || '---'}</span>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <p className="text-gray-600">Sin visitantes registrados hoy</p>
                    )}
                    <button
                        onClick={() => navigate('/porter/visitors')}
                        className="mt-4 w-full bg-blue-600 text-white py-2 rounded hover:bg-blue-700 transition"
                    >
                        Registrar Visitante
                    </button>
                </div>

                {/* Paquetes Recientes */}
                <div className="bg-white rounded-lg shadow p-6">
                    <h2 className="text-2xl font-bold mb-4">📦 Paquetes Hoy</h2>
                    {recentPackages.length > 0 ? (
                        <div className="space-y-3">
                            {recentPackages.map((pkg) => (
                                <div key={pkg.id} className="flex justify-between items-center p-3 bg-gray-50 rounded">
                                    <div>
                                        <p className="font-bold">{pkg.package_description}</p>
                                        <p className="text-sm text-gray-600">
                                            Apt. {pkg.units?.number} - Recibidor: {pkg.recipient_name}
                                        </p>
                                    </div>
                                    <span className={`px-3 py-1 rounded text-sm font-semibold ${pkg.status === 'delivered' ? 'bg-green-100 text-green-800' :
                                            pkg.status === 'pending' ? 'bg-yellow-100 text-yellow-800' :
                                                'bg-blue-100 text-blue-800'
                                        }`}>
                                        {pkg.status === 'delivered' ? '✓ Entregado' :
                                            pkg.status === 'pending' ? '⏳ Pendiente' :
                                                '📦 Recibido'}
                                    </span>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <p className="text-gray-600">Sin paquetes registrados hoy</p>
                    )}
                    <button
                        onClick={() => navigate('/porter/packages')}
                        className="mt-4 w-full bg-orange-600 text-white py-2 rounded hover:bg-orange-700 transition"
                    >
                        Registrar Paquete
                    </button>
                </div>
            </main>
        </div>
    )
}