import { useState, useEffect } from 'react'
import { supabase } from '../../services/supabaseClient'
import { useAuth } from '../../hooks/useAuth'
import SkeletonLoader from '../shared/SkeletonLoader'

export default function ResidentHome() {
    const { user } = useAuth()
    const [unit, setUnit] = useState(null)
    const [latestPayments, setLatestPayments] = useState([])
    const [announcements, setAnnouncements] = useState([])
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        loadHomeData()
    }, [user?.id])

    const loadHomeData = async () => {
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

            // Obtener unidad
            const { data: unitsData } = await supabase
                .from('units')
                .select('*')
                .eq('building_id', userData.building_id)
                .limit(1)

            if (unitsData?.length > 0) {
                setUnit(unitsData[0])

                // Obtener últimos pagos
                const { data: paymentsData } = await supabase
                    .from('payments')
                    .select('*')
                    .eq('unit_id', unitsData[0].id)
                    .order('created_at', { ascending: false })
                    .limit(3)

                setLatestPayments(paymentsData || [])
            }

            // Obtener comunicados
            const { data: announcementsData } = await supabase
                .from('announcements')
                .select('*')
                .eq('building_id', userData.building_id)
                .order('published_at', { ascending: false })
                .limit(3)

            setAnnouncements(announcementsData || [])
        } catch (error) {
            console.error('Error:', error)
        } finally {
            setLoading(false)
        }
    }

    if (loading) return <SkeletonLoader count={3} />

    return (
        <div className="space-y-6">
            {/* Mi Unidad */}
            {unit && (
                <div className="bg-white rounded-lg shadow p-6">
                    <h2 className="text-2xl font-bold mb-4">🏠 Mi Unidad</h2>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <div>
                            <p className="text-gray-600 text-sm">Apartamento</p>
                            <p className="text-2xl font-bold text-gray-800">{unit.number}</p>
                        </div>
                        <div>
                            <p className="text-gray-600 text-sm">Torre</p>
                            <p className="text-2xl font-bold text-gray-800">{unit.tower || 'N/A'}</p>
                        </div>
                        <div>
                            <p className="text-gray-600 text-sm">Propietario</p>
                            <p className="text-lg font-bold text-gray-800">{unit.owner_name}</p>
                            <p className="text-neutral-600 text-sm">Apartamento</p>
                            <p className="text-2xl font-bold text-neutral-800">{unit.number}</p>
                        </div>
                        <div>
                            <p className="text-neutral-600 text-sm">Torre</p>
                            <p className="text-2xl font-bold text-neutral-800">{unit.tower || 'N/A'}</p>
                        </div>
                        <div>
                            <p className="text-neutral-600 text-sm">Propietario</p>
                            <p className="text-lg font-bold text-neutral-800">{unit.owner_name}</p>
                        </div>
                    </div>
                </div>
            )}

            {/* Últimos Pagos */}
            <div className="card">
                <h2 className="text-2xl font-bold mb-4 text-neutral-900">💳 Mis Últimos Pagos</h2>
                {latestPayments.length > 0 ? (
                    <div className="space-y-3">
                        {latestPayments.map((payment) => (
                            <div key={payment.id} className="flex justify-between items-center p-3 bg-neutral-50 rounded border border-neutral-200">
                                <div>
                                    <p className="font-semibold text-neutral-800">{payment.description}</p>
                                    <p className="text-sm text-neutral-500">{new Date(payment.due_date).toLocaleDateString('es-ES')}</p>
                                </div>
                                <div className="text-right">
                                    <p className="font-bold text-lg text-neutral-900">${parseFloat(payment.amount).toFixed(2)}</p>
                                    <span className={`text-xs font-semibold px-2 py-1 rounded-full ${payment.status === 'paid' ? 'bg-secondary-100 text-secondary-800' :
                                            payment.status === 'overdue' ? 'bg-red-100 text-red-800' :
                                                'bg-amber-100 text-amber-800'
                                        }`}>
                                        {payment.status === 'paid' ? '✓ Pagado' :
                                            payment.status === 'overdue' ? '⚠ Vencido' :
                                                '⏳ Pendiente'}
                                    </span>
                                </div>
                            </div>
                        ))}
                    </div>
                ) : (
                    <p className="text-neutral-500">No tienes pagos registrados</p>
                )}
            </div>

            {/* Comunicados */}
            <div className="card">
                <h2 className="text-2xl font-bold mb-4 text-neutral-900">📢 Comunicados Recientes</h2>
                {announcements.length > 0 ? (
                    <div className="space-y-3">
                        {announcements.map((ann) => (
                            <div key={ann.id} className="border-l-4 border-primary-500 pl-4 py-2 bg-primary-50 rounded">
                                <h3 className="font-bold text-neutral-800">{ann.title}</h3>
                                <p className="text-sm text-neutral-600 mt-1">{ann.content.substring(0, 100)}...</p>
                                <p className="text-xs text-neutral-400 mt-2">
                                    {new Date(ann.published_at).toLocaleDateString('es-ES')}
                                </p>
                            </div>
                        ))}
                    </div>
                ) : (
                    <p className="text-neutral-500">No hay comunicados</p>
                )}
            </div>
        </div>
    )
}