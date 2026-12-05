
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import ProductCard from './ProductCard';
import { useCart } from '../context/CartContext';

vi.mock('../context/CartContext', () => ({
    useCart: vi.fn()
}));

describe('ProductCard', () => {
    const mockAddToCart = vi.fn();

    const product = {
        id: '1',
        name: 'Ryzen 7 Processor',
        price: '$349.99',
        image: 'https://example.com/processor.jpg',
        description: 'AMD CPU'
    };

    beforeEach(() => {
        vi.clearAllMocks();
        useCart.mockReturnValue({
            addToCart: mockAddToCart
        });
    });

    it('renders product information', () => {
        render(<ProductCard {...product} />);

        expect(screen.getByRole('heading', {
            name: 'Ryzen 7 Processor'
        })).toBeInTheDocument();

        expect(screen.getByText('$349.99')).toBeInTheDocument();
        expect(screen.getByText('AMD CPU')).toBeInTheDocument();
    });

    it('displays the product image', () => {
        render(<ProductCard {...product} />);

        const image = screen.getByRole('img', {
            name: 'Ryzen 7 Processor'
        });

        expect(image).toHaveAttribute(
            'src',
            'https://example.com/processor.jpg'
        );
    });

    it('uses a placeholder when no image is provided', () => {
        render(<ProductCard {...product} image={null} />);

        const image = screen.getByRole('img');

        expect(image).toHaveAttribute('src', '/placeholder.png');
    });

    it('uses a placeholder when an image URL uses an unsupported protocol', () => {
        render(<ProductCard {...product} image="javascript:alert(1)" />);

        const image = screen.getByRole('img');

        expect(image).toHaveAttribute('src', '/placeholder.png');
    });

    it('uses a placeholder when an image fails to load', () => {
        render(<ProductCard {...product} />);

        const image = screen.getByRole('img');

        fireEvent.error(image);

        expect(image).toHaveAttribute('src', '/placeholder.png');
    });

    it('calls addToCart when the button is clicked', () => {
        render(<ProductCard {...product} />);

        fireEvent.click(
            screen.getByRole('button', { name: 'Add to Cart' })
        );

        expect(mockAddToCart).toHaveBeenCalledWith(product);
    });

    it('passes incomplete product information to the cart without crashing', () => {
        render(
            <ProductCard
                id="2"
                name="Basic SSD"
                price="$49.99"
                image={null}
            />
        );

        fireEvent.click(
            screen.getByRole('button', { name: 'Add to Cart' })
        );

        expect(mockAddToCart).toHaveBeenCalledWith({
            id: '2',
            name: 'Basic SSD',
            price: '$49.99',
            image: null,
            description: undefined
        });
    });
});
