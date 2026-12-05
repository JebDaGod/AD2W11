
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { fetchProducts } from './productService';

function mockResponse(products) {
    return {
        ok: true,
        json: async () => ({ products })
    };
}

describe('fetchProducts', () => {
    beforeEach(() => {
        vi.stubGlobal('fetch', vi.fn());
    });

    afterEach(() => {
        vi.unstubAllGlobals();
    });

    it('fetches products from all five categories', async () => {
        fetch.mockResolvedValue(mockResponse([]));

        await fetchProducts();

        expect(fetch).toHaveBeenCalledTimes(5);
    });

    it('returns products from successful requests', async () => {
        fetch
            .mockResolvedValueOnce(mockResponse([
                { id: '1', name: 'CPU', imageUrl: 'https://example.com/cpu.jpg' }
            ]))
            .mockResolvedValue(mockResponse([]));

        const products = await fetchProducts();

        expect(products).toHaveLength(1);
        expect(products[0].name).toBe('CPU');
    });

    it('removes duplicate products using their IDs', async () => {
        const product = {
            id: '1',
            name: 'Ryzen CPU',
            imageUrl: 'https://example.com/cpu.jpg'
        };

        fetch
            .mockResolvedValueOnce(mockResponse([product]))
            .mockResolvedValueOnce(mockResponse([product]))
            .mockResolvedValue(mockResponse([]));

        const products = await fetchProducts();

        expect(products).toHaveLength(1);
        expect(products[0].id).toBe('1');
    });

    it('continues loading when one category request fails', async () => {
        fetch
            .mockRejectedValueOnce(new Error('Network error'))
            .mockResolvedValue(mockResponse([
                { id: '2', name: 'Graphics Card' }
            ]));

        const products = await fetchProducts();

        expect(products).toHaveLength(1);
        expect(products[0].name).toBe('Graphics Card');
    });

    it('throws an error when all category requests fail', async () => {
        fetch.mockRejectedValue(new Error('Network error'));

        await expect(fetchProducts()).rejects.toThrow(
            'Unable to load products. All category requests failed.'
        );
    });

    it('rejects invalid product data for an individual category', async () => {
        fetch
            .mockResolvedValueOnce({
                ok: true,
                json: async () => ({ products: 'invalid data' })
            })
            .mockResolvedValue(mockResponse([
                { id: '3', name: 'Memory' }
            ]));

        const products = await fetchProducts();

        expect(products).toHaveLength(1);
        expect(products[0].name).toBe('Memory');
    });

    it('sets missing image URLs to null', async () => {
        fetch.mockResolvedValue(mockResponse([
            { id: '4', name: 'SSD' }
        ]));

        const products = await fetchProducts();

        expect(products[0].imageUrl).toBeNull();
    });

    it('excludes images hosted on Novatech', async () => {
        fetch.mockResolvedValue(mockResponse([
            {
                id: '5',
                name: 'Motherboard',
                imageUrl: 'https://images.novatech.co.uk/product.jpg'
            }
        ]));

        const products = await fetchProducts();

        expect(products[0].imageUrl).toBeNull();
    });

    it('keeps valid image URLs', async () => {
        fetch.mockResolvedValue(mockResponse([
            {
                id: '6',
                name: 'Processor',
                imageUrl: 'https://example.com/processor.jpg'
            }
        ]));

        const products = await fetchProducts();

        expect(products[0].imageUrl).toBe(
            'https://example.com/processor.jpg'
        );
    });
});
