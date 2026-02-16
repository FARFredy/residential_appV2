import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import LoginPage from '../pages/LoginPage'
import AdminAnnouncements from '../components/admin/AdminAnnouncements'
import { MemoryRouter, Routes, Route } from 'react-router-dom'
import { supabase } from '../services/supabaseClient'
import { useAuthStore } from '../stores/authStore'

// Mock de supabase
vi.mock('../services/supabaseClient', () => ({
    supabase: {
        auth: {
            signInWithPassword: vi.fn(),
        },
        from: vi.fn(() => ({
            select: vi.fn().mockReturnThis(),
            eq: vi.fn().mockReturnThis(),
            single: vi.fn().mockReturnThis(),
            order: vi.fn().mockReturnThis(),
            insert: vi.fn().mockReturnThis(),
            delete: vi.fn().mockReturnThis(),
        }))
    }
}))

describe('Critical Flows (Integration)', () => {
    beforeEach(() => {
        vi.clearAllMocks()
        useAuthStore.getState().logout()
    })

    describe('Login Flow', () => {
        it('debería iniciar sesión exitosamente y redirigir al dashboard', async () => {
            const mockAuthUser = { user: { id: 'admin-123', email: 'admin@test.com' } }
            const mockUserData = { role: 'admin', full_name: 'Admin User' }

            supabase.auth.signInWithPassword.mockResolvedValue({ data: mockAuthUser, error: null })

            // Mock encadenado para el select de usuarios
            const selectMock = vi.fn().mockReturnThis()
            const eqMock = vi.fn().mockReturnThis()
            const singleMock = vi.fn().mockResolvedValue({ data: mockUserData, error: null })

            supabase.from.mockReturnValue({
                select: selectMock,
                eq: eqMock,
                single: singleMock
            })

            render(
                <MemoryRouter initialEntries={['/login']}>
                    <Routes>
                        <Route path="/login" element={<LoginPage />} />
                        <Route path="/admin" element={<div>Admin Dashboard</div>} />
                    </Routes>
                </MemoryRouter>
            )

            fireEvent.change(screen.getByPlaceholderText('correo@ejemplo.com'), { target: { value: 'admin@test.com' } })
            fireEvent.change(screen.getByPlaceholderText('••••••••'), { target: { value: 'password123' } })

            fireEvent.click(screen.getByText('Iniciar Sesión'))

            await waitFor(() => {
                expect(useAuthStore.getState().isAuthenticated).toBe(true)
                expect(useAuthStore.getState().role).toBe('admin')
                expect(screen.getByText('Admin Dashboard')).toBeInTheDocument()
            })
        })
    })

    describe('Announcement Flow', () => {
        it('debería permitir al admin crear un nuevo comunicado', async () => {
            useAuthStore.getState().login({ id: 'admin-123' }, 'admin')

            const mockBuildingData = { building_id: 'building-789' }

            // Mock para obtener el building_id
            const singleMock = vi.fn().mockResolvedValue({ data: mockBuildingData, error: null })
            const selectMock = vi.fn().mockReturnThis()
            const eqMock = vi.fn().mockReturnThis()
            const insertMock = vi.fn().mockResolvedValue({ error: null })

            supabase.from.mockImplementation((table) => {
                if (table === 'users') {
                    return { select: selectMock, eq: eqMock, single: singleMock }
                }
                if (table === 'announcements') {
                    return {
                        select: vi.fn().mockReturnThis(),
                        eq: vi.fn().mockReturnThis(),
                        order: vi.fn().mockReturnThis(),
                        insert: insertMock
                    }
                }
                return {}
            })

            render(
                <MemoryRouter>
                    <AdminAnnouncements />
                </MemoryRouter>
            )

            // Esperar a que cargue (loading state)
            await waitFor(() => expect(screen.queryByText('Cargando...')).not.toBeInTheDocument())

            fireEvent.click(screen.getByText('+ Nuevo Comunicado'))

            fireEvent.change(screen.getByLabelText('Título'), { target: { value: 'Test Title' } })
            fireEvent.change(screen.getByLabelText('Contenido'), { target: { value: 'Test Content' } })

            fireEvent.click(screen.getByText('Publicar Comunicado'))

            await waitFor(() => {
                expect(insertMock).toHaveBeenCalledWith([
                    expect.objectContaining({
                        title: 'Test Title',
                        content: 'Test Content',
                        building_id: 'building-789'
                    })
                ])
                expect(screen.queryByText('Publicar Comunicado')).not.toBeInTheDocument() // Form closed
            })
        })
    })
})
