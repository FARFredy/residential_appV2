import { useState, useEffect } from 'react'
import { supabase } from '../../services/supabaseClient'
import { useAuth } from '../../hooks/useAuth'
import SkeletonLoader from '../shared/SkeletonLoader'

export default function ResidentPayments() {
    const { user } = useAuth()
    const [payments, setPayments] = useState([])
    const [loading, setLoading] = useState(true)
    const [unitId, setUnitId] = useState(null)

    useEffect(() => {
        loadPayments()
    }, [user?.id])

    const loadPayments = async () => {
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

            const { data: unitsData } = await supabase
                .from('units')
                .select('id')
                .eq('building_id', userData.building_id)
                .limit(1)

            if (unitsData?.length > 0) {
                setUnitId(unitsData[0].id)

                const { data: paymentsData } = await supabase
                    .from('payments')
                    .select('*')
                    .eq('unit_id', unitsData[0].id)
                    .order('due_date', { ascending: true })

                setPayments(paymentsData || [])
            }
        } catch (error) {
            console.error('Error:', error)
        } finally {
            setLoading(false)
        }
    }

    if (loading) return <SkeletonLoader type="table" />

    const pendingTotal = payments
        .filter(p => p.status === 'pending')
        .reduce((sum, p) => sum + parseFloat(p.amount), 0)

    const paidTotal = payments
        .filter(p => p.status === 'paid')
        .reduce((sum, p) => sum + parseFloat(p.amount), 0)

    return (
        <div className="space-y-6">
            <h2 className="text-2xl font-bold">💳 Mis Pagos</h2>

            {/* Resumen */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="bg-white rounded-xl shadow-md p-6 border border-neutral-200">
                    <p className="text-neutral-600 text-sm">Pendientes</p>
                    <p className="text-3xl font-bold text-amber-600">${pendingTotal.toFixed(2)}</p>
                </div>
                <div className="bg-white rounded-xl shadow-md p-6 border border-neutral-200">
                    <p className="text-neutral-600 text-sm">Pagados</p>
                    <p className="text-3xl font-bold text-success">${paidTotal.toFixed(2)}</p>
                </div>
                <div className="bg-white rounded-xl shadow-md p-6 border border-neutral-200">
                    <p className="text-neutral-600 text-sm">Total</p>
                    <p className="text-3xl font-bold text-neutral-800">${(pendingTotal + paidTotal).toFixed(2)}</p>
                </div>
            </div>

            {/* Tabla de pagos */}
            <div className="bg-white rounded-xl shadow-md overflow-hidden border border-neutral-200">
                <table className="w-full">
                    <thead className="bg-neutral-50 border-b border-neutral-200">
                        <tr>
                            <th className="px-6 py-3 text-left font-semibold text-neutral-700">Descripción</th>
                            <th className="px-6 py-3 text-left font-semibold text-neutral-700">Monto</th>
                            <th className="px-6 py-3 text-left font-semibold text-neutral-700">Vencimiento</th>
                            <th className="px-6 py-3 text-left font-semibold text-neutral-700">Estado</th>
                        </tr>
                    </thead>
                    <tbody>
                        {payments.length > 0 ? (
                            payments.map((payment) => (
                                <tr key={payment.id} className="border-b border-neutral-100 hover:bg-neutral-50">
                                    <td className="px-6 py-4 text-neutral-800">{payment.description}</td>
                                    <td className="px-6 py-4 font-bold text-neutral-900">${parseFloat(payment.amount).toFixed(2)}</td>
                                    <td className="px-6 py-4 text-neutral-600">{new Date(payment.due_date).toLocaleDateString('es-ES')}</td>
                                    <td className="px-6 py-4">
                                        <span className={`px-3 py-1 rounded-full text-sm font-semibold ${payment.status === 'paid' ? 'bg-secondary-100 text-secondary-800' :
                                                payment.status === 'overdue' ? 'bg-red-100 text-red-800' :
                                                    'bg-amber-100 text-amber-800'
                                            }`}>
                                            {payment.status === 'paid' ? '✓ Pagado' :
                                                payment.status === 'overdue' ? '⚠ Vencido' :
                                                    '⏳ Pendiente'}
                                        </span>
                                    </td>
                                </tr>
                            ))
                        ) : (
                            <tr>
                                <td colSpan="4" className="px-6 py-4 text-center text-gray-500">
                                    No tienes pagos registrados
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    )
}