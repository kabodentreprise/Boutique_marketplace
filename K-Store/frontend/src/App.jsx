import React, { useContext } from 'react';
import { Routes, Route } from 'react-router-dom';
import { UserContext } from './Context/UserContext';
import ClientLayout from './Layout/ClientLayout';
import AdminLayout from './Layout/AdminLayout';
import LivreurLayout from './Layout/LivreurLayout';
import EntrepriseLayout from './Layout/EntrepriseLayout';
import HomePage from './pages/HomePage';
import LoginPage from './pages/LoginPage';
import ForgotPasswordPage from './pages/ForgotPasswordPage';
import AboutPage from './pages/AboutPage';
import PolitiqueConfidentialitePage from './pages/PolitiqueConfidentialitePage';
import AdminSettingsPage from './pages/AdminSettingsPage';
import RegisterPage from './pages/RegisterPage';
import CartPage from './pages/CartPage';
import EntrepriseDashboard from './pages/EntrepriseDashboard';
import EntrepriseProductPage from './pages/EntepriseProductPage';
import EntrepriseStockPage from './pages/EntrepiseStockPage';
import EntrepriseOrderPage from './pages/EntrepriseOrderPage';
import AdminCategoryPage from './pages/AdminCategoryPage';
import AdminUserManager from './pages/AdminUserManager';
import AdminDashboard from './pages/AdminDashboard';
import HelpPage from './pages/HelpPage';
import SupportPage from './pages/SupportPage';
import CheckoutPage from './pages/CheckoutPage';
import SuivreOrderPage from './pages/SuivreOrderPage';
import OrderConfirmationPage from './pages/OrderConfirmationPage';
import ProductDetailPage from './pages/ProductDetailPage';
import SiteDescriptionPage from './pages/SiteDescriptionPage';
import ProfilePage from './pages/ProfilePage';
import MyOrdershistoryPage from './pages/MyOrdershistoryPage';
import MyFavoritesPage from './pages/MyFavoritesPage';
import LivreurDashboard from './pages/LivreurDashboard';
import DonPage from './pages/DonPage';
import AdminDonsPage from './pages/AdminDonsPage';
import AdminOrderPage from './pages/AdminOrderPage';
import AdminPrixLivraisonPage from './pages/AdminPrixLivraisonPage';
import ProtectedRoute from './Auth/ProtectedRoute';
import ProtectedAdminRoute from './Auth/ProtectedAdminRoute';
import ProtectedLivreurRoute from './Auth/ProtectedLivreurRoute';
import ProtectedEntrepriseRoute from './Auth/ProtectedEntrepriseRoute';
import { Box } from '@mui/material';
import AdminReviewsPage from './pages/AdminReviewsPage';
import EntrepriseReviewsPage from './pages/EntrepriseReviewsPage';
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
          <Route path="users" element={<AdminUserManager />} />
          <Route path="don" element={<AdminDonsPage />} />
          <Route path="settings" element={<AdminSettingsPage />} />
          <Route path="avis" element={<AdminReviewsPage />} />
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

          {/*layout entreprise avec route de protection --- IGNORE ---*/}
          <Route
            path="/dashboard/Entreprise/"
            element={
              <ProtectedEntrepriseRoute>
                <EntrepriseLayout />
              </ProtectedEntrepriseRoute>
            }
          >
            <Route index element={<EntrepriseDashboard />} />
            <Route path="products" element={<EntrepriseProductPage />} />
            <Route path="orders" element={<EntrepriseOrderPage />} />
            <Route path="reviews" element={<EntrepriseReviewsPage />} />
            <Route path="stock" element={<EntrepriseStockPage />} />
          </Route>
      </Routes>
    </Box>
  );
}

export default App;
