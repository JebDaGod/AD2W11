
import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

function GuestRoute({ children }) {
    const { currentUser, loading } = useAuth();

    if (loading) {
        return <p>Checking authentication...</p>;
    }

    if (currentUser) {
        return <Navigate to="/" replace />;
    }

    return children;
}

export default GuestRoute;
