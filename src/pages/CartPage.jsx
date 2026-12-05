
import { useState } from 'react';
import { useCart } from '../context/CartContext';
import './CartPage.css';

function getSafeImageUrl(url) {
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

function CartItem({ item, removeFromCart }) { // Teehee, this should actually add the placeholder image to the cart,
    const [imageError, setImageError] = useState(false); //  thanks to Frostvire (tester) for finding this 

    return (
        <div className="cart-item">
            <img
                src={imageError ? "/placeholder.png" : getSafeImageUrl(item.image)}
                alt={item.name}
                className="cart-image"
                onError={() => setImageError(true)}
            />

            <div className="cart-item-info">
                <h3>{item.name}</h3>
                <p>{item.price}</p>
                <p>Quantity: {item.quantity}</p>

                <button onClick={() => removeFromCart(item.id)}>
                    Remove
                </button>
            </div>
        </div>
    );
}

function CartPage() {
    const { cartItems, removeFromCart } = useCart();

    return (
        <main>
            <h2>Shopping Cart</h2>

            {cartItems.length === 0 ? (
                <p>Your cart is currently empty.</p>
            ) : (
                <div className="cart-list">
                    {cartItems.map(item => (
                        <CartItem
                            key={item.id}
                            item={item}
                            removeFromCart={removeFromCart}
                        />
                    ))}
                </div>
            )}
        </main>
    );
}

export default CartPage;
