import React, { useContext } from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { AuthContext } from '../../context/AuthContext';

const AdminRoute = () => {
  const { user, isAuthenticated, loading } = useContext(AuthContext);

  // Pendant le chargement, on affiche un indicateur de chargement
  if (loading) {
    return <div style={{ textAlign: 'center', padding: '2rem' }}>Chargement...</div>;
  }

  // Si l'utilisateur est authentifié et est un admin, on affiche la page demandée
  if (isAuthenticated && user?.is_admin) {
    return <Outlet />;
  }

  // Sinon, on le redirige vers la page de connexion
  return <Navigate to="/login" replace />;
};

export default AdminRoute;
