import { Routes, Route } from 'react-router-dom'
import { useState, lazy, Suspense } from 'react'
import { useAuth } from '../hooks/useAuth'
import Header from '../components/shared/Header'
import Sidebar from '../components/shared/Sidebar'
import ErrorBoundary from '../components/shared/ErrorBoundary'
import SkeletonLoader from '../components/shared/SkeletonLoader'

// Lazy loading de componentes
const ResidentHome = lazy(() => import('../components/resident/ResidentHome'))
const ResidentPayments = lazy(() => import('../components/resident/ResidentPayments'))
const ResidentAreas = lazy(() => import('../components/resident/ResidentAreas'))
const ResidentProfile = lazy(() => import('../components/resident/ResidentProfile'))

export default function ResidentDashboard() {
    const { user } = useAuth()
    const [isSidebarOpen, setIsSidebarOpen] = useState(true)

    const residentItems = [
        { icon: '🏠', label: 'Inicio', path: '/resident' },
        { icon: '💳', label: 'Mis Pagos', path: '/resident/payments' },
        { icon: '📅', label: 'Reservas', path: '/resident/areas' },
        { icon: '👤', label: 'Perfil', path: '/resident/profile' },
    ]

    return (
        <div className="flex">
            <Sidebar
                items={residentItems}
                isOpen={isSidebarOpen}
                onToggle={() => setIsSidebarOpen(!isSidebarOpen)}
            />
            <main className={`flex-1 transition-all duration-300 ${isSidebarOpen ? 'ml-64' : 'ml-20'}`}>
                <Header
                    title="Mi Portal"
                    subtitle={`Bienvenido, ${user?.name || 'Residente'}`}
                />
                <div className="p-6 bg-gray-100 min-h-screen">
                    <ErrorBoundary>
                        <Suspense fallback={<SkeletonLoader type="table" />}>
                            <Routes>
                                <Route path="/" element={<ResidentHome />} />
                                <Route path="/payments" element={<ResidentPayments />} />
                                <Route path="/areas" element={<ResidentAreas />} />
                                <Route path="/profile" element={<ResidentProfile />} />
                            </Routes>
                        </Suspense>
                    </ErrorBoundary>
                </div>
            </main>
        </div>
    )
}