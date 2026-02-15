import { useState, useEffect } from 'react'
import { useAuth } from '../hooks/useAuth'
import { useNavigate } from 'react-router-dom'
import { supabase } from '../services/supabaseClient'

export default function ResidentDashboard() {
    const { user, logout } = useAuth()
    const navigate = useNavigate()
    const [unitData, setUnitData] = useState(null)
    const [payments, setPayments] = useState([])
    const [announcements, setAnnouncements] = useState([])
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        loadResidentData()
    }, [user?.id])

    const loadResidentData = async () => {
        try {
            // Obtener datos del edificio del residente
            const { data: userData } = await supabase
                .from('users')
                .select('building_id')
                .eq('id', user.id)
                .single()

            if (!userData?.building_id) {
                setLoading(false)
                return
            }

            // Obtener unidades del edificio (para simplificar, asignamos la primera)
            const { data: unitsData } = await supabase
                .from('units')
                .select('*')
                .eq('building_id', userData.building_id)
                .limit(1)

            if (unitsData?.length > 0) {
                const unit = unitsData[0]
                setUnitData(unit)

                // Obtener pagos de esta unidad
                const { data: paymentsData } = await supabase
                    .from('payments')
                    .select('*')
                    .eq('unit_id', unit.id)
                    .order('created_at', { ascending: false })

                setPayments(paymentsData || [])
            }

            // Obtener comunicados del edificio
            const { data: announcementsData } = await supabase
                .from('announcements')
                .select('*')
                .eq('building_id', userData.building_id)
                .order('published_at', { ascending: false })
                .limit(5)

            setAnnouncements(announcementsData || [])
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
                        <h1 className="text-2xl font-bold text-gray-800">Mi Portal</h1>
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
                {/* Mi Unidad */}
                {unitData && (
                    <div className="bg-white rounded-lg shadow p-6 mb-6">
                        <h2 className="text-2xl font-bold mb-4">🏠 Mi Unidad</h2>
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                            <div>
                                <p className="text-gray-600 text-sm">Apartamento</p>
                                <p className="text-2xl font-bold text-gray-800">{unitData.number}</p>
                            </div>
                            <div>
                                <p className="text-gray-600 text-sm">Torre</p>
                                <p className="text-2xl font-bold text-gray-800">{unitData.tower || 'N/A'}</p>
                            </div>
                            <div>
                                <p className="text-gray-600 text-sm">Propietario</p>
                                <p className="text-lg font-bold text-gray-800">{unitData.owner_name}</p>
                            </div>
                        </div>
                    </div>
                )}

                {/* Mis Pagos */}
                <div className="bg-white rounded-lg shadow p-6 mb-6">
                    <h2 className="text-2xl font-bold mb-4">💳 Mis Pagos</h2>
                    {payments.length > 0 ? (
                        <div className="overflow-x-auto">
                            <table className="w-full">
                                <thead className="bg-gray-100">
                                    <tr>
                                        <th className="p-3 text-left">Descripción</th>
                                        <th className="p-3 text-left">Monto</th>
                                        <th className="p-3 text-left">Estado</th>
                                        <th className="p-3 text-left">Fecha Vencimiento</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {payments.map((payment) => (
                                        <tr key={payment.id} className="border-t">
                                            <td className="p-3">{payment.description}</td>
                                            <td className="p-3 font-bold">${payment.amount}</td>
                                            <td className="p-3">
                                                <span className={`px-3 py-1 rounded-full text-sm font-semibold ${payment.status === 'paid' ? 'bg-green-100 text-green-800' :
                                                        payment.status === 'overdue' ? 'bg-red-100 text-red-800' :
                                                            'bg-yellow-100 text-yellow-800'
                                                    }`}>
                                                    {payment.status === 'paid' ? '✓ Pagado' :
                                                        payment.status === 'overdue' ? '⚠ Vencido' :
                                                            '⏳ Pendiente'}
                                                </span>
                                            </td>
                                            <td className="p-3">{new Date(payment.due_date).toLocaleDateString('es-ES')}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    ) : (
                        <p className="text-gray-600">No tienes pagos registrados</p>
                    )}
                </div>

                {/* Comunicados */}
                <div className="bg-white rounded-lg shadow p-6">
                    <h2 className="text-2xl font-bold mb-4">📢 Comunicados</h2>
                    {announcements.length > 0 ? (
                        <div className="space-y-4">
                            {announcements.map((announcement) => (
                                <div key={announcement.id} className="border-l-4 border-blue-500 pl-4 py-2">
                                    <h3 className="font-bold text-gray-800">{announcement.title}</h3>
                                    <p className="text-gray-600 text-sm mt-1">{announcement.content}</p>
                                    <p className="text-xs text-gray-400 mt-2">
                                        {new Date(announcement.published_at).toLocaleDateString('es-ES')}
                                    </p>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <p className="text-gray-600">No hay comunicados</p>
                    )}
                </div>

                {/* Opciones Rápidas */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-8">
                    {[
                        { title: 'Reservar Área', icon: '📅', color: 'blue' },
                        { title: 'Citófono', icon: '📞', color: 'green' },
                        { title: 'Perfil', icon: '👤', color: 'purple' },
                    ].map((item) => (
                        <button
                            key={item.title}
                            className={`bg-white rounded-lg shadow p-6 hover:shadow-lg transition text-left`}
                        >
                            <div className="text-4xl mb-2">{item.icon}</div>
                            <h3 className="font-bold text-lg text-gray-800">{item.title}</h3>
                        </button>
                    ))}
                </div>
            </main>
        </div>
    )
}