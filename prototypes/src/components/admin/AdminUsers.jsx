import { useState, useEffect } from 'react'
import { supabase } from '../../services/supabaseClient'
import { useAuth } from '../../hooks/useAuth'
import SkeletonLoader from '../shared/SkeletonLoader'

export default function AdminUsers() {
    const { user } = useAuth()
    const [users, setUsers] = useState([])
    const [loading, setLoading] = useState(true)
    const [showForm, setShowForm] = useState(false)
    const [formData, setFormData] = useState({
        email: '',
        full_name: '',
        role: 'resident',
    })

    useEffect(() => {
        loadUsers()
    }, [user?.id])

    const loadUsers = async () => {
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

            const { data: usersData } = await supabase
                .from('users')
                .select('*')
                .eq('building_id', adminData.building_id)

            setUsers(usersData || [])
        } catch (error) {
            console.error('Error loading users:', error)
        } finally {
            setLoading(false)
        }
    }

    const handleAddUser = async (e) => {
        e.preventDefault()

        // Validaciones avanzadas
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
        if (!emailRegex.test(formData.email)) {
            alert('Por favor ingresa un correo electrónico válido.')
            return
        }

        if (formData.full_name.trim().length < 3) {
            alert('El nombre debe tener al menos 3 caracteres.')
            return
        }

        try {
            // Obtener building_id del admin actual
            const { data: adminData } = await supabase
                .from('users')
                .select('building_id')
                .eq('id', user.id)
                .single()

            if (!adminData?.building_id) {
                throw new Error('No puedes crear usuarios porque no tienes un edificio asignado.')
            }

            // Crear usuario en Auth
            // Pasamos building_id en data para que el trigger lo use
            const { data: authData, error: signUpError } = await supabase.auth.signUp({
                email: formData.email,
                password: 'TempPassword123!',
                options: {
                    data: {
                        full_name: formData.full_name,
                        role: formData.role,
                        building_id: adminData.building_id
                    },
                },
            })

            if (signUpError) throw signUpError

            alert('Usuario creado exitosamente. Se le envió un email de confirmación.')
            setFormData({ email: '', full_name: '', role: 'resident' })
            setShowForm(false)

            // Recargar después de un breve delay para que el trigger procese
            setTimeout(loadUsers, 1000)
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
                <h2 className="text-2xl font-bold">Gestionar Usuarios</h2>
                <button
                    onClick={() => setShowForm(!showForm)}
                    className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded transition"
                >
                    {showForm ? '✕ Cancelar' : '+ Nuevo Usuario'}
                </button>
            </div>

            {/* Formulario agregar usuario */}
            {showForm && (
                <div className="bg-white rounded-lg shadow p-6">
                    <form onSubmit={handleAddUser} className="space-y-4">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                                <label className="block text-gray-700 font-semibold mb-2">Email</label>
                                <input
                                    type="email"
                                    value={formData.email}
                                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-blue-500"
                                    required
                                />
                            </div>
                            <div>
                                <label className="block text-gray-700 font-semibold mb-2">Nombre Completo</label>
                                <input
                                    type="text"
                                    value={formData.full_name}
                                    onChange={(e) => setFormData({ ...formData, full_name: e.target.value })}
                                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-blue-500"
                                    required
                                />
                            </div>
                            <div>
                                <label className="block text-gray-700 font-semibold mb-2">Rol</label>
                                <select
                                    value={formData.role}
                                    onChange={(e) => setFormData({ ...formData, role: e.target.value })}
                                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-blue-500"
                                >
                                    <option value="resident">Residente</option>
                                    <option value="porter">Portero</option>
                                    <option value="admin">Administrador</option>
                                </select>
                            </div>
                        </div>
                        <button
                            type="submit"
                            className="w-full bg-blue-600 hover:bg-blue-700 text-white py-2 rounded-lg transition font-semibold"
                        >
                            Crear Usuario
                        </button>
                    </form>
                </div>
            )}

            {/* Lista de usuarios */}
            <div className="bg-white rounded-lg shadow overflow-hidden">
                <table className="w-full">
                    <thead className="bg-gray-100 border-b">
                        <tr>
                            <th className="px-6 py-3 text-left font-semibold text-gray-800">Nombre</th>
                            <th className="px-6 py-3 text-left font-semibold text-gray-800">Email</th>
                            <th className="px-6 py-3 text-left font-semibold text-gray-800">Rol</th>
                            <th className="px-6 py-3 text-left font-semibold text-gray-800">Acciones</th>
                        </tr>
                    </thead>
                    <tbody>
                        {users.length > 0 ? (
                            users.map((usr) => (
                                <tr key={usr.id} className="border-b hover:bg-gray-50">
                                    <td className="px-6 py-4">{usr.full_name}</td>
                                    <td className="px-6 py-4">{usr.email}</td>
                                    <td className="px-6 py-4">
                                        <span className={`px-3 py-1 rounded-full text-sm font-semibold ${usr.role === 'admin' ? 'bg-red-100 text-red-800' :
                                            usr.role === 'porter' ? 'bg-yellow-100 text-yellow-800' :
                                                'bg-blue-100 text-blue-800'
                                            }`}>
                                            {usr.role === 'admin' ? '👤 Admin' :
                                                usr.role === 'porter' ? '🔑 Portero' :
                                                    '🏠 Residente'}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4">
                                        <button className="text-red-600 hover:text-red-800 font-semibold">
                                            Eliminar
                                        </button>
                                    </td>
                                </tr>
                            ))
                        ) : (
                            <tr>
                                <td colSpan="4" className="px-6 py-4 text-center text-gray-500">
                                    No hay usuarios registrados
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    )
}