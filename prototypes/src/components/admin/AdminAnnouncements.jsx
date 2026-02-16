import { useState, useEffect } from 'react'
import { supabase } from '../../services/supabaseClient'
import { useAuth } from '../../hooks/useAuth'
import SkeletonLoader from '../shared/SkeletonLoader'

export default function AdminAnnouncements() {
    const { user } = useAuth()
    const [announcements, setAnnouncements] = useState([])
    const [loading, setLoading] = useState(true)
    const [showForm, setShowForm] = useState(false)
    const [formData, setFormData] = useState({
        title: '',
        content: '',
        priority: 'normal',
    })

    useEffect(() => {
        loadAnnouncements()
    }, [user?.id])

    const loadAnnouncements = async () => {
        try {
            const { data: adminData } = await supabase
                .from('users')
                .select('building_id')
                .eq('id', user.id)
                .single()

            if (!adminData?.building_id) {
                console.warn('Admin has no building_id assigned')
                setLoading(false)
                return
            }

            const { data: announcementsData } = await supabase
                .from('announcements')
                .select('*')
                .eq('building_id', adminData.building_id)
                .order('published_at', { ascending: false })

            setAnnouncements(announcementsData || [])
        } catch (error) {
            console.error('Error loading announcements:', error)
        } finally {
            setLoading(false)
        }
    }

    const handleAddAnnouncement = async (e) => {
        e.preventDefault()

        try {
            const { data: adminData } = await supabase
                .from('users')
                .select('building_id')
                .eq('id', user.id)
                .single()

            if (!adminData?.building_id) {
                throw new Error('No tienes un edificio asignado. Contacta al super-admin.')
            }

            const { error } = await supabase
                .from('announcements')
                .insert([
                    {
                        building_id: adminData.building_id,
                        title: formData.title,
                        content: formData.content,
                        priority: formData.priority,
                        admin_id: user.id,
                    },
                ])

            if (error) throw error

            alert('Comunicado publicado exitosamente')
            setFormData({ title: '', content: '', priority: 'normal' })
            setShowForm(false)
            loadAnnouncements()
        } catch (error) {
            alert('Error: ' + error.message)
        }
    }

    const handleDeleteAnnouncement = async (id) => {
        if (window.confirm('¿Estás seguro de que quieres eliminar este comunicado?')) {
            try {
                const { error } = await supabase
                    .from('announcements')
                    .delete()
                    .eq('id', id)

                if (error) throw error
                loadAnnouncements()
            } catch (error) {
                alert('Error: ' + error.message)
            }
        }
    }

    if (loading) {
        return <SkeletonLoader type="list" count={3} />
    }

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <h2 className="text-2xl font-bold">Comunicados</h2>
                <button
                    onClick={() => setShowForm(!showForm)}
                    className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded transition"
                >
                    {showForm ? '✕ Cancelar' : '+ Nuevo Comunicado'}
                </button>
            </div>

            {/* Formulario */}
            {showForm && (
                <div className="bg-white rounded-lg shadow p-6">
                    <form onSubmit={handleAddAnnouncement} className="space-y-4">
                        <div>
                            <label htmlFor="title" className="block text-gray-700 font-semibold mb-2">Título</label>
                            <input
                                id="title"
                                type="text"
                                value={formData.title}
                                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-blue-500"
                                required
                            />
                        </div>
                        <div>
                            <label htmlFor="content" className="block text-gray-700 font-semibold mb-2">Contenido</label>
                            <textarea
                                id="content"
                                value={formData.content}
                                onChange={(e) => setFormData({ ...formData, content: e.target.value })}
                                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-blue-500 resize-none"
                                rows="5"
                                required
                            />
                        </div>
                        <div>
                            <label htmlFor="priority" className="block text-gray-700 font-semibold mb-2">Prioridad</label>
                            <select
                                id="priority"
                                value={formData.priority}
                                onChange={(e) => setFormData({ ...formData, priority: e.target.value })}
                                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-blue-500"
                            >
                                <option value="low">Baja</option>
                                <option value="normal">Normal</option>
                                <option value="high">Alta</option>
                            </select>
                        </div>
                        <button
                            type="submit"
                            className="w-full bg-blue-600 hover:bg-blue-700 text-white py-2 rounded-lg transition font-semibold"
                        >
                            Publicar Comunicado
                        </button>
                    </form>
                </div>
            )}

            {/* Lista de comunicados */}
            <div className="space-y-4">
                {announcements.length > 0 ? (
                    announcements.map((announcement) => (
                        <div key={announcement.id} className="bg-white rounded-lg shadow p-6 border-l-4 border-blue-500">
                            <div className="flex justify-between items-start mb-2">
                                <div>
                                    <h3 className="text-xl font-bold text-gray-800">{announcement.title}</h3>
                                    <span className={`inline-block px-3 py-1 rounded-full text-sm font-semibold mt-2 ${announcement.priority === 'high' ? 'bg-red-100 text-red-800' :
                                        announcement.priority === 'low' ? 'bg-gray-100 text-gray-800' :
                                            'bg-yellow-100 text-yellow-800'
                                        }`}>
                                        {announcement.priority === 'high' ? '🔴 Alta' :
                                            announcement.priority === 'low' ? '⚪ Baja' :
                                                '🟡 Normal'}
                                    </span>
                                </div>
                                <button
                                    onClick={() => handleDeleteAnnouncement(announcement.id)}
                                    className="text-red-600 hover:text-red-800 font-semibold"
                                >
                                    Eliminar
                                </button>
                            </div>
                            <p className="text-gray-700 my-3">{announcement.content}</p>
                            <p className="text-xs text-gray-500">
                                {new Date(announcement.published_at).toLocaleDateString('es-ES', {
                                    weekday: 'long',
                                    year: 'numeric',
                                    month: 'long',
                                    day: 'numeric',
                                    hour: '2-digit',
                                    minute: '2-digit',
                                })}
                            </p>
                        </div>
                    ))
                ) : (
                    <div className="text-center py-12 text-gray-500">
                        No hay comunicados publicados
                    </div>
                )}
            </div>
        </div>
    )
}