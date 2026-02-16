import { useState, useEffect } from 'react'
import { supabase } from '../../services/supabaseClient'
import { useAuth } from '../../hooks/useAuth'
import SkeletonLoader from '../shared/SkeletonLoader'

export default function PorterHome() {
    const { user } = useAuth()
    const [stats, setStats] = useState({
        todayVisitors: 0,
        pendingPackages: 0,
        recentActivity: []
    })
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        loadStats()
    }, [user?.id])

    const loadStats = async () => {
        try {
            const today = new Date().toISOString().split('T')[0]

            // Visitantes hoy
            const { count: visitorsCount } = await supabase
                .from('visitors')
                .select('*', { count: 'exact' })
                .eq('visit_date', today)

            // Paquetes pendientes
            const { count: packagesCount } = await supabase
                .from('packages')
                .select('*', { count: 'exact' })
                .eq('status', 'received')

            // Actividad reciente (últimos 5 visitantes)
            const { data: recentVisitors } = await supabase
                .from('visitors')
                .select('visitor_name, visit_time, units(number)')
                .order('created_at', { ascending: false })
                .limit(5)

            setStats({
                todayVisitors: visitorsCount || 0,
                pendingPackages: packagesCount || 0,
                recentActivity: recentVisitors || []
            })
        } catch (error) {
            console.error('Error loading stats:', error)
        } finally {
            setLoading(false)
        }
    }

    if (loading) return <SkeletonLoader count={2} />

    return (
        <div className="space-y-6">
            <h2 className="text-2xl font-bold text-gray-800">Resumen del Turno</h2>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="bg-white p-6 rounded-xl shadow-sm border-l-4 border-blue-500">
                    <div className="flex justify-between items-center">
                        <div>
                            <p className="text-sm text-gray-500 uppercase font-semibold">Visitantes Hoy</p>
                            <p className="text-3xl font-bold text-gray-800">{stats.todayVisitors}</p>
                        </div>
                        <span className="text-4xl">👥</span>
                    </div>
                </div>

                <div className="bg-white p-6 rounded-xl shadow-sm border-l-4 border-orange-500">
                    <div className="flex justify-between items-center">
                        <div>
                            <p className="text-sm text-gray-500 uppercase font-semibold">Paquetes Pendientes</p>
                            <p className="text-3xl font-bold text-gray-800">{stats.pendingPackages}</p>
                        </div>
                        <span className="text-4xl">📦</span>
                    </div>
                </div>
            </div>

            <div className="bg-white rounded-xl shadow-sm p-6">
                <h3 className="text-lg font-bold mb-4">Últimos Ingresos</h3>
                <div className="space-y-4">
                    {stats.recentActivity.length > 0 ? (
                        stats.recentActivity.map((activity, index) => (
                            <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                                <div className="flex items-center gap-3">
                                    <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center text-blue-600">
                                        👤
                                    </div>
                                    <div>
                                        <p className="font-semibold text-gray-800">{activity.visitor_name}</p>
                                        <p className="text-xs text-gray-500">Visita a Apt. {activity.units?.number}</p>
                                    </div>
                                </div>
                                <p className="text-sm font-medium text-gray-600">{activity.visit_time}</p>
                            </div>
                        ))
                    ) : (
                        <p className="text-center text-gray-500 py-4">No hay actividad reciente</p>
                    )}
                </div>
            </div>
        </div>
    )
}
