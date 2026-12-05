
import { BrowserRouter, Routes, Route } from 'react-router-dom';

import Header from './components/Header';
import Footer from './components/Footer';
import ProtectedRoute from './components/ProtectedRoute';
import GuestRoute from './components/GuestRoute';

import HomePage from './pages/HomePage';
import ProductsPage from './pages/ProductsPage';
import CartPage from './pages/CartPage';
import AboutPage from './pages/AboutPage';
import NotFoundPage from './pages/NotFoundPage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';

import './App.css';
import { CartProvider } from './context/CartContext';

function App() {
    return (
        <CartProvider>
            <BrowserRouter>
                <div className="app-container">

                    <Header storeName="Component Corner" />

                    <Routes>
                        <Route path="/" element={<HomePage />} />

                        <Route path="/products" element={<ProductsPage />} />

                        <Route
                            path="/cart"
                            element={
                                <ProtectedRoute>
                                    <CartPage />
                                </ProtectedRoute>
                            }
                        />

                        <Route path="/about" element={<AboutPage />} />

                        <Route
                            path="/login"
                            element={
                                <GuestRoute>
                                    <LoginPage />
                                </GuestRoute>
                            }
                        />

                        <Route
                            path="/register"
                            element={
                                <GuestRoute>
                                    <RegisterPage />
                                </GuestRoute>
                            }
                        />

                        <Route path="/register" element={<RegisterPage />} />

                        <Route path="*" element={<NotFoundPage />} />
                    </Routes>

                    <Footer
                        storeName="Component Corner"
                        address="123 Computer Lane, Tech City, SC 29000"
                        phone="(555) 123-4567"
                        email="support@pccomponentstore.com"
                    />

                </div>
            </BrowserRouter>
        </CartProvider>
    );
}

export default App;
