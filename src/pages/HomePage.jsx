
import { useState, useEffect } from 'react';
import Hero from '../components/Hero';
import ProductCard from '../components/ProductCard';
import { fetchProducts } from '../services/productService';
import {
    getGBPtoUSDRate,
    formatProductPrice
} from '../services/currencyService';

function HomePage() {
    const [products, setProducts] = useState([]);
    const [exchangeRate, setExchangeRate] = useState(null);
    const [currencyError, setCurrencyError] = useState(false);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        async function loadProducts() {
            const results = await Promise.allSettled([
                fetchProducts(),
                getGBPtoUSDRate()
            ]);
// This should solve the hard coded currency conversion issue
            if (results[0].status === 'fulfilled') {
                setProducts(results[0].value.slice(0, 3));
            } else {
                setError(results[0].reason.message);
            }

            if (results[1].status === 'fulfilled') {
                setExchangeRate(results[1].value);
            } else {
                setCurrencyError(true);
            }

            setLoading(false);
        }

        loadProducts();
    }, []);

    return (
        <main>
            <Hero
                title="Build Your Dream PC"
                subtitle="Find the right components to create YOUR dream PC."
                ctaText="Shop Components"
            />

            <h2>Featured Components</h2>

            {loading && <p>Loading featured components...</p>}

            {error && (
                <p role="alert">Error loading products: {error}</p>
            )}

            {!loading && !error && currencyError && (
                <p>Exchange rate unavailable. Prices are shown in GBP.</p>
            )}

            {!loading && !error && products.length === 0 && (
                <p>No featured products are currently available.</p>
            )}

            {!loading && !error && products.length > 0 && (
                <div className="product-list">
                    {products.map(product => {
                        const price = product.prices?.[0];

                        return (
                            <ProductCard
                                key={product.id}
                                id={product.id}
                                name={product.displayName || product.name}
                                price={formatProductPrice(price, exchangeRate)}
                                image={
                                    product.imageUrl ||
                                    'https://placehold.co/600x400'
                                }
                                description={`${product.brand || ''} ${product.category?.name || 'PC Component'}`}
                            />
                        );
                    })}
                </div>
            )}
        </main>
    );
}

export default HomePage;
