import { useState, useEffect } from 'react'
import { supabase } from '../services/supabaseClient'
import { useAuth } from '../hooks/useAuth'
import { useNavigate } from 'react-router-dom'

export default function ResidentAreas() {
    const { user } = useAuth()
    const navigate = useNavigate()
    const [areas, setAreas] = useState([])
    const [reservations, setReservations] = useState([])
    const [loading, setLoading] = useState(true)
    const [submitting, setSubmitting] = useState(false)

    const [formData, setFormData] = useState({
        area_id: '',
        reservation_date: '',
        start_time: '',
        end_time: '',
    })

    useEffect(() => {
        loadInitialData()
    }, [])

    const loadInitialData = async () => {
        try {
            const { data: userData } = await supabase
                .from('users')
                .select('building_id, unit_id, full_name')
                .eq('id', user.id)
                .single()

            if (!userData?.building_id) return

            const { data: areasData } = await supabase
                .from('areas')
                .select('*')
                .eq('building_id', userData.building_id)
                .eq('is_active', true)

            setAreas(areasData || [])

            const { data: resData } = await supabase
                .from('area_reservations')
                .select('*, areas(name)')
                .eq('unit_id', userData.unit_id)
                .order('reservation_date', { ascending: false })

            setReservations(resData || [])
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
            const { data: userData } = await supabase
                .from('users')
                .select('unit_id, full_name')
                .eq('id', user.id)
                .single()

            const { error } = await supabase
                .from('area_reservations')
                .insert([{
                    ...formData,
                    unit_id: userData.unit_id,
                    resident_name: userData.full_name,
                    status: 'confirmed'
                }])

            if (error) throw error

            setFormData({ area_id: '', reservation_date: '', start_time: '', end_time: '' })
            loadInitialData()
            alert('Reserva realizada con éxito')
        } catch (error) {
            alert('Error: ' + error.message)
        } finally {
            setSubmitting(false)
        }
    }

    return (
        <div className="min-h-screen bg-gray-50 p-4">
            <div className="max-w-4xl mx-auto">
                <button onClick={() => navigate('/resident')} className="mb-4 text-purple-600 font-medium">
                    ← Volver al Dashboard
                </button>

                <h1 className="text-3xl font-bold text-gray-800 mb-8">Reserva de Áreas Comunes</h1>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    <div className="bg-white p-6 rounded-xl shadow-sm">
                        <h2 className="text-xl font-bold mb-4">Nueva Reserva</h2>
                        <form onSubmit={handleSubmit} className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Área Común</label>
                                <select
                                    required
                                    className="w-full p-2 border rounded"
                                    value={formData.area_id}
                                    onChange={(e) => setFormData({ ...formData, area_id: e.target.value })}
                                >
                                    <option value="">Seleccione Área</option>
                                    {areas.map(a => (
                                        <option key={a.id} value={a.id}>{a.name} - Cap: {a.capacity}</option>
                                    ))}
                                </select>
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Fecha</label>
                                <input
                                    type="date"
                                    required
                                    className="w-full p-2 border rounded"
                                    value={formData.reservation_date}
                                    onChange={(e) => setFormData({ ...formData, reservation_date: e.target.value })}
                                />
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Desde</label>
                                    <input
                                        type="time"
                                        required
                                        className="w-full p-2 border rounded"
                                        value={formData.start_time}
                                        onChange={(e) => setFormData({ ...formData, start_time: e.target.value })}
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Hasta</label>
                                    <input
                                        type="time"
                                        required
                                        className="w-full p-2 border rounded"
                                        value={formData.end_time}
                                        onChange={(e) => setFormData({ ...formData, end_time: e.target.value })}
                                    />
                                </div>
                            </div>
                            <button
                                type="submit"
                                disabled={submitting}
                                className="w-full bg-purple-600 text-white font-bold py-2 rounded hover:bg-purple-700 disabled:opacity-50"
                            >
                                {submitting ? 'Reservando...' : 'Confirmar Reserva'}
                            </button>
                        </form>
                    </div>

                    <div className="bg-white p-6 rounded-xl shadow-sm">
                        <h2 className="text-xl font-bold mb-4">Mis Reservas</h2>
                        {loading ? (
                            <p>Cargando...</p>
                        ) : (
                            <div className="space-y-3">
                                {reservations.length === 0 ? (
                                    <p className="text-gray-500">No tienes reservas activas.</p>
                                ) : (
                                    reservations.map(r => (
                                        <div key={r.id} className="p-3 bg-gray-50 rounded border">
                                            <p className="font-bold">{r.areas?.name}</p>
                                            <p className="text-sm text-gray-600">
                                                {new Date(r.reservation_date).toLocaleDateString()} | {r.start_time} - {r.end_time}
                                            </p>
                                            <span className="text-xs font-bold text-green-600">✓ Confirmada</span>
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
