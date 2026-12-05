
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter, Routes, Route } from 'react-router-dom';
import ProtectedRoute from './ProtectedRoute';

const mockUseAuth = vi.fn();

vi.mock('../context/AuthContext', () => ({
    useAuth: () => mockUseAuth()
}));

describe('ProtectedRoute', () => {
    beforeEach(() => {
        mockUseAuth.mockReset();
    });

    it('redirects logged-out users to the login page', () => {
        mockUseAuth.mockReturnValue({ currentUser: null });

        render(
            <MemoryRouter initialEntries={['/cart']}>
                <Routes>
                    <Route
                        path="/cart"
                        element={
                            <ProtectedRoute>
                                <h1>Shopping Cart</h1>
                            </ProtectedRoute>
                        }
                    />
                    <Route path="/login" element={<h1>Login Page</h1>} />
                </Routes>
            </MemoryRouter>
        );

        expect(screen.getByRole('heading', { name: 'Login Page' }))
            .toBeInTheDocument();

        expect(screen.queryByRole('heading', { name: 'Shopping Cart' }))
            .not.toBeInTheDocument();
    });

    it('allows logged-in users to access protected pages', () => {
        mockUseAuth.mockReturnValue({
            currentUser: { email: 'test@example.com' }
        });

        render(
            <MemoryRouter initialEntries={['/cart']}>
                <Routes>
                    <Route
                        path="/cart"
                        element={
                            <ProtectedRoute>
                                <h1>Shopping Cart</h1>
                            </ProtectedRoute>
                        }
                    />
                    <Route path="/login" element={<h1>Login Page</h1>} />
                </Routes>
            </MemoryRouter>
        );

        expect(screen.getByRole('heading', { name: 'Shopping Cart' }))
            .toBeInTheDocument();

        expect(screen.queryByRole('heading', { name: 'Login Page' }))
            .not.toBeInTheDocument();
    });
});
