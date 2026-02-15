import { useState, useEffect } from 'react'
import { supabase } from '../services/supabaseClient'
import { useAuth } from '../hooks/useAuth'
import { useNavigate } from 'react-router-dom'

export default function AdminAnnouncements() {
    const { user } = useAuth()
    const navigate = useNavigate()
    const [announcements, setAnnouncements] = useState([])
    const [loading, setLoading] = useState(true)
    const [submitting, setSubmitting] = useState(false)
    const [formData, setFormData] = useState({
        title: '',
        content: '',
        priority: 'normal',
    })

    useEffect(() => {
        loadAnnouncements()
    }, [])

    const loadAnnouncements = async () => {
        try {
            const { data: userData } = await supabase
                .from('users')
                .select('building_id')
                .eq('id', user.id)
                .single()

            if (!userData?.building_id) return

            const { data: annData } = await supabase
                .from('announcements')
                .select('*')
                .eq('building_id', userData.building_id)
                .order('published_at', { ascending: false })

            setAnnouncements(annData || [])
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
                .select('building_id')
                .eq('id', user.id)
                .single()

            const { error } = await supabase
                .from('announcements')
                .insert([{
                    ...formData,
                    building_id: userData.building_id,
                    admin_id: user.id,
                    is_active: true
                }])

            if (error) throw error

            setFormData({ title: '', content: '', priority: 'normal' })
            loadAnnouncements()
            alert('Comunicado publicado')
        } catch (error) {
            alert('Error: ' + error.message)
        } finally {
            setSubmitting(false)
        }
    }

    const handleDelete = async (id) => {
        if (!confirm('¿Desea eliminar este comunicado?')) return
        try {
            const { error } = await supabase
                .from('announcements')
                .delete()
                .eq('id', id)

            if (error) throw error
            loadAnnouncements()
        } catch (error) {
            alert('Error al eliminar')
        }
    }

    return (
        <div className="min-h-screen bg-gray-50 p-4">
            <div className="max-w-4xl mx-auto">
                <button onClick={() => navigate('/admin')} className="mb-4 text-purple-600 font-medium">
                    ← Volver al Dashboard
                </button>

                <h1 className="text-3xl font-bold text-gray-800 mb-8">Gestión de Comunicados</h1>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                    <div className="bg-white p-6 rounded-xl shadow-sm">
                        <h2 className="text-xl font-bold mb-4">Publicar Nuevo Anuncio</h2>
                        <form onSubmit={handleSubmit} className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Título</label>
                                <input
                                    type="text"
                                    required
                                    placeholder="Ej: Corte de agua programado"
                                    className="w-full p-2 border rounded"
                                    value={formData.title}
                                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Prioridad</label>
                                <select
                                    className="w-full p-2 border rounded"
                                    value={formData.priority}
                                    onChange={(e) => setFormData({ ...formData, priority: e.target.value })}
                                >
                                    <option value="low">Baja</option>
                                    <option value="normal">Normal</option>
                                    <option value="high">Alta</option>
                                    <option value="urgent">Urgente</option>
                                </select>
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Contenido</label>
                                <textarea
                                    required
                                    rows="4"
                                    className="w-full p-2 border rounded"
                                    value={formData.content}
                                    onChange={(e) => setFormData({ ...formData, content: e.target.value })}
                                ></textarea>
                            </div>
                            <button
                                type="submit"
                                disabled={submitting}
                                className="w-full bg-purple-600 text-white font-bold py-2 rounded hover:bg-purple-700 disabled:opacity-50"
                            >
                                {submitting ? 'Publicando...' : 'Publicar Ahora'}
                            </button>
                        </form>
                    </div>

                    <div className="bg-white p-6 rounded-xl shadow-sm">
                        <h2 className="text-xl font-bold mb-4">Historial de Anuncios</h2>
                        {loading ? (
                            <p>Cargando...</p>
                        ) : (
                            <div className="space-y-4 max-h-[500px] overflow-y-auto">
                                {announcements.length === 0 ? (
                                    <p className="text-gray-500">No hay comunicados publicados.</p>
                                ) : (
                                    announcements.map(a => (
                                        <div key={a.id} className="p-4 border rounded-lg relative hover:shadow-md transition">
                                            <div className="flex justify-between items-start">
                                                <h3 className="font-bold text-gray-900 pr-8">{a.title}</h3>
                                                <button
                                                    onClick={() => handleDelete(a.id)}
                                                    className="text-gray-300 hover:text-red-500 absolute top-4 right-4"
                                                >
                                                    ✕
                                                </button>
                                            </div>
                                            <p className="text-gray-600 text-sm mt-2">{a.content}</p>
                                            <div className="mt-3 flex items-center justify-between">
                                                <span className={`text-[10px] font-bold px-2 py-0.5 rounded uppercase ${a.priority === 'urgent' ? 'bg-red-100 text-red-700' :
                                                        a.priority === 'high' ? 'bg-orange-100 text-orange-700' : 'bg-gray-100 text-gray-600'
                                                    }`}>
                                                    {a.priority}
                                                </span>
                                                <span className="text-[10px] text-gray-400">
                                                    {new Date(a.published_at).toLocaleDateString()}
                                                </span>
                                            </div>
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
