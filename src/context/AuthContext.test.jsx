
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { AuthProvider, useAuth } from './AuthContext';

const mocks = vi.hoisted(() => ({
    register: vi.fn(),
    login: vi.fn(),
    logout: vi.fn(),
    onAuthStateChanged: vi.fn()
}));

vi.mock('firebase/auth', () => ({
    createUserWithEmailAndPassword: mocks.register,
    signInWithEmailAndPassword: mocks.login,
    signOut: mocks.logout,
    onAuthStateChanged: mocks.onAuthStateChanged
}));

vi.mock('../services/firebase', () => ({
    auth: {}
}));

function TestComponent() {
    const { currentUser, register, login, logout } = useAuth();

    return (
        <div>
            <p>
                Current User: {currentUser ? currentUser.email : 'None'}
            </p>

            <button onClick={() => register('test@example.com', 'password123')}>
                Register
            </button>

            <button onClick={() => login('test@example.com', 'password123')}>
                Login
            </button>

            <button onClick={() => logout()}>
                Logout
            </button>
        </div>
    );
}

function setupAuth() {
    const user = userEvent.setup();

    render(
        <AuthProvider>
            <TestComponent />
        </AuthProvider>
    );

    return { user };
}

describe('AuthContext', () => {
    beforeEach(() => {
        vi.clearAllMocks();

        mocks.onAuthStateChanged.mockImplementation((auth, callback) => {
            callback(null);
            return vi.fn();
        });
    });

    it('starts with no authenticated user', () => {
        setupAuth();

        expect(screen.getByText('Current User: None'))
            .toBeInTheDocument();
    });

    it('registers a new user', async () => {
        mocks.register.mockResolvedValue({
            user: { email: 'test@example.com' }
        });

        const { user } = setupAuth();

        await user.click(screen.getByRole('button', { name: 'Register' }));

        expect(mocks.register).toHaveBeenCalledWith(
            {},
            'test@example.com',
            'password123'
        );
    });

    it('logs in an existing user', async () => {
        mocks.login.mockResolvedValue({
            user: { email: 'test@example.com' }
        });

        const { user } = setupAuth();

        await user.click(screen.getByRole('button', { name: 'Login' }));

        expect(mocks.login).toHaveBeenCalledWith(
            {},
            'test@example.com',
            'password123'
        );
    });

    it('logs out the current user', async () => {
        mocks.logout.mockResolvedValue(undefined);

        const { user } = setupAuth();

        await user.click(screen.getByRole('button', { name: 'Logout' }));

        expect(mocks.logout).toHaveBeenCalledWith({});
    });

    it('updates the current user when authentication changes', async () => {
        const testUser = { email: 'test@example.com' };

        mocks.onAuthStateChanged.mockImplementation((auth, callback) => {
            callback(testUser);
            return vi.fn();
        });

        setupAuth();

        await waitFor(() => {
            expect(screen.getByText('Current User: test@example.com'))
                .toBeInTheDocument();
        });
    });
});
