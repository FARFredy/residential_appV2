import { Routes, Route } from 'react-router-dom'
import { useState, lazy, Suspense } from 'react'
import { useAuth } from '../hooks/useAuth'
import Header from '../components/shared/Header'
import Sidebar from '../components/shared/Sidebar'
import ErrorBoundary from '../components/shared/ErrorBoundary'
import SkeletonLoader from '../components/shared/SkeletonLoader'

// Lazy loading de componentes
const PorterHome = lazy(() => import('../components/porter/PorterHome'))
const PorterVisitors = lazy(() => import('../components/porter/PorterVisitors'))
const PorterPackages = lazy(() => import('../components/porter/PorterPackages'))

export default function PorterDashboard() {
    const { user } = useAuth()
    const [isSidebarOpen, setIsSidebarOpen] = useState(true)

    const porterItems = [
        { icon: '🏠', label: 'Inicio', path: '/porter' },
        { icon: '👥', label: 'Visitantes', path: '/porter/visitors' },
        { icon: '📦', label: 'Paquetes', path: '/porter/packages' },
    ]

    return (
        <div className="flex">
            <Sidebar
                items={porterItems}
                isOpen={isSidebarOpen}
                onToggle={() => setIsSidebarOpen(!isSidebarOpen)}
            />
            <main className={`flex-1 transition-all duration-300 ${isSidebarOpen ? 'ml-64' : 'ml-20'}`}>
                <Header
                    title="Panel Portero"
                    subtitle={`Bienvenido, ${user?.name || 'Portero'}`}
                />
                <div className="p-6 bg-gray-100 min-h-screen">
                    <ErrorBoundary>
                        <Suspense fallback={<SkeletonLoader type="table" />}>
                            <Routes>
                                <Route path="/" element={<PorterHome />} />
                                <Route path="/visitors" element={<PorterVisitors />} />
                                <Route path="/packages" element={<PorterPackages />} />
                            </Routes>
                        </Suspense>
                    </ErrorBoundary>
                </div>
            </main>
        </div>
    )
}