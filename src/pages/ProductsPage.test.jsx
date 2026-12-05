
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import ProductsPage from './ProductsPage';
import { fetchProducts } from '../services/productService';
import {
    getGBPtoUSDRate,
    formatProductPrice
} from '../services/currencyService';

vi.mock('../components/ProductCard', () => ({ 
    default: ({ name, price, description }) => (
        <div data-testid="product-card">
            <h3>{name}</h3>
            <p>{price}</p>
            <p>{description}</p>
        </div>
    )
}));

vi.mock('../services/productService', () => ({
    fetchProducts: vi.fn()
}));

vi.mock('../services/currencyService', () => ({
    getGBPtoUSDRate: vi.fn(),
    formatProductPrice: vi.fn()
}));

describe('ProductsPage', () => {
    const products = [
        {
            id: '1',
            name: 'Ryzen 7 Processor',
            displayName: 'AMD Ryzen 7',
            prices: [{ price: 100, currency: 'GBP' }],
            imageUrl: 'https://example.com/cpu.jpg',
            brand: 'AMD',
            category: { name: 'CPU' }
        },
        {
            id: '2',
            name: 'RTX Graphics Card',
            prices: [{ price: 200, currency: 'GBP' }],
            imageUrl: 'https://example.com/gpu.jpg',
            brand: 'NVIDIA',
            category: { name: 'GPU' }
        }
    ];

    beforeEach(() => {
        vi.clearAllMocks();

        fetchProducts.mockResolvedValue(products);
        getGBPtoUSDRate.mockResolvedValue(1.25);

        formatProductPrice.mockImplementation((price, rate) => {
            if (!price) return 'Price unavailable';
            return `$${(price.price * rate).toFixed(2)}`;
        });
    });

    it('displays a loading message while products are being fetched', () => {
        fetchProducts.mockReturnValue(new Promise(() => {}));

        render(<ProductsPage />);

        expect(screen.getByText('Loading components...')).toBeInTheDocument();
    });

    it('displays products after successful loading', async () => {
        render(<ProductsPage />);

        expect(await screen.findByText('AMD Ryzen 7')).toBeInTheDocument();
        expect(screen.getByText('RTX Graphics Card')).toBeInTheDocument();
    });

    it('uses the product name when displayName is unavailable', async () => {
        fetchProducts.mockResolvedValue([
            {
                ...products[0],
                displayName: null
            }
        ]);

        render(<ProductsPage />);

        expect(await screen.findByText('Ryzen 7 Processor')).toBeInTheDocument();
    });

    it('displays formatted product prices', async () => {
        render(<ProductsPage />);

        expect(await screen.findByText('$125.00')).toBeInTheDocument();
        expect(screen.getByText('$250.00')).toBeInTheDocument();

        expect(formatProductPrice).toHaveBeenCalledWith(
            products[0].prices[0],
            1.25
        );
    });

    it('displays an error when product loading fails', async () => {
        fetchProducts.mockRejectedValue(new Error('Product API unavailable'));

        render(<ProductsPage />);

        expect(await screen.findByRole('alert')).toHaveTextContent(
            'Product API unavailable'
        );
        expect(screen.getByText('Please try again later.')).toBeInTheDocument();
    });

    it('displays a message when no products are available', async () => {
        fetchProducts.mockResolvedValue([]);

        render(<ProductsPage />);

        expect(
            await screen.findByText('No products are currently available.')
        ).toBeInTheDocument();
    });

    it('displays products in their original currency when exchange-rate retrieval fails', async () => {
        getGBPtoUSDRate.mockRejectedValue(new Error('Exchange rate unavailable'));

        render(<ProductsPage />);

        expect(await screen.findByText('AMD Ryzen 7')).toBeInTheDocument();

        expect(
            screen.getByText(/Exchange rate unavailable\. Prices are shown in their original currency\./)
        ).toBeInTheDocument();

        expect(formatProductPrice).toHaveBeenCalledWith(
            products[0].prices[0],
            null
        );
    });

    it('still displays products when the currency request fails', async () => {
        getGBPtoUSDRate.mockRejectedValue(new Error('Network error'));

        render(<ProductsPage />);

        expect(await screen.findByText('AMD Ryzen 7')).toBeInTheDocument();
        expect(screen.getByText('RTX Graphics Card')).toBeInTheDocument();
    });

    it('displays products with missing price information', async () => {
        fetchProducts.mockResolvedValue([
            {
                ...products[0],
                prices: []
            }
        ]);

        render(<ProductsPage />);

        expect(await screen.findByText('AMD Ryzen 7')).toBeInTheDocument();
        expect(screen.getByText('Price unavailable')).toBeInTheDocument();
    });
});
