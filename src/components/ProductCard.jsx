
import "./ProductCard.css";
import { useState, useEffect } from "react";
import { useCart } from '../context/CartContext';

function ProductCard({ id, name, price, image, description }) {
    const { addToCart } = useCart();
    const [imageError, setImageError] = useState(false);

    useEffect(() => {
        setImageError(false);
    }, [image]);

    function handleAddToCart() {
        console.log("Adding product:", id, name);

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
                src={
                    imageError || !image
                        ? "/placeholder.png"
                        : image
                }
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
