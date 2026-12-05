
import "./ProductCard.css";
import { useState, useEffect } from "react";
import { useCart } from '../context/CartContext';

function getSafeImageUrl(url) { // Should prevent malicious pngs
    if (!url) return "/placeholder.png";

    try {
        const parsedUrl = new URL(url, window.location.origin);

        if (parsedUrl.protocol === "https:" || parsedUrl.protocol === "http:") {
            return parsedUrl.href;
        }

        return "/placeholder.png";
    } catch {
        return "/placeholder.png";
    }
}

function ProductCard({ id, name, price, image, description }) {
    const { addToCart } = useCart();
    const [imageError, setImageError] = useState(false);

    useEffect(() => {
        setImageError(false);
    }, [image]);

    function handleAddToCart() {
        addToCart({
            id,
            name,
            price,
            image,
            description
        });
    }

    return (
        <div className="product-card">
            <img
                src={imageError ? "/placeholder.png" : getSafeImageUrl(image)}
                alt={name}
                className="product-image"
                onError={() => setImageError(true)}
            />

            <div className="product-info">
                <h2>{name}</h2>
                <p>{price}</p>
                <p>{description}</p>

                <button type="button" onClick={handleAddToCart}>
                    Add to Cart
                </button>
            </div>
        </div>
    );
}

export default ProductCard;
