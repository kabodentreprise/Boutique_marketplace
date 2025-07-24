import React, { useContext } from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';

const LivreurRoute = ({ children }) => {
    const { isAuthenticated, user, loading } = useContext(AuthContext);

    if (loading) {
        return <div>Chargement...</div>;
    }

    if (!isAuthenticated || !user || user.role !== 'livreur') {
        return <Navigate to="/login" replace />;
    }

    return children ? children : <Outlet />;
};

export default LivreurRoute;
