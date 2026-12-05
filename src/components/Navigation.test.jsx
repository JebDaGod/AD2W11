
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import userEvent from '@testing-library/user-event';
import Navigation from './Navigation';

const mockUseAuth = vi.fn();
const mockNavigate = vi.fn();
const mockLogout = vi.fn();

vi.mock('../context/AuthContext', () => ({
    useAuth: () => mockUseAuth()
}));

vi.mock('react-router-dom', async (importOriginal) => {
    const actual = await importOriginal();

    return {
        ...actual,
        useNavigate: () => mockNavigate
    };
});

describe('Navigation', () => {
    beforeEach(() => {
        mockUseAuth.mockReset();
        mockNavigate.mockReset();
        mockLogout.mockReset();
    });

    it('displays the login link when logged out', () => {
        mockUseAuth.mockReturnValue({
            currentUser: null,
            logout: mockLogout
        });

        render(
            <MemoryRouter>
                <Navigation />
            </MemoryRouter>
        );

        expect(screen.getByRole('link', { name: 'Login' }))
            .toBeInTheDocument();

        expect(screen.queryByRole('button', { name: 'Log Out' }))
            .not.toBeInTheDocument();
    });

    it('displays the email and logout button when logged in', () => {
        mockUseAuth.mockReturnValue({
            currentUser: { email: 'test@example.com' },
            logout: mockLogout
        });

        render(
            <MemoryRouter>
                <Navigation />
            </MemoryRouter>
        );

        expect(screen.getByText('Welcome, test@example.com'))
            .toBeInTheDocument();

        expect(screen.getByRole('button', { name: 'Log Out' }))
            .toBeInTheDocument();

        expect(screen.queryByRole('link', { name: 'Login' }))
            .not.toBeInTheDocument();
    });

    it('logs out the user and navigates to login', async () => {
        mockUseAuth.mockReturnValue({
            currentUser: { email: 'test@example.com' },
            logout: mockLogout
        });

        mockLogout.mockResolvedValue(undefined);

        const user = userEvent.setup();

        render(
            <MemoryRouter>
                <Navigation />
            </MemoryRouter>
        );

        await user.click(screen.getByRole('button', { name: 'Log Out' }));

        expect(mockLogout).toHaveBeenCalled();
        expect(mockNavigate).toHaveBeenCalledWith('/login');
    });
});
