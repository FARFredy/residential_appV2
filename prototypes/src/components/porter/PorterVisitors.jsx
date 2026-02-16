import { useState, useEffect } from 'react'
import { supabase } from '../../services/supabaseClient'
import { useAuth } from '../../hooks/useAuth'
import SkeletonLoader from '../shared/SkeletonLoader'

export default function PorterVisitors() {
    const { user } = useAuth()
    const [visitors, setVisitors] = useState([])
    const [loading, setLoading] = useState(true)
    const [showForm, setShowForm] = useState(false)
    const [formData, setFormData] = useState({
        visitor_name: '',
        visitor_id_number: '',
        visit_date: new Date().toISOString().split('T')[0],
        visit_time: '',
        unit_id: '',
        purpose: '',
    })
    const [units, setUnits] = useState([])

    useEffect(() => {
        loadData()
    }, [user?.id])

    const loadData = async () => {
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

            // Cargar unidades
            const { data: unitsData } = await supabase
                .from('units')
                .select('*')
                .eq('building_id', userData.building_id)
            setUnits(unitsData || [])

            // Cargar visitantes
            const { data: visitorsData } = await supabase
                .from('visitors')
                .select('*, units(number, tower)')
                .order('created_at', { ascending: false })

            setVisitors(visitorsData || [])
        } catch (error) {
            console.error('Error:', error)
        } finally {
            setLoading(false)
        }
    }

    const handleAddVisitor = async (e) => {
        e.preventDefault()

        if (formData.visitor_name.trim().length < 3) {
            alert('El nombre del visitante debe tener al menos 3 caracteres.')
            return
        }

        try {
            const { error } = await supabase
                .from('visitors')
                .insert([
                    {
                        visitor_name: formData.visitor_name,
                        visitor_id_number: formData.visitor_id_number,
                        visit_date: formData.visit_date,
                        visit_time: formData.visit_time,
                        unit_id: formData.unit_id,
                        purpose: formData.purpose,
                        porter_id: user.id,
                    },
                ])

            if (error) throw error

            alert('Visitante registrado exitosamente')
            setFormData({
                visitor_name: '',
                visitor_id_number: '',
                visit_date: new Date().toISOString().split('T')[0],
                visit_time: '',
                unit_id: '',
                purpose: '',
            })
            setShowForm(false)
            loadData()
        } catch (error) {
            alert('Error: ' + error.message)
        }
    }

    if (loading) return <SkeletonLoader type="table" />

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <h2 className="text-2xl font-bold">👥 Visitantes</h2>
                <button
                    onClick={() => setShowForm(!showForm)}
                    className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded transition"
                >
                    {showForm ? '✕ Cancelar' : '+ Registrar Visitante'}
                </button>
            </div>

            {/* Formulario */}
            {showForm && (
                <div className="bg-white rounded-lg shadow p-6">
                    <form onSubmit={handleAddVisitor} className="space-y-4">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                                <label className="block text-gray-700 font-semibold mb-2">Nombre Visitante</label>
                                <input
                                    type="text"
                                    value={formData.visitor_name}
                                    onChange={(e) => setFormData({ ...formData, visitor_name: e.target.value })}
                                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-blue-500"
                                    required
                                />
                            </div>
                            <div>
                                <label className="block text-gray-700 font-semibold mb-2">Cédula/ID</label>
                                <input
                                    type="text"
                                    value={formData.visitor_id_number}
                                    onChange={(e) => setFormData({ ...formData, visitor_id_number: e.target.value })}
                                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-blue-500"
                                    required
                                />
                            </div>
                            <div>
                                <label className="block text-gray-700 font-semibold mb-2">Fecha Visita</label>
                                <input
                                    type="date"
                                    value={formData.visit_date}
                                    onChange={(e) => setFormData({ ...formData, visit_date: e.target.value })}
                                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-blue-500"
                                    required
                                />
                            </div>
                            <div>
                                <label className="block text-gray-700 font-semibold mb-2">Hora Visita</label>
                                <input
                                    type="time"
                                    value={formData.visit_time}
                                    onChange={(e) => setFormData({ ...formData, visit_time: e.target.value })}
                                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-blue-500"
                                    required
                                />
                            </div>
                            <div>
                                <label className="block text-gray-700 font-semibold mb-2">Unidad a Visitar</label>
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
                                <label className="block text-gray-700 font-semibold mb-2">Propósito Visita</label>
                                <input
                                    type="text"
                                    value={formData.purpose}
                                    onChange={(e) => setFormData({ ...formData, purpose: e.target.value })}
                                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-blue-500"
                                    placeholder="Ej: Reparación, Visita personal"
                                    required
                                />
                            </div>
                        </div>
                        <button
                            type="submit"
                            className="w-full bg-blue-600 hover:bg-blue-700 text-white py-2 rounded-lg transition font-semibold"
                        >
                            Registrar Visitante
                        </button>
                    </form>
                </div>
            )}

            {/* Lista de visitantes */}
            <div className="bg-white rounded-lg shadow overflow-hidden">
                <table className="w-full">
                    <thead className="bg-gray-100 border-b">
                        <tr>
                            <th className="px-6 py-3 text-left font-semibold text-gray-800">Nombre</th>
                            <th className="px-6 py-3 text-left font-semibold text-gray-800">Cédula</th>
                            <th className="px-6 py-3 text-left font-semibold text-gray-800">Unidad</th>
                            <th className="px-6 py-3 text-left font-semibold text-gray-800">Hora</th>
                            <th className="px-6 py-3 text-left font-semibold text-gray-800">Motivo</th>
                        </tr>
                    </thead>
                    <tbody>
                        {visitors.length > 0 ? (
                            visitors.map((v) => (
                                <tr key={v.id} className="border-b hover:bg-gray-50">
                                    <td className="px-6 py-4 font-semibold">{v.visitor_name}</td>
                                    <td className="px-6 py-4">{v.visitor_id_number}</td>
                                    <td className="px-6 py-4">Apt. {v.units?.number}</td>
                                    <td className="px-6 py-4">{v.visit_time}</td>
                                    <td className="px-6 py-4 text-sm text-gray-600">{v.purpose}</td>
                                </tr>
                            ))
                        ) : (
                            <tr>
                                <td colSpan="5" className="px-6 py-4 text-center text-gray-500">
                                    No hay visitantes hoy
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    )
}