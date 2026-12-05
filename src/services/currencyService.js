
const API_URL = 'https://api.frankfurter.dev/v2/rate/gbp/usd';

let cachedRate = null;
let lastFetched = 0;

const CACHE_DURATION = 24 * 60 * 60 * 1000;

export async function getGBPtoUSDRate() {
    const now = Date.now();

    if (cachedRate && now - lastFetched < CACHE_DURATION) {
        return cachedRate;
    }

    const response = await fetch(API_URL);

    if (!response.ok) {
        throw new Error('Unable to retrieve the current exchange rate.');
    }

    const data = await response.json();

    if (typeof data.rate !== 'number' || !Number.isFinite(data.rate)) {
        throw new Error('Invalid exchange rate received.');
    }

    cachedRate = data.rate;
    lastFetched = now;

    return cachedRate;
}

export function convertGBPtoUSD(amount, rate) {
    return amount * rate;
}

export function formatProductPrice(price, exchangeRate) {
    if (!price || !Number.isFinite(Number(price.price))) {
        return 'Price unavailable';
    }

    const amount = Number(price.price);
    const originalCurrency = (price.currency || 'GBP').toUpperCase();

    if (originalCurrency === 'GBP' && exchangeRate !== null) {
        return new Intl.NumberFormat('en-US', {
            style: 'currency',
            currency: 'USD'
        }).format(convertGBPtoUSD(amount, exchangeRate));
    }

    return new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: originalCurrency
    }).format(amount);
}
