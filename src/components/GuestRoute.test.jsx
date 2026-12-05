
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter, Routes, Route } from 'react-router-dom';
import GuestRoute from './GuestRoute';

const mocks = vi.hoisted(() => ({
    currentUser: null,
    loading: false
}));

vi.mock('../context/AuthContext', () => ({
    useAuth: () => ({
        currentUser: mocks.currentUser,
        loading: mocks.loading
    })
}));

function TestPage() {
    return <h1>Guest Page</h1>;
}

function HomePage() {
    return <h1>Home Page</h1>;
}

function setup(initialRoute = '/login') {
    render(
        <MemoryRouter initialEntries={[initialRoute]}>
            <Routes>
                <Route
                    path="/login"
                    element={
                        <GuestRoute>
                            <TestPage />
                        </GuestRoute>
                    }
                />
                <Route
                    path="/register"
                    element={
                        <GuestRoute>
                            <TestPage />
                        </GuestRoute>
                    }
                />
                <Route path="/" element={<HomePage />} />
            </Routes>
        </MemoryRouter>
    );
}

describe('GuestRoute', () => {
    beforeEach(() => {
        vi.clearAllMocks();
        mocks.currentUser = null;
        mocks.loading = false;
    });

    it('allows logged-out users to access the login page', () => {
        setup('/login');

        expect(screen.getByRole('heading', { name: 'Guest Page' }))
            .toBeInTheDocument();
    });

    it('allows logged-out users to access the registration page', () => {
        setup('/register');

        expect(screen.getByRole('heading', { name: 'Guest Page' }))
            .toBeInTheDocument();
    });

    it('redirects logged-in users away from the login page', () => {
        mocks.currentUser = { email: 'test@example.com' };

        setup('/login');

        expect(screen.getByRole('heading', { name: 'Home Page' }))
            .toBeInTheDocument();
    });

    it('redirects logged-in users away from the registration page', () => {
        mocks.currentUser = { email: 'test@example.com' };

        setup('/register');

        expect(screen.getByRole('heading', { name: 'Home Page' }))
            .toBeInTheDocument();
    });

    it('displays a loading message while checking authentication', () => {
        mocks.loading = true;

        setup('/login');

        expect(screen.getByText('Loading...'))
            .toBeInTheDocument();
    });
});
