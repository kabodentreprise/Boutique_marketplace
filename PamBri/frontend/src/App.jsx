import React from 'react';
import { Routes, Route } from 'react-router-dom';
import Header from './components/Header';
import Footer from './components/Footer';
import HomePage from './pages/HomePage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import CartPage from './pages/CartPage';
import OrderConfirmationPage from './pages/OrderConfirmationPage';
import AdminRoute from './components/AdminRoute';
import ProtectedRoute from './components/ProtectedRoute';
import ProductManager from './pages/admin/ProductManager';
import CategoryManager from './pages/admin/CategoryManager';
import AdminFavoritesPage from './pages/admin/AdminFavoritesPage';
import AdminOrdersPage from './pages/admin/AdminOrdersPage';
import UserManager from './pages/admin/UserManager';
import StockManager from './pages/admin/StockManager';
import AdminDashboard from './pages/admin/AdminDashboard';
import AccountPage from './pages/AccountPage';
import HelpPage from './pages/HelpPage';
import SupportPage from './pages/SupportPage';
import CheckoutPage from './pages/CheckoutPage';
import ProductDetailPage from './pages/ProductDetailPage';
import SiteDescriptionPage from './pages/SiteDescriptionPage';
import ProfilePage from './pages/ProfilePage';
import OrdersPage from './pages/OrdersPage';
import Toast from './components/Toast';

import './App.css';

function App() {
  return (
      <div className="App">
        <Header />
        <main className="main-content">
          <Routes>
            {/* Public Routes */}
            <Route index element={<HomePage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
            <Route path="/cart" element={<CartPage />} />
            <Route path="/order-confirmation/:orderId" element={<OrderConfirmationPage />} />
            <Route path="/help" element={<HelpPage />} />
            <Route path="/support" element={<SupportPage />} />
            <Route path="/product/:id" element={<ProductDetailPage />} />
            <Route path="/site-description" element={<SiteDescriptionPage />} />
            {/* Protected Routes */}
            <Route element={<ProtectedRoute />}>
              <Route path="/checkout" element={<CheckoutPage />} />
              <Route path="/account" element={<AccountPage />} />
              <Route path="/profile" element={<ProfilePage />} />
              <Route path="/orders" element={<OrdersPage />} />
            </Route>

            {/* Admin Routes */}
            <Route element={<AdminRoute />}>
              <Route path="/admin/products" element={<ProductManager />} />
              <Route path="/admin/categories" element={<CategoryManager />} />
              <Route path="/admin/orders" element={<AdminOrdersPage />} />
              <Route path="/admin/users" element={<UserManager />} />
                            <Route path="/admin/dashboard" element={<AdminDashboard />} />
              <Route path="/admin/favorites" element={<AdminFavoritesPage />} />
              <Route path="/admin/stock" element={<StockManager />} />
            </Route>
          </Routes>
        </main>
        <Footer />
        <Toast />
      </div>
  );
}

export default App;
