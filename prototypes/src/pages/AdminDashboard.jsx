import { Routes, Route } from 'react-router-dom'
import { useState, lazy, Suspense } from 'react'
import { useAuth } from '../hooks/useAuth'
import Header from '../components/shared/Header'
import Sidebar from '../components/shared/Sidebar'
import ErrorBoundary from '../components/shared/ErrorBoundary'
import SkeletonLoader from '../components/shared/SkeletonLoader'

// Lazy loading de componentes
const AdminOverview = lazy(() => import('../components/admin/AdminOverview'))
const AdminUsers = lazy(() => import('../components/admin/AdminUsers'))
const AdminPayments = lazy(() => import('../components/admin/AdminPayments'))
const AdminAnnouncements = lazy(() => import('../components/admin/AdminAnnouncements'))

export default function AdminDashboard() {
    const { user } = useAuth()
    const [isSidebarOpen, setIsSidebarOpen] = useState(true)

    const adminItems = [
        { icon: '📊', label: 'Resumen', path: '/admin' },
        { icon: '👥', label: 'Usuarios', path: '/admin/users' },
        { icon: '💳', label: 'Pagos', path: '/admin/payments' },
        { icon: '📢', label: 'Comunicados', path: '/admin/announcements' },
        { icon: '⚙️', label: 'Ajustes', path: '/admin/settings' },
    ]

    return (
        <div className="flex">
            <Sidebar
                items={adminItems}
                isOpen={isSidebarOpen}
                onToggle={() => setIsSidebarOpen(!isSidebarOpen)}
            />
            <main className={`flex-1 transition-all duration-300 ${isSidebarOpen ? 'ml-64' : 'ml-20'}`}>
                <Header
                    title="Administración"
                    subtitle={`Bienvenido, ${user?.name || 'Administrador'}`}
                />
                <div className="p-6 bg-gray-100 min-h-screen">
                    <ErrorBoundary>
                        <Suspense fallback={<SkeletonLoader type="table" />}>
                            <Routes>
                                <Route path="/" element={<AdminOverview />} />
                                <Route path="/users" element={<AdminUsers />} />
                                <Route path="/payments" element={<AdminPayments />} />
                                <Route path="/announcements" element={<AdminAnnouncements />} />
                                <Route path="/settings" element={<div className="p-4 bg-white rounded shadow text-gray-500">Configuración en desarrollo...</div>} />
                            </Routes>
                        </Suspense>
                    </ErrorBoundary>
                </div>
            </main>
        </div>
    )
}