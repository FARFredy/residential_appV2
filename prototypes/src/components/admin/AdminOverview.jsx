import { useState, useEffect } from 'react'
import { supabase } from '../../services/supabaseClient'
import { useAuth } from '../../hooks/useAuth'
import SkeletonLoader from '../shared/SkeletonLoader'

export default function AdminOverview() {
    const { user } = useAuth()
    const [stats, setStats] = useState({
        totalUnits: 0,
        pendingPayments: 0,
        activeUsers: 0,
        announcements: 0,
    })
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        loadStats()
    }, [user?.id])

    const loadStats = async () => {
        try {
            const { data: adminData } = await supabase
                .from('users')
                .select('building_id')
                .eq('id', user.id)
                .single()

            if (!adminData?.building_id) {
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

            const totalPending = pendingPaymentsData?.reduce((sum, p) => sum + parseFloat(p.amount || 0), 0) || 0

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

    if (loading) {
        return <SkeletonLoader count={4} />
    }

    const statsCards = [
        { title: 'Total Unidades', value: stats.totalUnits, icon: '🏢', color: 'blue' },
        { title: 'Cobros Pendientes', value: `$${stats.pendingPayments.toFixed(2)}`, icon: '💰', color: 'orange' },
        { title: 'Usuarios Activos', value: stats.activeUsers, icon: '👥', color: 'green' },
        { title: 'Comunicados', value: stats.announcements, icon: '📢', color: 'purple' },
    ]

    return (
        <div className="space-y-6">
            {/* Estadísticas */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                {statsCards.map((stat) => (
                    <div key={stat.title} className="bg-white rounded-lg shadow p-6 border-l-4 border-blue-500">
                        <div className="flex justify-between items-start">
                            <div>
                                <p className="text-gray-600 text-sm font-semibold">{stat.title}</p>
                                <p className="text-3xl font-bold text-gray-800 mt-2">{stat.value}</p>
                            </div>
                            <span className="text-3xl">{stat.icon}</span>
                        </div>
                    </div>
                ))}
            </div>

            {/* Gráfico simple */}
            <div className="bg-white rounded-lg shadow p-6">
                <h2 className="text-xl font-bold mb-4">📈 Resumen del Mes</h2>
                <div className="h-64 bg-gray-100 rounded flex items-center justify-center">
                    <p className="text-gray-500">Gráfico - Próximamente</p>
                </div>
            </div>
        </div>
    )
}