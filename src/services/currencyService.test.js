
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';

describe('currencyService', () => {
    beforeEach(() => {
        vi.resetModules();
        vi.stubGlobal('fetch', vi.fn());
    });

    afterEach(() => {
        vi.unstubAllGlobals();
        vi.restoreAllMocks();
    });

    it('retrieves the GBP to USD exchange rate', async () => {
        fetch.mockResolvedValue({
            ok: true,
            json: async () => ({ rate: 1.25 })
        });

        const { getGBPtoUSDRate } = await import('./currencyService');

        const rate = await getGBPtoUSDRate();

        expect(rate).toBe(1.25);
        expect(fetch).toHaveBeenCalledTimes(1);
    });

    it('throws an error when the exchange rate request fails', async () => {
        fetch.mockResolvedValue({
            ok: false
        });

        const { getGBPtoUSDRate } = await import('./currencyService');

        await expect(getGBPtoUSDRate()).rejects.toThrow(
            'Unable to retrieve the current exchange rate.'
        );
    });

    it('throws an error when the exchange rate data is invalid', async () => {
        fetch.mockResolvedValue({
            ok: true,
            json: async () => ({ rate: 'invalid' })
        });

        const { getGBPtoUSDRate } = await import('./currencyService');

        await expect(getGBPtoUSDRate()).rejects.toThrow(
            'Invalid exchange rate received.'
        );
    });

    it('handles network errors', async () => {
        fetch.mockRejectedValue(new Error('Network error'));

        const { getGBPtoUSDRate } = await import('./currencyService');

        await expect(getGBPtoUSDRate()).rejects.toThrow('Network error');
    });

    it('uses the cached exchange rate within 24 hours', async () => {
        const clock = vi.spyOn(Date, 'now').mockReturnValue(1000);

        fetch.mockResolvedValue({
            ok: true,
            json: async () => ({ rate: 1.25 })
        });

        const { getGBPtoUSDRate } = await import('./currencyService');

        await getGBPtoUSDRate();

        clock.mockReturnValue(2000);

        const cachedRate = await getGBPtoUSDRate();

        expect(cachedRate).toBe(1.25);
        expect(fetch).toHaveBeenCalledTimes(1);
    });

    it('retrieves a new rate after the cache expires', async () => {
        const clock = vi.spyOn(Date, 'now').mockReturnValue(1000);

        fetch
            .mockResolvedValueOnce({
                ok: true,
                json: async () => ({ rate: 1.25 })
            })
            .mockResolvedValueOnce({
                ok: true,
                json: async () => ({ rate: 1.30 })
            });

        const { getGBPtoUSDRate } = await import('./currencyService');

        await getGBPtoUSDRate();

        clock.mockReturnValue(1000 + 24 * 60 * 60 * 1000 + 1);

        const newRate = await getGBPtoUSDRate();

        expect(newRate).toBe(1.30);
        expect(fetch).toHaveBeenCalledTimes(2);
    });

    it('converts GBP to USD correctly', async () => {
        const { convertGBPtoUSD } = await import('./currencyService');

        expect(convertGBPtoUSD(100, 1.25)).toBe(125);
    });

    it('formats GBP prices as USD when an exchange rate is available', async () => {
        const { formatProductPrice } = await import('./currencyService');

        expect(
            formatProductPrice(
                { price: 100, currency: 'GBP' },
                1.25
            )
        ).toBe('$125.00');
    });

    it('keeps the original currency when no exchange rate is available', async () => {
        const { formatProductPrice } = await import('./currencyService');

        expect(
            formatProductPrice(
                { price: 100, currency: 'GBP' },
                null
            )
        ).toBe('£100.00');
    });

    it('preserves non-GBP currencies', async () => {
        const { formatProductPrice } = await import('./currencyService');

        expect(
            formatProductPrice(
                { price: 100, currency: 'EUR' },
                1.25
            )
        ).toBe('€100.00');
    });

    it('returns a message when product pricing is unavailable', async () => {
        const { formatProductPrice } = await import('./currencyService');

        expect(formatProductPrice(null, 1.25)).toBe('Price unavailable');
        expect(
            formatProductPrice({ price: 'invalid' }, 1.25)
        ).toBe('Price unavailable');
    });
});
