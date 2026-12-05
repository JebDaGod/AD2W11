
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';

function Navigation() {
    const { currentUser, logout } = useAuth();
    const { clearCart } = useCart();
    const navigate = useNavigate();

    async function handleLogout() {
        try {
            clearCart();
            await logout();
            navigate('/login');
        } catch (error) {
            console.error('Failed to log out:', error);
        }
    }

    return (
        <nav>
            <Link to="/">Home</Link>
            <Link to="/products">Products</Link>
            <Link to="/cart">Cart</Link>
            <Link to="/about">About</Link>

            {currentUser ? (
                <>
                    <span>Welcome, {currentUser.email}</span>
                    <button type="button" onClick={handleLogout}>
                        Log Out
                    </button>
                </>
            ) : (
                <Link to="/login">Login</Link>
            )}
        </nav>
    );
}

export default Navigation;
