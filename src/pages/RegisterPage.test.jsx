
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import RegisterPage from './RegisterPage';

const mocks = vi.hoisted(() => ({
    register: vi.fn(),
    navigate: vi.fn()
}));

vi.mock('../context/AuthContext', () => ({
    useAuth: () => ({
        register: mocks.register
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
            <RegisterPage />
        </MemoryRouter>
    );

    return { user };
}

describe('RegisterPage', () => {
    beforeEach(() => {
        vi.clearAllMocks();
    });

    it('displays the registration form', () => {
        setup();

        expect(screen.getByRole('heading', { name: 'Create an Account' }))
            .toBeInTheDocument();
        expect(screen.getByLabelText('Email')).toBeInTheDocument();
        expect(screen.getByLabelText('Password')).toBeInTheDocument();
        expect(screen.getByLabelText('Confirm Password')).toBeInTheDocument();
    });

    it('registers successfully and redirects home', async () => {
        mocks.register.mockResolvedValue({});

        const { user } = setup();

        await user.type(screen.getByLabelText('Email'), 'test@example.com');
        await user.type(screen.getByLabelText('Password'), 'password123');
        await user.type(screen.getByLabelText('Confirm Password'), 'password123');
        await user.click(screen.getByRole('button', { name: 'Register' }));

        expect(mocks.register).toHaveBeenCalledWith(
            'test@example.com',
            'password123'
        );
        expect(mocks.navigate).toHaveBeenCalledWith('/');
    });

    it('rejects passwords shorter than six characters', async () => {
        const { user } = setup();

        await user.type(screen.getByLabelText('Email'), 'test@example.com');
        await user.type(screen.getByLabelText('Password'), '12345');
        await user.type(screen.getByLabelText('Confirm Password'), '12345');
        await user.click(screen.getByRole('button', { name: 'Register' }));

        expect(screen.getByRole('alert'))
            .toHaveTextContent('Password must be at least 6 characters long.');
        expect(mocks.register).not.toHaveBeenCalled();
    });

    it('rejects passwords that do not match', async () => {
        const { user } = setup();

        await user.type(screen.getByLabelText('Email'), 'test@example.com');
        await user.type(screen.getByLabelText('Password'), 'password123');
        await user.type(screen.getByLabelText('Confirm Password'), 'different123');
        await user.click(screen.getByRole('button', { name: 'Register' }));

        expect(screen.getByRole('alert'))
            .toHaveTextContent('Passwords do not match.');
        expect(mocks.register).not.toHaveBeenCalled();
    });

    it('displays an error when the email is already registered', async () => {
        mocks.register.mockRejectedValue({
            code: 'auth/email-already-in-use'
        });

        const { user } = setup();

        await user.type(screen.getByLabelText('Email'), 'test@example.com');
        await user.type(screen.getByLabelText('Password'), 'password123');
        await user.type(screen.getByLabelText('Confirm Password'), 'password123');
        await user.click(screen.getByRole('button', { name: 'Register' }));

        expect(await screen.findByRole('alert'))
            .toHaveTextContent('An account with this email already exists.');
    });
});
