import { useState, useEffect } from 'react'
import { supabase } from '../../services/supabaseClient'
import { useAuth } from '../../hooks/useAuth'
import SkeletonLoader from '../shared/SkeletonLoader'

export default function PorterPackages() {
    const { user } = useAuth()
    const [packages, setPackages] = useState([])
    const [units, setUnits] = useState([])
    const [loading, setLoading] = useState(true)
    const [submitting, setSubmitting] = useState(false)
    const [showForm, setShowForm] = useState(false)
    const [formData, setFormData] = useState({
        package_description: '',
        courier: '',
        unit_id: '',
        recipient_name: '',
    })

    useEffect(() => {
        loadInitialData()
    }, [user?.id])

    const loadInitialData = async () => {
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
                .select('id, number, tower')
                .eq('building_id', userData.building_id)
                .order('number')

            setUnits(unitsData || [])

            const { data: packagesData } = await supabase
                .from('packages')
                .select('*, units(number, tower)')
                .eq('status', 'received')
                .order('created_at', { ascending: false })

            setPackages(packagesData || [])
        } catch (error) {
            console.error('Error:', error)
        } finally {
            setLoading(false)
        }
    }

    const handleSubmit = async (e) => {
        e.preventDefault()
        setSubmitting(true)

        try {
            const { error } = await supabase
                .from('packages')
                .insert([{
                    ...formData,
                    received_date: new Date().toISOString().split('T')[0],
                    received_time: new Date().toLocaleTimeString(),
                    porter_id: user.id,
                    status: 'received'
                }])

            if (error) throw error

            alert('Paquete registrado exitosamente')
            setFormData({ package_description: '', courier: '', unit_id: '', recipient_name: '' })
            setShowForm(false)
            loadInitialData()
        } catch (error) {
            alert('Error: ' + error.message)
        } finally {
            setSubmitting(false)
        }
    }

    const handleDeliver = async (packageId) => {
        try {
            const { error } = await supabase
                .from('packages')
                .update({
                    status: 'delivered',
                    delivered_date: new Date().toISOString().split('T')[0],
                    delivered_time: new Date().toLocaleTimeString()
                })
                .eq('id', packageId)

            if (error) throw error
            loadInitialData()
            alert('Entregado al residente')
        } catch (error) {
            alert('Error al entregar')
        }
    }

    if (loading) return <SkeletonLoader type="list" count={3} />

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <h2 className="text-2xl font-bold text-gray-800">📦 Gestión de Paquetería</h2>
                <button
                    onClick={() => setShowForm(!showForm)}
                    className="bg-orange-600 hover:bg-orange-700 text-white px-4 py-2 rounded-lg transition font-semibold shadow-sm"
                >
                    {showForm ? '✕ Cancelar' : '+ Recibir Paquete'}
                </button>
            </div>

            {showForm && (
                <div className="bg-white p-6 rounded-xl shadow-md border border-gray-100 animate-in fade-in slide-in-from-top-4 duration-300">
                    <h3 className="text-lg font-bold mb-4">Registrar Entrada de Paquete</h3>
                    <form onSubmit={handleSubmit} className="space-y-4">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Descripción</label>
                                <input
                                    type="text"
                                    required
                                    placeholder="Ej: Caja mediana, Sobre de Manila"
                                    className="w-full p-2 border rounded-lg focus:ring-2 focus:ring-orange-500 outline-none"
                                    value={formData.package_description}
                                    onChange={(e) => setFormData({ ...formData, package_description: e.target.value })}
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Empresa Mensajería</label>
                                <input
                                    type="text"
                                    placeholder="Ej: DHL, Servientrega"
                                    className="w-full p-2 border rounded-lg focus:ring-2 focus:ring-orange-500 outline-none"
                                    value={formData.courier}
                                    onChange={(e) => setFormData({ ...formData, courier: e.target.value })}
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Unidad Destinataria</label>
                                <select
                                    required
                                    className="w-full p-2 border rounded-lg focus:ring-2 focus:ring-orange-500 outline-none bg-white"
                                    value={formData.unit_id}
                                    onChange={(e) => setFormData({ ...formData, unit_id: e.target.value })}
                                >
                                    <option value="">Seleccione Unidad</option>
                                    {units.map(u => (
                                        <option key={u.id} value={u.id}>Apt. {u.number} - Torre {u.tower}</option>
                                    ))}
                                </select>
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Destinatario (Nombre en paquete)</label>
                                <input
                                    type="text"
                                    className="w-full p-2 border rounded-lg focus:ring-2 focus:ring-orange-500 outline-none"
                                    value={formData.recipient_name}
                                    onChange={(e) => setFormData({ ...formData, recipient_name: e.target.value })}
                                />
                            </div>
                        </div>
                        <button
                            type="submit"
                            disabled={submitting}
                            className="w-full bg-orange-600 text-white font-bold py-2 rounded-lg hover:bg-orange-700 transition disabled:opacity-50"
                        >
                            {submitting ? 'Guardando...' : 'Confirmar Recepción'}
                        </button>
                    </form>
                </div>
            )}

            <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
                <h3 className="text-xl font-bold mb-4">Pendientes de Entrega</h3>
                {packages.length === 0 ? (
                    <div className="text-center py-8 text-gray-500">
                        <span className="text-4xl block mb-2">📦</span>
                        <p>No hay paquetes pendientes de entrega.</p>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {packages.map(p => (
                            <div key={p.id} className="p-4 bg-gray-50 rounded-lg border border-gray-100 flex justify-between items-center hover:shadow-md transition">
                                <div>
                                    <p className="font-bold text-gray-800">{p.package_description}</p>
                                    <p className="text-sm text-gray-600">Apt. {p.units?.number} | {p.courier}</p>
                                    <p className="text-[10px] text-gray-400 mt-1">Recibido: {p.received_date} {p.received_time}</p>
                                </div>
                                <button
                                    onClick={() => handleDeliver(p.id)}
                                    className="bg-green-500 text-white text-xs px-4 py-2 rounded-lg hover:bg-green-600 font-bold transition shadow-sm"
                                >
                                    Firma Entrega
                                </button>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    )
}
