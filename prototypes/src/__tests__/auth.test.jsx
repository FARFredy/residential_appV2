import { describe, it, expect, beforeEach, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import { useAuthStore } from '../stores/authStore'
import ProtectedRoute from '../components/shared/ProtectedRoute'
import { MemoryRouter, Routes, Route } from 'react-router-dom'

// Mock de useAuth para controlar el estado en los tests de ProtectedRoute
vi.mock('../hooks/useAuth', () => ({
    useAuth: () => ({
        isAuthenticated: useAuthStore.getState().isAuthenticated,
        role: useAuthStore.getState().role,
        user: useAuthStore.getState().user
    })
}))

describe('Auth System', () => {
    beforeEach(() => {
        // Limpiar el estado antes de cada test
        useAuthStore.getState().logout()
    })

    describe('useAuthStore (Zustand)', () => {
        it('debería tener un estado inicial correcto', () => {
            const state = useAuthStore.getState()
            expect(state.user).toBeNull()
            expect(state.role).toBeNull()
            expect(state.isAuthenticated).toBe(false)
        })

        it('debería actualizar el estado al hacer login', () => {
            const mockUser = { id: '123', email: 'test@example.com' }
            const mockRole = 'admin'

            useAuthStore.getState().login(mockUser, mockRole)

            const state = useAuthStore.getState()
            expect(state.user).toEqual(mockUser)
            expect(state.role).toBe(mockRole)
            expect(state.isAuthenticated).toBe(true)
        })

        it('debería limpiar el estado al hacer logout', () => {
            useAuthStore.getState().login({ id: '123' }, 'resident')
            useAuthStore.getState().logout()

            const state = useAuthStore.getState()
            expect(state.user).toBeNull()
            expect(state.isAuthenticated).toBe(false)
        })
    })

    describe('ProtectedRoute Component', () => {
        const MockChild = () => <div>Contenido Protegido</div>

        it('debería renderizar el hijo si está autenticado y el rol coincide', () => {
            useAuthStore.getState().login({ id: '1' }, 'admin')

            render(
                <MemoryRouter initialEntries={['/admin']}>
                    <ProtectedRoute allowedRoles="admin">
                        <MockChild />
                    </ProtectedRoute>
                </MemoryRouter>
            )

            expect(screen.getByText('Contenido Protegido')).toBeInTheDocument()
        })

        it('debería mostrar Acceso Denegado si el rol no coincide', () => {
            useAuthStore.getState().login({ id: '1' }, 'resident')

            render(
                <MemoryRouter initialEntries={['/admin']}>
                    <ProtectedRoute allowedRoles="admin">
                        <MockChild />
                    </ProtectedRoute>
                </MemoryRouter>
            )

            expect(screen.getByText('Acceso Denegado')).toBeInTheDocument()
            expect(screen.getByText(/Tu rol actual:/)).toHaveTextContent('resident')
        })

        it('debería redirigir si no está autenticado', () => {
            // En jsdom/vitest, Navigate simplemente cambia la ruta en el Router
            render(
                <MemoryRouter initialEntries={['/admin']}>
                    <Routes>
                        <Route path="/login" element={<div>Página de Login</div>} />
                        <Route
                            path="/admin"
                            element={
                                <ProtectedRoute allowedRoles="admin">
                                    <MockChild />
                                </ProtectedRoute>
                            }
                        />
                    </Routes>
                </MemoryRouter>
            )

            expect(screen.getByText('Página de Login')).toBeInTheDocument()
        })
    })
})
