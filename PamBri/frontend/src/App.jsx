import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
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
import ShippingManager from './pages/admin/ShippingManager';
import AdminDashboard from './pages/admin/AdminDashboard';
import AccountPage from './pages/AccountPage';
import HelpPage from './pages/HelpPage';
import SupportPage from './pages/SupportPage';
import CheckoutPage from './pages/CheckoutPage';
import ProductDetailPage from './pages/ProductDetailPage';
import SiteDescriptionPage from './pages/SiteDescriptionPage';
import ProfilePage from './pages/ProfilePage';
import OrdersPage from './pages/OrdersPage';
import MyOrdersPage from './pages/MyOrdersPage';
import FavoritesPage from './pages/FavoritesPage';
import LivreurRoute from './components/LivreurRoute';
import LivreurOrdersPage from './pages/livreur/LivreurOrdersPage';
import Toast from './components/Toast';
import DashboardPage from './pages/DashboardPage';
import LivreurDashboardPage from './pages/LivreurDashboardPage';
import { useContext } from 'react';
import { AuthContext } from './context/AuthContext';


import './App.css';

function App() {
  const { user } = useContext(AuthContext);

  return (
      <div className="App">
        <Header />
        <main className="main-content">
          <Routes>
            {/* Public Routes */}
            <Route index element={<HomePage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
            <Route path="/product/:id" element={<ProductDetailPage />} />

            <Route path="/cart" element={<CartPage />} />
            <Route path="/order-confirmation/:orderId" element={<OrderConfirmationPage />} />
            <Route path="/help" element={<HelpPage />} />
            <Route path="/support" element={<SupportPage />} />

            <Route path="/site-description" element={<SiteDescriptionPage />} />
            {/* Protected Routes */}
            <Route element={<ProtectedRoute />}>
              <Route path="/checkout" element={<CheckoutPage />} />
              <Route path="/account" element={<AccountPage />} />
              <Route path="/profile" element={<ProfilePage />} />
              <Route path="/my-orders" element={<MyOrdersPage />} />
              <Route path="/favorites" element={<FavoritesPage />} />
              <Route path="/orders" element={<OrdersPage />} />
            </Route>

            {/* --- NOUVELLE STRUCTURE D'ADMINISTRATION --- */}
            <Route 
              path="/dashboard"
              element={
                <AdminRoute>
                  <DashboardPage />
                </AdminRoute>
              }
            >
              {/* Redirection par défaut vers la gestion des produits */}
              <Route index element={<AdminDashboard />} /> 
              <Route path="products" element={<ProductManager />} />
              <Route path="categories" element={<CategoryManager />} />
              <Route path="orders" element={<AdminOrdersPage />} />
              <Route path="users" element={<UserManager />} />
              <Route path="stock" element={<StockManager />} />
              <Route path="shipping" element={<ShippingManager />} />
              {/* Ajoutez d'autres sous-routes ici si nécessaire */}
            </Route>

            {/* --- LIVREUR ROUTES --- */}
            <Route 
              path="/livreur/orders"
              element={
                <LivreurRoute>
                  <LivreurOrdersPage />
                </LivreurRoute>
              }
            />

            <Route 
              path="/livreur/dashboard"
              element={
                <LivreurRoute>
                  <LivreurDashboardPage />
                </LivreurRoute>
              }
            />

          </Routes>
        </main>
        <Footer />
        <Toast />
      </div>
  );
}

export default App;
