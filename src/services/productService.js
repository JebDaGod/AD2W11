
const API_URL = '/api/vantaspec/products/search';

function getProductImageUrl(imageUrl) {
    if (!imageUrl) {
        return imageUrl;
    }

    try {
        const url = new URL(imageUrl);

        if (
            url.hostname === 'images.novatech.co.uk' &&
            /^[a-z0-9-]+\.jpg$/i.test(url.pathname.slice(1))
        ) {
            const filename = url.pathname.slice(1);

            return `/api/image?file=${encodeURIComponent(filename)}`;
        }

        return imageUrl;
    } catch {
        return imageUrl;
    }
}

export async function fetchProducts() {
    const searches = [
        'CPU',
        'GPU',
        'RAM',
        'motherboard',
        'SSD'
    ];

    const requests = searches.map(async (search) => {
        const response = await fetch(
            `${API_URL}?q=${encodeURIComponent(search)}&limit=10`
        );

        if (!response.ok) {
            throw new Error(`Failed to fetch ${search} products.`);
        }

        const data = await response.json();

        if (!Array.isArray(data.products)) {
            throw new Error(`Invalid product data returned for ${search}.`);
        }

        return data.products;
    });

    const results = await Promise.allSettled(requests);

    const successfulResults = results
        .filter(result => result.status === 'fulfilled')
        .map(result => result.value);

    if (successfulResults.length === 0) {
        throw new Error(
            'Unable to load products. All category requests failed. Please try again later.'
        );
    }

    const uniqueProducts = new Map();

    successfulResults.flat().forEach(product => {
        uniqueProducts.set(product.id, product);
        console.log(product.name, product.imageUrl); // Temporary for pulling image url
    });

        return Array.from(uniqueProducts.values()).map(product => ({
        ...product,
        imageUrl: getProductImageUrl(product.imageUrl)
    }));
}