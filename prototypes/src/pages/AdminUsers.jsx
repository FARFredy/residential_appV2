import { useState, useEffect } from 'react'
import { supabase } from '../services/supabaseClient'
import { useAuth } from '../hooks/useAuth'
import { useNavigate } from 'react-router-dom'

export default function AdminUsers() {
    const { user } = useAuth()
    const navigate = useNavigate()
    const [usersList, setUsersList] = useState([])
    const [units, setUnits] = useState([])
    const [loading, setLoading] = useState(true)
    const [editingUser, setEditingUser] = useState(null)

    useEffect(() => {
        loadData()
    }, [])

    const loadData = async () => {
        try {
            const { data: userData } = await supabase
                .from('users')
                .select('building_id')
                .eq('id', user.id)
                .single()

            if (!userData?.building_id) return

            const buildingId = userData.building_id

            const { data: usersData } = await supabase
                .from('users')
                .select('*, units(number, tower)')
                .eq('building_id', buildingId)
                .order('full_name')

            setUsersList(usersData || [])

            const { data: unitsData } = await supabase
                .from('units')
                .select('*')
                .eq('building_id', buildingId)
                .order('number')

            setUnits(unitsData || [])
        } catch (error) {
            console.error('Error:', error)
        } finally {
            setLoading(false)
        }
    }

    const handleAssignUnit = async (userId, unitId) => {
        try {
            const { error } = await supabase
                .from('users')
                .update({ unit_id: unitId })
                .eq('id', userId)

            if (error) throw error
            loadData()
            alert('Unidad asignada correctamente')
        } catch (error) {
            alert('Error al asignar unidad')
        }
    }

    return (
        <div className="min-h-screen bg-gray-50 p-4">
            <div className="max-w-6xl mx-auto">
                <button onClick={() => navigate('/admin')} className="mb-4 text-green-600 font-medium">
                    ← Volver al Dashboard
                </button>

                <h1 className="text-3xl font-bold text-gray-800 mb-8">Gestión de Usuarios</h1>

                <div className="bg-white rounded-xl shadow-sm overflow-hidden">
                    {loading ? (
                        <p className="p-8 text-center text-gray-500">Cargando usuarios...</p>
                    ) : (
                        <div className="overflow-x-auto">
                            <table className="w-full text-left">
                                <thead className="bg-gray-50 text-gray-600 text-sm">
                                    <tr>
                                        <th className="px-6 py-4 font-bold">Nombre</th>
                                        <th className="px-6 py-4 font-bold">Email</th>
                                        <th className="px-6 py-4 font-bold">Rol</th>
                                        <th className="px-6 py-4 font-bold">Unidad Asignada</th>
                                        <th className="px-6 py-4 font-bold">Acciones</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-100">
                                    {usersList.map((u) => (
                                        <tr key={u.id} className="hover:bg-gray-50 transition">
                                            <td className="px-6 py-4 font-medium text-gray-900">{u.full_name}</td>
                                            <td className="px-6 py-4 text-gray-600">{u.email}</td>
                                            <td className="px-6 py-4">
                                                <span className={`px-2 py-1 rounded text-xs font-bold ${u.role === 'admin' ? 'bg-purple-100 text-purple-700' :
                                                        u.role === 'porter' ? 'bg-blue-100 text-blue-700' : 'bg-green-100 text-green-700'
                                                    }`}>
                                                    {u.role.toUpperCase()}
                                                </span>
                                            </td>
                                            <td className="px-6 py-4">
                                                {u.role === 'resident' ? (
                                                    <select
                                                        className="text-sm p-1 border rounded bg-transparent"
                                                        value={u.unit_id || ''}
                                                        onChange={(e) => handleAssignUnit(u.id, e.target.value)}
                                                    >
                                                        <option value="">Sin Asignar</option>
                                                        {units.map(unit => (
                                                            <option key={unit.id} value={unit.id}>
                                                                Apt {unit.number} {unit.tower && `- T${unit.tower}`}
                                                            </option>
                                                        ))}
                                                    </select>
                                                ) : (
                                                    <span className="text-gray-400 text-xs italic">N/A (Staff)</span>
                                                )}
                                            </td>
                                            <td className="px-6 py-4">
                                                <button className="text-gray-400 hover:text-red-600">Eliminar</button>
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
