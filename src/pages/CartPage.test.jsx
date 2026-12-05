
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import CartPage from './CartPage';
import { useCart } from '../context/CartContext';

vi.mock('../context/CartContext', () => ({
    useCart: vi.fn()
}));

describe('CartPage', () => {
    const mockRemoveFromCart = vi.fn();

    const cartItems = [
        {
            id: '1',
            name: 'Ryzen 7 Processor',
            price: '$349.99',
            image: 'https://example.com/cpu.jpg',
            quantity: 2
        }
    ];

    beforeEach(() => {
        vi.clearAllMocks();

        useCart.mockReturnValue({
            cartItems,
            removeFromCart: mockRemoveFromCart
        });
    });

    it('displays an empty cart message when no items exist', () => {
        useCart.mockReturnValue({
            cartItems: [],
            removeFromCart: mockRemoveFromCart
        });

        render(<CartPage />);

        expect(screen.getByText('Your cart is currently empty.'))
            .toBeInTheDocument();
    });

    it('displays cart product information', () => {
        render(<CartPage />);

        expect(screen.getByText('Ryzen 7 Processor'))
            .toBeInTheDocument();
        expect(screen.getByText('$349.99')).toBeInTheDocument();
        expect(screen.getByText('Quantity: 2')).toBeInTheDocument();
    });

    it('displays the product image', () => {
        render(<CartPage />);

        expect(screen.getByRole('img')).toHaveAttribute(
            'src',
            'https://example.com/cpu.jpg'
        );
    });

    it('uses a placeholder when the product has no image', () => {
        useCart.mockReturnValue({
            cartItems: [{ ...cartItems[0], image: null }],
            removeFromCart: mockRemoveFromCart
        });

        render(<CartPage />);

        expect(screen.getByRole('img')).toHaveAttribute(
            'src',
            '/placeholder.png'
        );
    });

    it('uses a placeholder when an image fails to load', () => {
        render(<CartPage />);

        const image = screen.getByRole('img');

        fireEvent.error(image);

        expect(image).toHaveAttribute('src', '/placeholder.png');
    });

    it('removes a product when the Remove button is clicked', () => {
        render(<CartPage />);

        fireEvent.click(screen.getByRole('button', { name: 'Remove' }));

        expect(mockRemoveFromCart).toHaveBeenCalledWith('1');
    });
});
