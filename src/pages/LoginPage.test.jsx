import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import LoginPage from './LoginPage';

const mocks = vi.hoisted(() => ({
    login: vi.fn(),
    navigate: vi.fn()
}));

vi.mock('../context/AuthContext', () => ({
    useAuth: () => ({
        login: mocks.login
    })
}));

vi.mock('react-router-dom', async (importOriginal) => {
    const actual = await importOriginal();
    return {
        ...actual,
        useNavigate: () => mocks.navigate
    };
});

function setup() {
    const user = userEvent.setup();

    render(
        <MemoryRouter>
            <LoginPage />
        </MemoryRouter>
    );

    return { user };
}

describe('LoginPage', () => {
    beforeEach(() => {
        vi.clearAllMocks();
    });

    it('displays the login form', () => {
        setup();

        expect(screen.getByRole('heading', { name: 'Log In' }))
            .toBeInTheDocument();
        expect(screen.getByLabelText('Email')).toBeInTheDocument();
        expect(screen.getByLabelText('Password')).toBeInTheDocument();
    });

    it('logs in successfully and redirects home', async () => {
        mocks.login.mockResolvedValue({});

        const { user } = setup();

        await user.type(screen.getByLabelText('Email'), 'test@example.com');
        await user.type(screen.getByLabelText('Password'), 'password123');
        await user.click(screen.getByRole('button', { name: 'Log In' }));

        expect(mocks.login).toHaveBeenCalledWith(
            'test@example.com',
            'password123'
        );
        expect(mocks.navigate).toHaveBeenCalledWith('/');
    });

    it('displays an error when login fails', async () => {
        mocks.login.mockRejectedValue(new Error('Login failed'));

        const { user } = setup();

        await user.type(screen.getByLabelText('Email'), 'test@example.com');
        await user.type(screen.getByLabelText('Password'), 'wrongpassword');
        await user.click(screen.getByRole('button', { name: 'Log In' }));

        expect(await screen.findByRole('alert'))
            .toHaveTextContent('Unable to log in. Check your email and password.');
    });

    it('rejects empty fields', () => {
        setup();

        fireEvent.submit(screen.getByRole('button', { name: 'Log In' }).closest('form'));

        expect(screen.getByRole('alert'))
            .toHaveTextContent('Please enter your email and password.');
        expect(mocks.login).not.toHaveBeenCalled();
    });
});
