import React, { useContext } from 'react';
import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';

const ProtectedRoute = () => {
    const { isAuthenticated, loading } = useContext(AuthContext);
    const location = useLocation();

    console.log('ProtectedRoute - isAuthenticated:', isAuthenticated, 'loading:', loading, 'location:', location.pathname);

    if (loading) {
        console.log('ProtectedRoute - Still loading user data');
        return <div style={{ textAlign: 'center', padding: '2rem' }}>Chargement...</div>;
    }

    if (!isAuthenticated) {
        console.log('ProtectedRoute - User not authenticated, redirecting to login');
        // Sauvegarder l'URL actuelle pour la redirection après connexion
        return <Navigate to={`/login?return=${encodeURIComponent(location.pathname)}`} replace />;
    }

    console.log('ProtectedRoute - User authenticated, rendering protected content');
    return <Outlet />;
};

export default ProtectedRoute;
