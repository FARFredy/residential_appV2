import { useState, useEffect } from 'react'
import { supabase } from '../services/supabaseClient'
import { useAuth } from '../hooks/useAuth'
import { useNavigate } from 'react-router-dom'

export default function ResidentPayments() {
    const { user } = useAuth()
    const navigate = useNavigate()
    const [payments, setPayments] = useState([])
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        loadPayments()
    }, [])

    const loadPayments = async () => {
        try {
            // 1. Obtener unit_id del usuario
            const { data: userData } = await supabase
                .from('users')
                .select('unit_id')
                .eq('id', user.id)
                .single()

            if (!userData?.unit_id) {
                setLoading(false)
                return
            }

            // 2. Obtener pagos
            const { data: paymentsData } = await supabase
                .from('payments')
                .select('*')
                .eq('unit_id', userData.unit_id)
                .order('due_date', { ascending: false })

            setPayments(paymentsData || [])
        } catch (error) {
            console.error('Error:', error)
        } finally {
            setLoading(false)
        }
    }

    return (
        <div className="min-h-screen bg-gray-50 p-4">
            <div className="max-w-4xl mx-auto">
                <button onClick={() => navigate('/resident')} className="mb-4 text-blue-600 font-medium">
                    ← Volver al Dashboard
                </button>

                <h1 className="text-3xl font-bold text-gray-800 mb-8">Mis Pagos y Obligaciones</h1>

                <div className="bg-white rounded-xl shadow-sm overflow-hidden">
                    {loading ? (
                        <div className="p-8 text-center text-gray-500">Cargando historial de pagos...</div>
                    ) : payments.length === 0 ? (
                        <div className="p-8 text-center text-gray-500">
                            No tienes pagos registrados para esta unidad.
                            <br /> Si consideras que es un error, contacta a administración.
                        </div>
                    ) : (
                        <div className="overflow-x-auto">
                            <table className="w-full">
                                <thead className="bg-gray-50 text-gray-600 text-sm uppercase">
                                    <tr>
                                        <th className="px-6 py-4 text-left font-bold">Descripción</th>
                                        <th className="px-6 py-4 text-left font-bold">Monto</th>
                                        <th className="px-6 py-4 text-left font-bold">Estado</th>
                                        <th className="px-6 py-4 text-left font-bold">Vencimiento</th>
                                        <th className="px-6 py-4 text-left font-bold">Método</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-100">
                                    {payments.map((p) => (
                                        <tr key={p.id} className="hover:bg-gray-50 transition">
                                            <td className="px-6 py-4 text-gray-800">{p.description}</td>
                                            <td className="px-6 py-4 font-bold text-gray-900">${p.amount}</td>
                                            <td className="px-6 py-4">
                                                <span className={`px-3 py-1 rounded-full text-xs font-bold ${p.status === 'paid' ? 'bg-green-100 text-green-700' :
                                                        p.status === 'overdue' ? 'bg-red-100 text-red-700' : 'bg-yellow-100 text-yellow-700'
                                                    }`}>
                                                    {p.status === 'paid' ? 'PAGADO' : p.status === 'overdue' ? 'VENCIDO' : 'PENDIENTE'}
                                                </span>
                                            </td>
                                            <td className="px-6 py-4 text-sm text-gray-500">
                                                {new Date(p.due_date).toLocaleDateString()}
                                            </td>
                                            <td className="px-6 py-4 text-sm text-gray-400">
                                                {p.payment_method || 'N/A'}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>
            </div>
        </div>
    )
}
