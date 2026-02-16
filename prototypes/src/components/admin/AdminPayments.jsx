import { useState, useEffect } from 'react'
import { supabase } from '../../services/supabaseClient'
import { useAuth } from '../../hooks/useAuth'
import SkeletonLoader from '../shared/SkeletonLoader'

export default function AdminPayments() {
    const { user } = useAuth()
    const [payments, setPayments] = useState([])
    const [loading, setLoading] = useState(true)
    const [showForm, setShowForm] = useState(false)
    const [formData, setFormData] = useState({
        unit_id: '',
        amount: '',
        description: '',
        due_date: '',
    })
    const [units, setUnits] = useState([])
    const [filter, setFilter] = useState('all')

    useEffect(() => {
        loadPayments()
    }, [user?.id, filter])

    const loadPayments = async () => {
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

            // Cargar unidades para el formulario
            const { data: unitsData } = await supabase
                .from('units')
                .select('*')
                .eq('building_id', adminData.building_id)
            setUnits(unitsData || [])

            let query = supabase
                .from('payments')
                .select(`
                    *,
                    users!payments_user_id_fkey (full_name, email),
                    units!payments_unit_id_fkey (number, tower)
                `)
                .eq('units.building_id', adminData.building_id)

            if (filter !== 'all') {
                query = query.eq('status', filter)
            }

            const { data, error } = await query.order('created_at', { ascending: false })

            if (error) throw error
            setPayments(data || [])
        } catch (error) {
            console.error('Error loading payments:', error)
        } finally {
            setLoading(false)
        }
    }

    const handleAddPayment = async (e) => {
        e.preventDefault()

        if (parseFloat(formData.amount) <= 0) {
            alert('El monto debe ser mayor a 0.')
            return
        }

        try {
            const { error } = await supabase
                .from('payments')
                .insert([
                    {
                        unit_id: formData.unit_id,
                        amount: parseFloat(formData.amount),
                        description: formData.description,
                        due_date: formData.due_date,
                        status: 'pending',
                    },
                ])

            if (error) throw error

            alert('Pago registrado exitosamente')
            setFormData({ unit_id: '', amount: '', description: '', due_date: '' })
            setShowForm(false)
            loadPayments()
        } catch (error) {
            alert('Error: ' + error.message)
        }
    }

    const handleMarkAsPaid = async (paymentId) => {
        try {
            const { error } = await supabase
                .from('payments')
                .update({ status: 'paid', paid_date: new Date().toISOString() })
                .eq('id', paymentId)

            if (error) throw error
            loadPayments()
        } catch (error) {
            alert('Error: ' + error.message)
        }
    }

    if (loading) {
        return <SkeletonLoader type="table" />
    }

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <h2 className="text-2xl font-bold">Gestionar Pagos</h2>
                <div className="flex gap-4">
                    <select
                        value={filter}
                        onChange={(e) => setFilter(e.target.value)}
                        className="p-2 border rounded-lg bg-white shadow-sm"
                    >
                        <option value="all">Todos los estados</option>
                        <option value="pending">Pendientes</option>
                        <option value="paid">Pagados</option>
                        <option value="overdue">Vencidos</option>
                    </select>
                    <button
                        onClick={() => setShowForm(!showForm)}
                        className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg transition shadow-sm font-semibold"
                    >
                        {showForm ? '✕ Cancelar' : '+ Nuevo Pago'}
                    </button>
                </div>
            </div>

            {/* Formulario */}
            {showForm && (
                <div className="bg-white rounded-lg shadow-md p-6 border border-gray-100 animate-in fade-in slide-in-from-top-4 duration-300">
                    <form onSubmit={handleAddPayment} className="space-y-4">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                                <label className="block text-gray-700 font-semibold mb-2">Unidad</label>
                                <select
                                    value={formData.unit_id}
                                    onChange={(e) => setFormData({ ...formData, unit_id: e.target.value })}
                                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-blue-500"
                                    required
                                >
                                    <option value="">Seleccionar unidad</option>
                                    {units.map((unit) => (
                                        <option key={unit.id} value={unit.id}>
                                            Apt. {unit.number} - Torre {unit.tower}
                                        </option>
                                    ))}
                                </select>
                            </div>
                            <div>
                                <label className="block text-gray-700 font-semibold mb-2">Monto</label>
                                <input
                                    type="number"
                                    step="0.01"
                                    value={formData.amount}
                                    onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
                                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-blue-500"
                                    required
                                />
                            </div>
                            <div>
                                <label className="block text-gray-700 font-semibold mb-2">Descripción</label>
                                <input
                                    type="text"
                                    value={formData.description}
                                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-blue-500"
                                    placeholder="Ej: Cuota de administración"
                                    required
                                />
                            </div>
                            <div>
                                <label className="block text-gray-700 font-semibold mb-2">Fecha Vencimiento</label>
                                <input
                                    type="date"
                                    value={formData.due_date}
                                    onChange={(e) => setFormData({ ...formData, due_date: e.target.value })}
                                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-blue-500"
                                    required
                                />
                            </div>
                        </div>
                        <button
                            type="submit"
                            className="w-full bg-blue-600 hover:bg-blue-700 text-white py-2 rounded-lg transition font-semibold"
                        >
                            Registrar Pago
                        </button>
                    </form>
                </div>
            )}

            {/* Lista de pagos */}
            <div className="bg-white rounded-lg shadow overflow-hidden border border-gray-100">
                <table className="w-full">
                    <thead className="bg-gray-50 border-b">
                        <tr>
                            <th className="px-6 py-3 text-left font-semibold text-gray-800">Unidad</th>
                            <th className="px-6 py-3 text-left font-semibold text-gray-800">Descripción</th>
                            <th className="px-6 py-3 text-left font-semibold text-gray-800">Monto</th>
                            <th className="px-6 py-3 text-left font-semibold text-gray-800">Estado</th>
                            <th className="px-6 py-3 text-left font-semibold text-gray-800">Vencimiento</th>
                            <th className="px-6 py-3 text-left font-semibold text-gray-800">Acciones</th>
                        </tr>
                    </thead>
                    <tbody>
                        {payments.length > 0 ? (
                            payments.map((payment) => (
                                <tr key={payment.id} className="border-b hover:bg-gray-50 transition">
                                    <td className="px-6 py-4 font-semibold">Apt. {payment.units?.number}</td>
                                    <td className="px-6 py-4">{payment.description}</td>
                                    <td className="px-6 py-4 font-bold text-gray-900">${parseFloat(payment.amount).toLocaleString()}</td>
                                    <td className="px-6 py-4">
                                        <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase ${payment.status === 'paid' ? 'bg-green-100 text-green-700' :
                                            payment.status === 'overdue' ? 'bg-red-100 text-red-700' :
                                                'bg-yellow-100 text-yellow-700'
                                            }`}>
                                            {payment.status === 'paid' ? 'Pagado' :
                                                payment.status === 'overdue' ? 'Vencido' :
                                                    'Pendiente'}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4 text-sm text-gray-600">{new Date(payment.due_date).toLocaleDateString()}</td>
                                    <td className="px-6 py-4">
                                        {payment.status === 'pending' && (
                                            <button
                                                onClick={() => handleMarkAsPaid(payment.id)}
                                                className="text-white bg-green-500 hover:bg-green-600 px-3 py-1 rounded text-sm font-semibold transition"
                                            >
                                                Pagar
                                            </button>
                                        )}
                                    </td>
                                </tr>
                            ))
                        ) : (
                            <tr>
                                <td colSpan="6" className="px-6 py-4 text-center text-gray-500 italic">
                                    No hay registros de pagos.
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    )
}