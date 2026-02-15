import { useState, useEffect } from 'react'
import { supabase } from '../services/supabaseClient'
import { useAuth } from '../hooks/useAuth'
import { useNavigate } from 'react-router-dom'

export default function PorterVisitors() {
    const { user } = useAuth()
    const navigate = useNavigate()
    const [visitors, setVisitors] = useState([])
    const [units, setUnits] = useState([])
    const [loading, setLoading] = useState(true)
    const [submitting, setSubmitting] = useState(false)
    const [formData, setFormData] = useState({
        visitor_name: '',
        visitor_id_number: '',
        unit_id: '',
        purpose: '',
    })

    useEffect(() => {
        loadInitialData()
    }, [])

    const loadInitialData = async () => {
        try {
            // 1. Obtener building_id
            const { data: userData } = await supabase
                .from('users')
                .select('building_id')
                .eq('id', user.id)
                .single()

            if (!userData?.building_id) return

            // 2. Obtener unidades para el selector
            const { data: unitsData } = await supabase
                .from('units')
                .select('id, number, tower')
                .eq('building_id', userData.building_id)
                .order('number')

            setUnits(unitsData || [])

            // 3. Obtener visitantes de hoy
            const today = new Date().toISOString().split('T')[0]
            const { data: visitorsData } = await supabase
                .from('visitors')
                .select('*, units(number, tower)')
                .eq('visit_date', today)
                .order('created_at', { ascending: false })

            setVisitors(visitorsData || [])
        } catch (error) {
            console.error('Error loading data:', error)
        } finally {
            setLoading(false)
        }
    }

    const handleSubmit = async (e) => {
        e.preventDefault()
        setSubmitting(true)

        try {
            const { error } = await supabase
                .from('visitors')
                .insert([{
                    ...formData,
                    visit_date: new Date().toISOString().split('T')[0],
                    visit_time: new Date().toLocaleTimeString(),
                    porter_id: user.id,
                    status: 'entered'
                }])

            if (error) throw error

            setFormData({ visitor_name: '', visitor_id_number: '', unit_id: '', purpose: '' })
            loadInitialData() // Recargar lista
            alert('Visitante registrado con éxito')
        } catch (error) {
            alert('Error: ' + error.message)
        } finally {
            setSubmitting(false)
        }
    }

    return (
        <div className="min-h-screen bg-gray-50 p-4">
            <div className="max-w-4xl mx-auto">
                <button onClick={() => navigate('/porter')} className="mb-4 text-blue-600 font-medium">
                    ← Volver al Dashboard
                </button>

                <h1 className="text-3xl font-bold text-gray-800 mb-8">Control de Visitantes</h1>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                    {/* Formulario */}
                    <div className="bg-white p-6 rounded-xl shadow-sm">
                        <h2 className="text-xl font-bold mb-4">Registrar Nuevo Ingreso</h2>
                        <form onSubmit={handleSubmit} className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Nombre Completo</label>
                                <input
                                    type="text"
                                    required
                                    className="w-full p-2 border rounded"
                                    value={formData.visitor_name}
                                    onChange={(e) => setFormData({ ...formData, visitor_name: e.target.value })}
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Identificación / Cédula</label>
                                <input
                                    type="text"
                                    required
                                    className="w-full p-2 border rounded"
                                    value={formData.visitor_id_number}
                                    onChange={(e) => setFormData({ ...formData, visitor_id_number: e.target.value })}
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Unidad Destino</label>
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
                                <label className="block text-sm font-medium text-gray-700 mb-1">Motivo / Empresa</label>
                                <input
                                    type="text"
                                    className="w-full p-2 border rounded"
                                    value={formData.purpose}
                                    onChange={(e) => setFormData({ ...formData, purpose: e.target.value })}
                                />
                            </div>
                            <button
                                type="submit"
                                disabled={submitting}
                                className="w-full bg-blue-600 text-white font-bold py-2 rounded hover:bg-blue-700 disabled:opacity-50"
                            >
                                {submitting ? 'Registrando...' : 'Registrar Entrada'}
                            </button>
                        </form>
                    </div>

                    {/* Lista */}
                    <div className="bg-white p-6 rounded-xl shadow-sm">
                        <h2 className="text-xl font-bold mb-4">Ingresos de Hoy</h2>
                        {loading ? (
                            <p>Cargando...</p>
                        ) : (
                            <div className="space-y-4 max-h-[500px] overflow-y-auto">
                                {visitors.length === 0 ? (
                                    <p className="text-gray-500">No hay ingresos registrados hoy.</p>
                                ) : (
                                    visitors.map(v => (
                                        <div key={v.id} className="border-b pb-3">
                                            <p className="font-bold">{v.visitor_name}</p>
                                            <p className="text-sm text-gray-600">
                                                Destino: Apt. {v.units?.number} | Hora: {v.visit_time}
                                            </p>
                                            <p className="text-xs text-gray-400">ID: {v.visitor_id_number}</p>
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
