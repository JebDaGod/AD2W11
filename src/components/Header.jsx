import "./Header.css";
import Navigation from './Navigation';
import { useCart } from '../context/CartContext';
import { Link } from 'react-router-dom';

function Header({ storeName }) {
    const { cartCount } = useCart();
    return (
        <header className="site-header">
            <h1>{storeName}</h1>
            <Link to="/cart" className="header-cart">
                <span>Cart: </span>
                <span className="cart-count">{cartCount}</span>
            </Link>

            <Navigation />
        </header>
    );
}

export default Header;
