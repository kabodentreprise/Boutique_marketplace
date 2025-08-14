import React, { useContext } from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { AuthContext } from '../../context/AuthContext';

const LivreurRoute = () => {
  const { user, loading } = useContext(AuthContext);

  if (loading) {
    return <div>Chargement...</div>; // Ou un spinner de chargement
  }

  // Si l'utilisateur est chargé, qu'il existe et qu'il a le rôle 'livreur'
  if (user && user.role === 'livreur') {
    return <Outlet />; // Affiche le composant enfant (la page du tableau de bord)
  }

  // Sinon, redirige vers la page de connexion ou la page d'accueil
  return <Navigate to="/login" replace />;
};

export default LivreurRoute;
