import { describe, it, expect, vi } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import Sidebar from '../components/shared/Sidebar'
import Header from '../components/shared/Header'
import { MemoryRouter } from 'react-router-dom'

// Mock de hooks
vi.mock('../hooks/useAuth', () => ({
    useAuth: () => ({
        user: { name: 'Juan Perez', email: 'juan@example.com' },
        logout: vi.fn()
    })
}))

// Mock de supabase
vi.mock('../services/supabaseClient', () => ({
    supabase: {
        auth: {
            signOut: vi.fn().mockResolvedValue({ error: null })
        }
    }
}))

describe('Shared Components', () => {
    describe('Sidebar', () => {
        const mockItems = [
            { path: '/home', label: 'Inicio', icon: '🏠' },
            { path: '/users', label: 'Usuarios', icon: '👤' }
        ]

        it('debería renderizar todos los items de navegación', () => {
            render(
                <MemoryRouter>
                    <Sidebar items={mockItems} isOpen={true} onToggle={() => { }} />
                </MemoryRouter>
            )

            expect(screen.getByText('Inicio')).toBeInTheDocument()
            expect(screen.getByText('Usuarios')).toBeInTheDocument()
        })

        it('debería ocultar las etiquetas si isOpen es false', () => {
            render(
                <MemoryRouter>
                    <Sidebar items={mockItems} isOpen={false} onToggle={() => { }} />
                </MemoryRouter>
            )

            expect(screen.queryByText('Inicio')).not.toBeInTheDocument()
            expect(screen.getByText('🏠')).toBeInTheDocument()
        })

        it('debería llamar a onToggle al hacer clic el botón', () => {
            const onToggle = vi.fn()
            render(
                <MemoryRouter>
                    <Sidebar items={mockItems} isOpen={true} onToggle={onToggle} />
                </MemoryRouter>
            )

            fireEvent.click(screen.getByText('✕'))
            expect(onToggle).toHaveBeenCalled()
        })
    })

    describe('Header', () => {
        it('debería mostrar el título y subtítulo correctamente', () => {
            render(
                <MemoryRouter>
                    <Header title="Dashboard" subtitle="Bienvenido de nuevo" />
                </MemoryRouter>
            )

            expect(screen.getByText('Dashboard')).toBeInTheDocument()
            expect(screen.getByText('Bienvenido de nuevo')).toBeInTheDocument()
        })

        it('debería mostrar la información del usuario logueado', () => {
            render(
                <MemoryRouter>
                    <Header title="Test" />
                </MemoryRouter>
            )

            expect(screen.getByText('Juan Perez')).toBeInTheDocument()
            expect(screen.getByText('juan@example.com')).toBeInTheDocument()
        })
    })
})
