import { useState, useEffect } from 'react'
import { supabase } from '../services/supabaseClient'
import { useAuth } from '../hooks/useAuth'
import { useNavigate } from 'react-router-dom'

export default function PorterPackages() {
    const { user } = useAuth()
    const navigate = useNavigate()
    const [packages, setPackages] = useState([])
    const [units, setUnits] = useState([])
    const [loading, setLoading] = useState(true)
    const [submitting, setSubmitting] = useState(false)
    const [formData, setFormData] = useState({
        package_description: '',
        courier: '',
        unit_id: '',
        recipient_name: '',
    })

    useEffect(() => {
        loadInitialData()
    }, [])

    const loadInitialData = async () => {
        try {
            const { data: userData } = await supabase
                .from('users')
                .select('building_id')
                .eq('id', user.id)
                .single()

            if (!userData?.building_id) return

            const { data: unitsData } = await supabase
                .from('units')
                .select('id, number, tower')
                .eq('building_id', userData.building_id)
                .order('number')

            setUnits(unitsData || [])

            const { data: packagesData } = await supabase
                .from('packages')
                .select('*, units(number, tower)')
                .eq('status', 'received') // Solo mostrar recibidos (pendientes de entrega)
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

            setFormData({ package_description: '', courier: '', unit_id: '', recipient_name: '' })
            loadInitialData()
            alert('Paquete registrado')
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

    return (
        <div className="min-h-screen bg-gray-50 p-4">
            <div className="max-w-4xl mx-auto">
                <button onClick={() => navigate('/porter')} className="mb-4 text-orange-600 font-medium">
                    ← Volver al Dashboard
                </button>

                <h1 className="text-3xl font-bold text-gray-800 mb-8">Gestión de Paquetería</h1>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                    <div className="bg-white p-6 rounded-xl shadow-sm">
                        <h2 className="text-xl font-bold mb-4">Recibir Nuevo Paquete</h2>
                        <form onSubmit={handleSubmit} className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Descripción (Ej: Caja mediana)</label>
                                <input
                                    type="text"
                                    required
                                    className="w-full p-2 border rounded"
                                    value={formData.package_description}
                                    onChange={(e) => setFormData({ ...formData, package_description: e.target.value })}
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Empresa Mensajería (Ej: DHL, Servientrega)</label>
                                <input
                                    type="text"
                                    className="w-full p-2 border rounded"
                                    value={formData.courier}
                                    onChange={(e) => setFormData({ ...formData, courier: e.target.value })}
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Unidad Destinataria</label>
                                <select
                                    required
                                    className="w-full p-2 border rounded"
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
                                <label className="block text-sm font-medium text-gray-700 mb-1">Nombre de quien recibe (en el paquete)</label>
                                <input
                                    type="text"
                                    className="w-full p-2 border rounded"
                                    value={formData.recipient_name}
                                    onChange={(e) => setFormData({ ...formData, recipient_name: e.target.value })}
                                />
                            </div>
                            <button
                                type="submit"
                                disabled={submitting}
                                className="w-full bg-orange-600 text-white font-bold py-2 rounded hover:bg-orange-700 disabled:opacity-50"
                            >
                                {submitting ? 'Guardando...' : 'Confirmar Recepción'}
                            </button>
                        </form>
                    </div>

                    <div className="bg-white p-6 rounded-xl shadow-sm">
                        <h2 className="text-xl font-bold mb-4">Paquetes Pendientes de Entrega</h2>
                        {loading ? (
                            <p>Cargando...</p>
                        ) : (
                            <div className="space-y-4">
                                {packages.length === 0 ? (
                                    <p className="text-gray-500">No hay paquetes pendientes.</p>
                                ) : (
                                    packages.map(p => (
                                        <div key={p.id} className="p-3 bg-gray-50 rounded border flex justify-between items-center">
                                            <div>
                                                <p className="font-bold">{p.package_description}</p>
                                                <p className="text-sm text-gray-600">Apt. {p.units?.number} | {p.courier}</p>
                                            </div>
                                            <button
                                                onClick={() => handleDeliver(p.id)}
                                                className="bg-green-600 text-white text-xs px-3 py-1 rounded hover:bg-green-700 font-bold"
                                            >
                                                Entregar
                                            </button>
                                        </div>
                                    ))
                                )}
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    )
}
