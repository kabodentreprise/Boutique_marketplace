import React, { useContext } from 'react';
import { Routes, Route } from 'react-router-dom';
import { UserContext } from './Context/UserContext';
import ClientLayout from './Layout/ClientLayout';
import AdminLayout from './Layout/AdminLayout';
import LivreurLayout from './Layout/LivreurLayout';
import SuperAdminLayout from './Layout/SuperAdminLayout';
import HomePage from './pages/HomePage';
import LoginPage from './pages/LoginPage';
import ForgotPasswordPage from './pages/ForgotPasswordPage';
import AboutPage from './pages/AboutPage';
import PolitiqueConfidentialitePage from './pages/PolitiqueConfidentialitePage';
import SuperAdminSettingsPage from './pages/SuperAdminSettingsPage';
import RegisterPage from './pages/RegisterPage';
import CartPage from './pages/CartPage';
import AdminProductPage from './pages/AdminProductPage';
import AdminCategoryPage from './pages/AdminCategoryPage';
import SuperAdminUserManager from './pages/SuperAdminUserManager';
import AdminStockPage from './pages/AdminStockPage';
import SuivreOrderPage from './pages/SuivreOrderPage';
import AdminDashboard from './pages/AdminDashboard';
import HelpPage from './pages/HelpPage';
import SupportPage from './pages/SupportPage';
import CheckoutPage from './pages/CheckoutPage';
import OrderConfirmationPage from './pages/OrderConfirmationPage';
import ProductDetailPage from './pages/ProductDetailPage';
import SiteDescriptionPage from './pages/SiteDescriptionPage';
import ProfilePage from './pages/ProfilePage';
import MyOrdershistoryPage from './pages/MyOrdershistoryPage';
import MyFavoritesPage from './pages/MyFavoritesPage';
import LivreurDashboard from './pages/LivreurDashboard';
import DonPage from './pages/DonPage';
import SuperAdminDonsPage from './pages/SuperAdminDonsPage';
import SuperAdminDashboard from './pages/SuperAdminDashboard';
import AdminOrderPage from './pages/AdminOrderPage';
import AdminPrixLivraisonPage from './pages/AdminPrixLivraisonPage';
import ProtectedRoute from './Auth/ProtectedRoute';
import ProtectedAdminRoute from './Auth/ProtectedAdminRoute';
import ProtectedLivreurRoute from './Auth/ProtectedLivreurRoute';
import ProtectedSuperAdminRoute from './Auth/ProtectedSuperAdminRoute';
import { Box } from '@mui/material';
import SuperAdminReviewsPage from './pages/SuperAdminReviewsPage';
import AdminReviewsPage from './pages/AdminReviewsPage';
import LivreurHistorique from './pages/LivreurHistorique';
import MyDonationsHistoryPage from './pages/MyDonationsHistoryPage';

function App() {
  const { user } = useContext(UserContext);

  return (
    <Box
      className="app-mobile-shell"
      sx={{
      display: 'flex',
      flexDirection: 'column',
      minHeight: '100vh',
      backgroundColor: '#FFFFFF'
    }}
    >
      <Routes>
        {/* Layout utilisateur */}
        <Route element={<ClientLayout />}>
          <Route path="/" element={<HomePage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/product/:id" element={<ProductDetailPage />} />
          <Route path="/cart" element={<CartPage />} />
          <Route path="/forgot-password" element={<ForgotPasswordPage />} />
          <Route path="/about" element={<AboutPage />} />
          <Route path="/politique-confidentialite" element={<PolitiqueConfidentialitePage />} />
          <Route path="/help" element={<HelpPage />} />
          <Route path="/support" element={<SupportPage />} />
          <Route path="/site-description" element={<SiteDescriptionPage />} />

          {/* Routes protégées utilisateur */}
          <Route element={<ProtectedRoute />}>
            <Route path="/checkout" element={<CheckoutPage />} />
            <Route path="/commande-confirmee" element={<OrderConfirmationPage />} />
            <Route path="/profile" element={<ProfilePage />} />
            <Route path="/suivre-commande" element={<SuivreOrderPage />} />
            <Route path="/orders" element={<MyOrdershistoryPage />} />
            <Route path="/favorites" element={<MyFavoritesPage />} />
            <Route path="/don" element={<DonPage />} />
            <Route path="/my-donations" element={<MyDonationsHistoryPage />} />
          </Route>
        </Route>

        {/* Layout admin avec route de protection */}
        <Route
          path="/dashboard/Admin/"
          element={
            <ProtectedAdminRoute>
              <AdminLayout />
            </ProtectedAdminRoute>
          }
        >
          <Route index element={<AdminDashboard />} />
          <Route path="products" element={<AdminProductPage />} />
          <Route path="categories" element={<AdminCategoryPage />} />
          <Route path="orders" element={<AdminOrderPage />} />
          <Route path="stock" element={<AdminStockPage />} />
          <Route path="livraison-prix" element={<AdminPrixLivraisonPage />} />
          <Route path="reviews" element={<AdminReviewsPage />} />
          <Route path="users" element={<SuperAdminUserManager />} />
          <Route path="don" element={<SuperAdminDonsPage />} />
          <Route path="settings" element={<SuperAdminSettingsPage />} />
          <Route path="avis" element={<SuperAdminReviewsPage />} />
        </Route>

        {/* Layout livreur avec route de protection */}
        <Route
          path="/dashboard/livreur/"
          element={
            <ProtectedLivreurRoute>
              <LivreurLayout />
            </ProtectedLivreurRoute>
          }
        >
          <Route index element={<LivreurDashboard />} />
          <Route path="assigne-orders" element={<LivreurDashboard />} />
          <Route path="order-history" element={<LivreurHistorique />} />
        </Route>


        {/* Route de gestion des utilisateurs pour le super admin */}
        <Route
          path="/dashboard/super-admin/"
          element={
            <ProtectedSuperAdminRoute>
              <SuperAdminLayout />
            </ProtectedSuperAdminRoute>
          }
        >
          <Route index element={<SuperAdminDashboard />} />
          <Route path="users" element={<SuperAdminUserManager />} />
          <Route path="don" element={<SuperAdminDonsPage />} />
          <Route path="settings" element={<SuperAdminSettingsPage />} />
          <Route path="avis" element={<SuperAdminReviewsPage />} />
        </Route>
      </Routes>
    </Box>
  );
}

export default App;
