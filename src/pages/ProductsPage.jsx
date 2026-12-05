
import { useState, useEffect } from 'react';
import ProductCard from '../components/ProductCard';
import { fetchProducts } from '../services/productService';
import {
    getGBPtoUSDRate,
    formatProductPrice
} from '../services/currencyService';

function ProductsPage() {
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

            if (results[0].status === 'fulfilled') {
                setProducts(results[0].value);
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

    if (loading) {
        return (
            <main>
                <h2>PC Components</h2>
                <p>Loading components...</p>
            </main>
        );
    }

    if (error) {
        return (
            <main>
                <h2>PC Components</h2>
                <p role="alert">{error}</p>
                <p>Please try again later.</p>
            </main>
        );
    }

    return (
        <main>
            <h2>PC Components</h2>
            <p>Browse our selection of computer hardware.</p>

            {currencyError && (
                <p>
                    Exchange rate unavailable. Prices are shown in their
                    original currency.
                </p>
            )}

            {products.length === 0 ? (
                <p>No products are currently available.</p>
            ) : (
                <div className="product-list">
                    {products.map(product => {
                        const price = product.prices?.[0];

                        return (
                            <ProductCard
                                key={product.id}
                                id={product.id}
                                name={product.displayName || product.name}
                                price={formatProductPrice(price, exchangeRate)}
                                image={product.imageUrl}
                                description={`${product.brand || ''} ${product.category?.name || 'PC Component'}`}
                            />
                        );
                    })}
                </div>
            )}
        </main>
    );
}

export default ProductsPage;
